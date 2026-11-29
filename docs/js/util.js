// Utilidades comunes: fechas en español, texto y personas.

export const DAY = 86400000;

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Minúsculas sin acentos, para comparar nombres ("Lácteos" == "lacteos").
export const norm = (s) =>
  String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ---------- Fechas (semana de lunes a domingo) ----------

export function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
export function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
export function startOfWeek(d) { const x = startOfDay(d); return addDays(x, -((x.getDay() + 6) % 7)); }
export function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
export function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
export function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
export const pad = (n) => String(n).padStart(2, '0');
export function ymd(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function parseYmd(s) { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); }
export function weekdayIndex(d) { return (d.getDay() + 6) % 7; } // 0 = lunes

export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const DIAS_LUNES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const fmtTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const fmtLongDate = (d) => `${cap(DIAS[d.getDay()])} ${d.getDate()} de ${MESES[d.getMonth()]}`;
export const fmtShortDate = (d) => `${d.getDate()} de ${MESES[d.getMonth()]}`;

// "Hoy", "Mañana", "En 3 días", "Lunes 7"
export function relDay(d, now = new Date()) {
  const diff = Math.round((startOfDay(d) - startOfDay(now)) / DAY);
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Mañana';
  if (diff === -1) return 'Ayer';
  if (diff < 0) return `Hace ${-diff} días`;
  if (diff < 7) return cap(DIAS[d.getDay()]);
  return `${cap(DIAS[d.getDay()])} ${d.getDate()}`;
}

// Fecha corta de una tarea: "Hoy", "Mañana", "Jue 3 dic"
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export function shortDay(d, now = new Date()) {
  const diff = Math.round((startOfDay(d) - startOfDay(now)) / DAY);
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Mañana';
  return `${DIAS_CORTOS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
}

export function inDays(d, now = new Date()) {
  const diff = Math.round((startOfDay(d) - startOfDay(now)) / DAY);
  if (diff === 0) return 'hoy';
  if (diff === 1) return 'mañana';
  if (diff === -1) return 'ayer';
  if (diff < 0) return `hace ${-diff} días`;
  return `en ${diff} días`;
}

export function ago(ts, now = Date.now()) {
  if (!ts) return 'sin datos';
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return 'ahora mismo';
  const m = Math.round(s / 60);
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  return `hace ${Math.round(h / 24)} días`;
}

// ---------- Personas ----------
// color = color oficial; ink = texto oscuro sobre fondo pálido; line = trazo visible sobre blanco.
export const PEOPLE = {
  papa: { id: 'papa', label: 'Papá', initial: 'P', color: '#1F3A68', bg: '#DFE5F0', tint: '#ECF0F7', ink: '#1F3A68', line: '#1F3A68', onColor: '#FFFFFF' },
  mama: { id: 'mama', label: 'Mamá', initial: 'M', color: '#F3E3A3', bg: '#FBF3D5', tint: '#FDF9E9', ink: '#5E4E0E', line: '#C9AD45', onColor: '#4A3D08' },
  sofia: { id: 'sofia', label: 'Sofía', initial: 'S', color: '#F4D3D6', bg: '#FBE9EB', tint: '#FDF3F4', ink: '#7A3540', line: '#D9909A', onColor: '#5E2630' },
  familia: { id: 'familia', label: 'Familia', initial: 'F', color: '#8A8580', bg: '#EEECE9', tint: '#F4F3F1', ink: '#4A4642', line: '#8A8580', onColor: '#FFFFFF' },
};
export const PERSON_IDS = ['papa', 'mama', 'sofia'];

const LABEL_TO_PERSON = { papa: 'papa', mama: 'mama', sofia: 'sofia', familia: 'familia' };
const PREFIX_TO_PERSON = { P: 'papa', M: 'mama', S: 'sofia' };
const PREFIX_RE = /^([PMS])(?::\s*|\s+)(?=\S)/;

// Dueño por etiqueta de Todoist (@papa, @mama, @sofia) o por prefijo en el título ("M: …", "M …").
export function ownerOf(title, labels = []) {
  for (const l of labels) { const p = LABEL_TO_PERSON[norm(l)]; if (p) return p; }
  const m = PREFIX_RE.exec(title || '');
  return m ? PREFIX_TO_PERSON[m[1]] : 'familia';
}
// Palabras clave para asignar eventos del calendario sin prefijo (edítalas aquí).
// Se comparan sin mayúsculas ni acentos y como palabra entera ("Alba" no vale dentro de "albaricoque").
// Si el título nombra a varias personas, gana la que aparece primero. El prefijo P:/M:/S: siempre manda.
export const EVENT_KEYWORDS = {
  papa: ['fito', 'papá'],
  mama: ['mamá', 'Alba'],
  sofia: ['sofía', 'niña'],
};
const KEYWORD_RES = Object.entries(EVENT_KEYWORDS).flatMap(([person, words]) =>
  words.map((w) => ({ person, re: new RegExp(`(^|[^a-z0-9])${norm(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^a-z0-9])`) })));

// Dueño de un evento: prefijo en el título y, si no hay, la primera palabra clave que aparezca.
export function eventOwnerOf(title) {
  if (PREFIX_RE.test(title || '')) return ownerOf(title);
  const t = norm(title);
  let best = null;
  for (const { person, re } of KEYWORD_RES) {
    const m = re.exec(t);
    if (m && (!best || m.index < best.at)) best = { person, at: m.index };
  }
  return best ? best.person : 'familia';
}

export const stripPrefix = (title) => String(title || '').replace(PREFIX_RE, '');
// Todoist usa Markdown ligero; quitamos los enlaces para mostrar solo el texto.
export const cleanTitle = (title) => cap(stripPrefix(title).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim());

export const personLabelName = (id) => ({ papa: 'papa', mama: 'mama', sofia: 'sofia' }[id]);
