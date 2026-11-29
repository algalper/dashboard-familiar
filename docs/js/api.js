// Conexiones con Todoist, el calendario de iCloud y Open-Meteo.
import { parseICS } from './ics.js';

// ---------- Todoist (API v1) ----------
const TD = 'https://api.todoist.com/api/v1';

export class TodoistError extends Error {
  constructor(status, msg) { super(msg); this.status = status; }
}

export function todoist(token) {
  async function call(path, { method = 'GET', body } = {}) {
    let r;
    try {
      r = await fetch(TD + path, {
        method,
        headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new TodoistError(0, 'Sin conexión con Todoist');
    }
    if (r.status === 401 || r.status === 403) throw new TodoistError(r.status, 'Todoist no acepta la clave (token). Revísala en Ajustes.');
    if (!r.ok) throw new TodoistError(r.status, `Todoist respondió con un error (${r.status})`);
    if (r.status === 204) return null;
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  async function paged(path) {
    const out = [];
    let cursor = null, guard = 0;
    do {
      const sep = path.includes('?') ? '&' : '?';
      const j = await call(`${path}${sep}limit=200${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
      out.push(...(j?.results || j?.items || []));
      cursor = j?.next_cursor;
    } while (cursor && guard++ < 20);
    return out;
  }
  return {
    projects: () => paged('/projects'),
    sections: (projectId) => paged(`/sections?project_id=${encodeURIComponent(projectId)}`),
    tasks: () => paged('/tasks'),
    completed: async (since, until) => {
      const q = `since=${encodeURIComponent(since.toISOString())}&until=${encodeURIComponent(until.toISOString())}`;
      const j = await call(`/tasks/completed/by_completion_date?${q}&limit=200`);
      return j?.items || j?.results || [];
    },
    addTask: (task) => call('/tasks', { method: 'POST', body: task }),
    updateTask: (id, fields) => call(`/tasks/${id}`, { method: 'POST', body: fields }),
    closeTask: (id) => call(`/tasks/${id}/close`, { method: 'POST' }),
    reopenTask: (id) => call(`/tasks/${id}/reopen`, { method: 'POST' }),
  };
}

// ---------- Calendario de iCloud ----------
// Quita espacios y caracteres invisibles que a veces se cuelan al copiar y pegar en el iPhone.
export const cleanUrl = (v) => String(v || '').replace(/[\s\u00A0\u200B-\u200D\u2060\uFEFF]+/g, '');
export const cleanWorker = (v) => cleanUrl(v).replace(/[?#].*$/, '').replace(/\/+$/, '');

// ¿Contesta el Worker por sí solo (sin pedir el calendario)? Sirve para saber dónde se atasca.
async function workerAlive(worker) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 5000);
  try {
    const r = await fetch(`${worker}/`, { cache: 'no-store', signal: ctl.signal });
    return r.ok;
  } catch { return false; } finally { clearTimeout(timer); }
}

export async function fetchCalendar(calUrl, workerUrl) {
  const url = cleanUrl(calUrl).replace(/^webcal:\/\//i, 'https://');
  const worker = cleanWorker(workerUrl);
  if (!/^https:\/\//i.test(url)) throw new Error('El enlace del calendario no es válido: debe empezar por webcal:// o https://');
  if (worker && !/^https:\/\//i.test(worker)) throw new Error('La dirección del Worker no es válida: debe empezar por https://');
  const target = worker ? `${worker}/?url=${encodeURIComponent(url)}` : url;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 12000);
  let r, text;
  try {
    r = await fetch(target, { cache: 'no-store', signal: ctl.signal });
    text = await r.text();
  } catch (e) {
    if (e?.name === 'AbortError') {
      if (!worker) throw new Error('El calendario no responde (más de 12 s).');
      throw new Error(await workerAlive(worker)
        ? 'El Worker responde, pero iCloud no le devuelve el calendario (más de 12 s). Revisa que el calendario siga siendo público.'
        : 'El Worker no responde (más de 12 s). Revisa su dirección en Ajustes y que esté publicado en Cloudflare.');
    }
    throw new Error(worker
      ? 'No se pudo contactar con el Worker del calendario. Revisa su dirección y la conexión.'
      : 'Safari no deja leer el calendario directamente. Añade la dirección del Worker en Ajustes.');
  } finally {
    clearTimeout(timer);
  }
  if (!r.ok) {
    if (r.status === 404) throw new Error('iCloud no encuentra el calendario (404). El enlace público puede haber cambiado.');
    if (r.status === 504) throw new Error('El Worker responde, pero iCloud no le devuelve el calendario. Prueba otra vez en un rato.');
    if (r.status === 403) throw new Error('El Worker rechaza el enlace: debe ser un calendario público de iCloud.');
    throw new Error(`El calendario respondió con un error (${r.status}).`);
  }
  if (!/BEGIN:VCALENDAR/.test(text)) {
    throw new Error(/reenviador/i.test(text)
      ? 'El Worker no recibió el enlace del calendario. Revisa los dos campos en Ajustes.'
      : 'La respuesta no es un calendario. Revisa el enlace en Ajustes.');
  }
  return parseICS(text);
}

// ---------- Tiempo y aire (Open-Meteo, Rincón de la Victoria) ----------
const LAT = 36.7177, LON = -4.2802;

export async function fetchWeather() {
  const q = `latitude=${LAT}&longitude=${LON}&timezone=Europe%2FMadrid&forecast_days=7`
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max';
  const [w, a] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?${q}`).then((r) => r.ok ? r.json() : Promise.reject(r.status)),
    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=european_aqi&timezone=Europe%2FMadrid`)
      .then((r) => r.ok ? r.json() : null).catch(() => null),
  ]);
  const d = w.daily;
  return {
    daily: d.time.map((t, i) => ({
      date: t, code: d.weather_code[i], max: d.temperature_2m_max[i], min: d.temperature_2m_min[i],
      rain: d.precipitation_probability_max?.[i] ?? 0,
    })),
    aqi: a?.current?.european_aqi ?? null,
  };
}
