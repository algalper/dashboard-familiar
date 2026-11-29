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
export async function fetchCalendar(calUrl, workerUrl) {
  const url = calUrl.trim().replace(/^webcal:\/\//i, 'https://');
  const target = workerUrl
    ? `${workerUrl.trim().replace(/\/+$/, '')}/?url=${encodeURIComponent(url)}`
    : url;
  let r;
  try {
    r = await fetch(target, { cache: 'no-store' });
  } catch {
    throw new Error(workerUrl
      ? 'No se pudo contactar con el reenviador del calendario (Worker).'
      : 'Safari no deja leer el calendario directamente. Añade la dirección del Worker en Ajustes.');
  }
  if (!r.ok) throw new Error(`El calendario respondió con un error (${r.status}).`);
  return parseICS(await r.text());
}

// ---------- Tiempo y aire (Open-Meteo, Rincón de la Victoria) ----------
const LAT = 36.7177, LON = -4.2802;

export async function fetchWeather() {
  const q = `latitude=${LAT}&longitude=${LON}&timezone=Europe%2FMadrid&forecast_days=2`
    + '&current=temperature_2m,weather_code,is_day'
    + '&hourly=temperature_2m,weather_code,precipitation_probability,is_day'
    + '&daily=temperature_2m_max,temperature_2m_min';
  const [w, a] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?${q}`).then((r) => r.ok ? r.json() : Promise.reject(r.status)),
    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=european_aqi&timezone=Europe%2FMadrid`)
      .then((r) => r.ok ? r.json() : null).catch(() => null),
  ]);
  return {
    temp: w.current.temperature_2m,
    code: w.current.weather_code,
    isDay: !!w.current.is_day,
    max: w.daily.temperature_2m_max[0],
    min: w.daily.temperature_2m_min[0],
    hourly: w.hourly.time.map((t, i) => ({
      time: t, temp: w.hourly.temperature_2m[i], code: w.hourly.weather_code[i],
      rain: w.hourly.precipitation_probability?.[i] ?? 0, isDay: !!w.hourly.is_day[i],
    })),
    aqi: a?.current?.european_aqi ?? null,
  };
}
