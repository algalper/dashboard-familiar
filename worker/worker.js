// Reenviador del calendario para el Panel familiar (Cloudflare Worker, plan gratis).
//
// Safari no deja que una página lea el calendario público de iCloud porque iCloud
// no envía la cabecera CORS. Este Worker descarga el archivo del calendario y se lo
// pasa al panel con esa cabecera. No guarda nada, no necesita contraseñas ni claves,
// y solo acepta enlaces públicos de calendarios de iCloud (…icloud.com/published/…).
//
// Uso: https://<tu-worker>.workers.dev/?url=<enlace webcal:// o https:// del calendario>

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Max-Age': '86400',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'GET') return text('Solo GET', 405, cors);

    const raw = new URL(request.url).searchParams.get('url');
    if (!raw) return text('Panel familiar: reenviador del calendario funcionando.', 200, cors);

    let target;
    try {
      target = new URL(raw.trim().replace(/^webcal:\/\//i, 'https://'));
    } catch {
      return text('Enlace no válido', 400, cors);
    }
    const okHost = target.protocol === 'https:' && /(^|\.)icloud\.com$/i.test(target.hostname);
    if (!okHost || !target.pathname.startsWith('/published/')) {
      return text('Solo se aceptan calendarios públicos de iCloud', 403, cors);
    }

    let upstream;
    try {
      upstream = await fetch(target.toString(), {
        redirect: 'follow',
        headers: { 'User-Agent': 'panel-familiar-calendario/1.0' },
        cf: { cacheTtl: 120, cacheEverything: true },
      });
    } catch {
      return text('No se pudo contactar con iCloud', 502, cors);
    }
    if (!upstream.ok) return text(`iCloud respondió ${upstream.status}`, upstream.status === 404 ? 404 : 502, cors);

    return new Response(upstream.body, {
      status: 200,
      headers: { ...cors, 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  },
};

function text(body, status, cors) {
  return new Response(body, { status, headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8' } });
}
