// Estado de la app, sincronización con Todoist y calendario, y cola de cambios pendientes.
import {
  norm, uid, ymd, parseYmd, addDays, startOfDay, startOfWeek, startOfMonth, addMonths, weekdayIndex, cap,
  ownerOf, eventOwnerOf, cleanTitle, personLabelName, PEOPLE,
} from './util.js';
import { todoist, fetchCalendar, fetchWeather, cleanUrl, cleanWorker } from './api.js';
import { expandEvents } from './ics.js';
import { DEFAULT_PRODUCTS } from './data.js';
import { demoTodoist, demoCalendar, demoWeather } from './demo.js';

export const DEMO = new URLSearchParams(location.search).has('demo');
const KEY = DEMO ? 'panel-demo.' : 'panel.';
const PANEL_TITLE = 'Copia del panel (no borrar)';

function load(name, fallback) {
  try { const v = localStorage.getItem(KEY + name); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function store(name, value) {
  try { localStorage.setItem(KEY + name, JSON.stringify(value)); } catch { /* sin espacio o modo privado */ }
}

export const state = {
  cfg: load('cfg', { token: '', calUrl: '', workerUrl: '', leaveMin: 15 }),
  cache: load('cache', { projects: {}, sections: {}, tasks: [], completed: [], tdAt: 0, calRaw: [], calAt: 0, weather: null, weatherAt: 0 }),
  local: load('local', { goalLog: [], habitLog: [], menu: { dishes: [], recent: [] }, products: null, done: [], savedAt: 0, panelTaskId: null }),
  outbox: load('outbox', []),
  status: { tdError: '', calError: '', weatherError: '', syncing: false },
};
state.local.habitLog ||= [];
if (DEMO && !state.cfg.token) state.cfg = { token: 'demo', calUrl: 'demo', workerUrl: '', leaveMin: 15 };
if (DEMO && !state.local.menu.dishes.length && !state.local.savedAt) {
  state.local.menu.dishes = [
    { id: uid(), name: 'Crema de calabaza', day: 0, minutes: 30, ingredients: [{ name: '1 kg de calabaza', atHome: false }, { name: '1 puerro', atHome: true }, { name: '200 ml de nata', atHome: true }] },
    { id: uid(), name: 'Lentejas con verduras', day: 1, minutes: 40, ingredients: [{ name: '500 g de lentejas', atHome: true }, { name: '2 zanahorias', atHome: false }] },
    { id: uid(), name: 'Salmón al horno', day: 3, minutes: 30, ingredients: [{ name: '4 lomos de salmón', atHome: false }, { name: '2 calabacines', atHome: false }] },
    { id: uid(), name: 'Pasta a la boloñesa', day: 4, minutes: 35, ingredients: [{ name: '500 g de pasta', atHome: true }, { name: '400 g de carne picada', atHome: false }] },
  ];
}

let listeners = [];
export const onChange = (fn) => listeners.push(fn);
const emit = () => listeners.forEach((fn) => fn());

const tidyCfg = (c) => ({ ...c, token: String(c.token || '').trim(), calUrl: c.calUrl === 'demo' ? c.calUrl : cleanUrl(c.calUrl), workerUrl: cleanWorker(c.workerUrl) });
state.cfg = tidyCfg(state.cfg);
export function saveCfg(cfg) { state.cfg = tidyCfg({ ...state.cfg, ...cfg }); store('cfg', state.cfg); client = null; }
const saveCache = () => store('cache', state.cache);
const saveOutbox = () => store('outbox', state.outbox);
function saveLocal({ backup = true } = {}) {
  if (backup) state.local.savedAt = Date.now();
  store('local', state.local);
  if (backup) scheduleBackup();
}

let client = null;
function td() {
  if (!state.cfg.token) return null;
  if (!client) client = DEMO ? (window.__demoTd ||= demoTodoist()) : todoist(state.cfg.token);
  return client;
}

// ---------- Selectores ----------
export const products = () => state.local.products || DEFAULT_PRODUCTS;
const P = () => state.cache.projects || {};

export function liveTasks() {
  let tasks = state.cache.tasks.slice();
  for (const op of state.outbox) {
    if (op.type === 'add' && !tasks.some((t) => t.id === op.tempId)) tasks.push(op.temp);
  }
  return tasks;
}

function decorate(t) {
  return { ...t, person: ownerOf(t.content, t.labels), title: cleanTitle(t.content), dueDate: t.due?.date ? parseYmd(t.due.date) : null };
}
const inProject = (key) => liveTasks().filter((t) => t.project_id && t.project_id === P()[key]).map(decorate);

export const shopping = () => inProject('compra').sort((a, b) => (a.child_order ?? 0) - (b.child_order ?? 0));
export const casa = () => inProject('casa');
export function doneToday(projectKey) {
  const today = ymd(new Date());
  const live = new Set(liveTasks().filter((t) => !t.due?.is_recurring).map((t) => t.id));
  return state.local.done
    .filter((d) => d.projectId === P()[projectKey] && ymd(new Date(d.doneAt)) === today && !live.has(d.id))
    .map((d) => ({ ...decorate(d.snapshot), doneAt: d.doneAt }));
}

export function periodRange(period, now = new Date()) {
  if (period === 'mes') { const s = startOfMonth(now); return [s, addMonths(s, 1)]; }
  const s = startOfWeek(now); return [s, addDays(s, 7)];
}

function goalPeriod(t) {
  const sec = (state.cache.sections[t.project_id] || []).find((s) => s.id === t.section_id);
  if (sec) { const n = norm(sec.name); if (n.startsWith('mes')) return 'mes'; if (n.startsWith('semana')) return 'semana'; }
  return /mes|month/.test(norm(t.due?.string)) ? 'mes' : 'semana';
}

// ¿La meta está cumplida en este periodo? Por el historial, o porque Todoist ya movió su fecha al siguiente periodo.
function goalDone(t, period, now = new Date()) {
  const [s, e] = periodRange(period, now);
  const from = ymd(s), to = ymd(e);
  if (state.local.goalLog.some((l) => l.taskId === t.id && l.date >= from && l.date < to)) return true;
  if (!t.due?.date || !t.due.is_recurring) return false;
  if (parseYmd(t.due.date) >= e) {
    const added = t.added_at ? new Date(t.added_at) : null;
    return !(added && added >= s);
  }
  return false;
}

export function goals(now = new Date()) {
  return inProject('metas').map((t) => {
    const period = goalPeriod(t);
    return { ...t, period, done: goalDone(t, period, now) };
  });
}

export function goalLogFor(person, from, to) {
  const a = ymd(from), b = ymd(to);
  return state.local.goalLog.filter((l) => l.person === person && l.date >= a && l.date < b);
}

// ---------- Hábitos ----------
// Tres tipos, sin esquemas nuevos: lo dice Todoist (fecha que se repite) o el título.
//  · "N veces por semana" en el título: se cuenta 1/3, 2/3, 3/3 (como mucho una vez al día).
//  · Fecha "cada día": un punto por día; los días que se escapan cuentan como fallados.
//  · Cualquier otra repetición (cada 3 días, cada lunes…): toca cuando Todoist dice que toca (hecho, toca hoy o atrasado).
const TIMES_RE = /(?:^|[^a-z0-9])(\d)\s*(?:x|veces|dias|\/)\s*(?:(?:por|a la|al|cada)\s*)?semana(?![a-z])/;
const TIMES_STRIP = /\s*[-·,(]?\s*\d\s*(?:x|veces|d[ií]as|\/)\s*(?:(?:por|a la|al|cada)\s*)?semana(?![a-záéíóú])\)?/i;
const DAILY_RE = /(^|[^a-z])(cada dia|todos los dias|a diario|diariamente|every ?day|daily)([^a-z]|$)/;
export const isDailyDue = (s) => { const n = norm(s); return DAILY_RE.test(n) && !/laborable|habil|work|weekday/.test(n); };

export const hasHabits = () => !!P().habitos;

export function habits(now = new Date()) {
  const today = startOfDay(now), todayKey = ymd(now), ws = startOfWeek(now);
  const from = ymd(ws), to = ymd(addDays(ws, 7));
  const daysLeft = 7 - weekdayIndex(now); // hoy incluido
  return inProject('habitos').map((t) => {
    const m = TIMES_RE.exec(norm(t.content));
    const target = m ? Math.max(1, Math.min(7, Number(m[1]))) : null;
    const kind = target ? 'times' : isDailyDue(t.due?.string) ? 'daily' : 'other';
    const dates = new Set(state.local.habitLog.filter((l) => l.taskId === t.id && l.date >= from && l.date < to).map((l) => l.date));
    const doneToday = dates.has(todayKey);
    const count = dates.size;
    let pending;
    if (kind === 'daily') pending = !doneToday;
    else if (kind === 'times') pending = !doneToday && count < target;
    else pending = !doneToday && !!t.dueDate && t.dueDate <= today;
    const late = kind === 'other' && pending && t.dueDate < today;
    const behind = kind === 'times' && target - count > daysLeft - (doneToday ? 1 : 0);
    const since = t.added_at ? startOfDay(new Date(t.added_at)) : ws;
    const title = target ? (cap(t.title.replace(TIMES_STRIP, '').trim()) || t.title) : t.title;
    return { ...t, title, kind, target, dates, count, doneToday, pending, late, behind, since };
  });
}

function logHabit(taskId, date) {
  if (state.local.habitLog.some((l) => l.taskId === taskId && l.date === date)) return false;
  state.local.habitLog.push({ taskId, date });
  return true;
}

let evMemo = { key: '', raw: null };
function hydratedRaw() {
  if (evMemo.raw && evMemo.key === state.cache.calAt) return evMemo.raw;
  const raw = (state.cache.calRaw || []).map((e) => ({
    ...e, start: new Date(e.start), end: e.end ? new Date(e.end) : null,
  }));
  evMemo = { key: state.cache.calAt, raw };
  return raw;
}
export function events(from, to) {
  return expandEvents(hydratedRaw(), from, to).map((e) => ({ ...e, person: eventOwnerOf(e.title), title: cleanTitle(e.title) }));
}

export const menuMissing = () => state.local.menu.dishes.flatMap((d) => d.ingredients.filter((i) => !i.atHome));

export function isOnList(name) {
  const n = norm(name);
  return shopping().find((t) => norm(t.title) === n);
}

export const hasConfig = () => !!state.cfg.token;
export const pendingCount = () => state.outbox.length;

// ---------- Cola de cambios ----------
function enqueue(op) {
  state.outbox.push({ id: uid(), createdAt: Date.now(), ...op });
  saveOutbox();
  emit();
  processOutbox();
}

let busy = false;
export async function processOutbox() {
  const c = td();
  if (busy || !c || !state.outbox.length) return;
  busy = true;
  try {
    while (state.outbox.length) {
      const op = state.outbox[0];
      try {
        if (op.type === 'close') await c.closeTask(op.taskId);
        else if (op.type === 'reopen') await c.reopenTask(op.taskId);
        else if (op.type === 'add') {
          const real = await c.addTask(op.payload);
          state.cache.tasks = state.cache.tasks.filter((t) => t.id !== op.tempId);
          if (real?.id) {
            state.cache.tasks.push(real);
            for (const o of state.outbox) if (o.taskId === op.tempId) o.taskId = real.id;
            for (const d of state.local.done) if (d.id === op.tempId) d.id = real.id;
            for (const l of state.local.goalLog) if (l.taskId === op.tempId) l.taskId = real.id;
            for (const l of state.local.habitLog) if (l.taskId === op.tempId) l.taskId = real.id;
          }
          saveCache();
        }
        state.outbox.shift();
        saveOutbox();
        state.status.tdError = '';
      } catch (e) {
        const permanent = e.status >= 400 && e.status < 500 && ![401, 403, 408, 429].includes(e.status);
        if (permanent) { state.outbox.shift(); saveOutbox(); state.status.tdError = 'Un cambio no se pudo guardar en Todoist y se descartó.'; }
        else { state.status.tdError = e.message || 'No se pudo enviar a Todoist'; break; }
      }
    }
  } finally {
    busy = false;
    emit();
  }
}

// ---------- Acciones ----------
export function completeTask(task) {
  const raw = state.cache.tasks.find((t) => t.id === task.id) || liveTasks().find((t) => t.id === task.id);
  if (!raw) return;
  if (!raw.due?.is_recurring) state.cache.tasks = state.cache.tasks.filter((t) => t.id !== raw.id);
  state.local.done = state.local.done.filter((d) => Date.now() - d.doneAt < 2 * 86400e3);
  state.local.done.push({ id: raw.id, projectId: raw.project_id, doneAt: Date.now(), snapshot: raw });
  if (raw.project_id === P().metas) {
    const g = { ...raw, period: goalPeriod(raw) };
    logGoal(g.id, ownerOf(raw.content, raw.labels), ymd(new Date()), cleanTitle(raw.content), g.period);
  }
  if (raw.project_id === P().habitos) logHabit(raw.id, ymd(new Date()));
  saveCache();
  saveLocal({ backup: raw.project_id === P().metas });
  enqueue({ type: 'close', taskId: raw.id });
}

export function reopenTask(id) {
  const d = state.local.done.find((x) => x.id === id);
  state.local.done = state.local.done.filter((x) => x.id !== id);
  if (d && !state.cache.tasks.some((t) => t.id === id)) state.cache.tasks.push(d.snapshot);
  saveCache();
  saveLocal({ backup: false });
  enqueue({ type: 'reopen', taskId: id });
}

function logGoal(taskId, person, date, content, period) {
  if (state.local.goalLog.some((l) => l.taskId === taskId && l.date === date)) return false;
  state.local.goalLog.push({ taskId, person, date, content, period });
  return true;
}

// Crea una tarea. person: papa | mama | sofia | familia. Se añade el prefijo y la etiqueta.
export function addTask({ projectKey, content, person = 'familia', sectionName, dueString, dueDate }) {
  const projectId = P()[projectKey];
  if (!projectId) throw new Error(`No encuentro el proyecto "${cap1(projectKey)}" en Todoist.`);
  const prefix = person !== 'familia' ? `${PEOPLE[person].initial}: ` : '';
  const payload = { content: prefix + content.trim(), project_id: projectId };
  if (person !== 'familia') payload.labels = [personLabelName(person)];
  if (sectionName) {
    const sec = (state.cache.sections[projectId] || []).find((s) => norm(s.name) === norm(sectionName));
    if (sec) payload.section_id = sec.id;
  }
  if (dueDate) payload.due_date = dueDate; // AAAA-MM-DD
  else if (dueString) { payload.due_string = dueString; payload.due_lang = 'es'; }
  const tempId = `tmp-${uid()}`;
  const temp = {
    id: tempId, content: payload.content, project_id: projectId, section_id: payload.section_id || null,
    labels: payload.labels || [], description: '', added_at: new Date().toISOString(),
    due: dueDate ? { date: dueDate, string: '', is_recurring: false } : dueString ? guessDue(dueString) : null, _pending: true,
  };
  enqueue({ type: 'add', tempId, payload, temp });
  return tempId;
}
const cap1 = (s) => s[0].toUpperCase() + s.slice(1);

// Fecha aproximada mientras Todoist responde (luego manda la de Todoist).
function guessDue(s) {
  const n = norm(s), now = new Date();
  const recurring = /cada|todos los/.test(n);
  let d = now;
  if (/manana/.test(n)) d = addDays(now, 1);
  else if (/semana que viene|proxima semana|lunes/.test(n)) d = addDays(startOfWeek(now), 7);
  else if (/finde|sabado/.test(n)) d = addDays(startOfWeek(now), 5);
  return { date: ymd(d), string: s, is_recurring: recurring };
}

export function addGoal({ content, person, period }) {
  return addTask({ projectKey: 'metas', content, person, sectionName: period === 'mes' ? 'Mes' : 'Semana', dueString: period === 'mes' ? 'cada mes' : 'cada semana' });
}

export function addShopping(name, category) {
  if (isOnList(name)) return false;
  addTask({ projectKey: 'compra', content: name, sectionName: category });
  return true;
}

// ---------- Menú y productos (se guardan en el iPad y se copian a Todoist "Panel") ----------
export function setMenu(fn) { fn(state.local.menu); saveLocal(); emit(); }
export function setProducts(list) { state.local.products = list; saveLocal(); emit(); }

let backupTimer = null;
function scheduleBackup() {
  clearTimeout(backupTimer);
  backupTimer = setTimeout(backupToPanel, DEMO ? 2000 : 30000);
}
async function backupToPanel() {
  const c = td(); const panel = P().panel;
  if (!c || !panel) return;
  const keep = ymd(addDays(new Date(), -400));
  const data = {
    v: 1, savedAt: state.local.savedAt,
    goalLog: state.local.goalLog.filter((l) => l.date >= keep).map((l) => [l.taskId, l.person, l.date, l.content, l.period === 'mes' ? 'm' : 's']),
    menu: state.local.menu, products: state.local.products,
  };
  let description = JSON.stringify(data);
  while (description.length > 16000 && data.goalLog.length) { data.goalLog.shift(); description = JSON.stringify(data); }
  try {
    if (state.local.panelTaskId) await c.updateTask(state.local.panelTaskId, { description });
    else {
      const t = await c.addTask({ content: PANEL_TITLE, project_id: panel, description });
      state.local.panelTaskId = t?.id || null; saveLocal({ backup: false });
    }
  } catch (e) {
    if (e.status === 404) { state.local.panelTaskId = null; saveLocal({ backup: false }); }
  }
}

function restoreFromPanel(tasks) {
  const t = tasks.find((x) => x.project_id === P().panel && x.content.startsWith('Copia del panel'));
  if (!t) return;
  state.local.panelTaskId = t.id;
  let data; try { data = JSON.parse(t.description || '{}'); } catch { return; }
  if (!data.v) return;
  for (const [taskId, person, date, content, p] of data.goalLog || []) logGoal(taskId, person, date, content, p === 'm' ? 'mes' : 'semana');
  if ((data.savedAt || 0) > (state.local.savedAt || 0)) {
    if (data.menu) state.local.menu = data.menu;
    if (data.products !== undefined) state.local.products = data.products;
    state.local.savedAt = data.savedAt;
  }
  saveLocal({ backup: false });
}

// ---------- Sincronización ----------
export async function refreshTodoist() {
  const c = td();
  if (!c) return;
  await processOutbox();
  try {
    const now = new Date();
    if (!state.cache.projectsAt || now - state.cache.projectsAt > 3600e3 || !P().casa || !('habitos' in P())) {
      const ps = await c.projects();
      const byName = (n) => ps.find((p) => norm(p.name) === n)?.id || null;
      state.cache.projects = { compra: byName('compra'), casa: byName('casa'), metas: byName('metas'), habitos: byName('habitos'), panel: byName('panel') };
      const sections = {};
      for (const k of ['compra', 'metas']) if (state.cache.projects[k]) sections[state.cache.projects[k]] = await c.sections(state.cache.projects[k]);
      state.cache.sections = sections;
      state.cache.projectsAt = now.getTime();
    }
    const ids = new Set(Object.values(P()).filter(Boolean));
    const all = await c.tasks();
    state.cache.tasks = all.filter((t) => ids.has(t.project_id) && t.project_id !== P().panel);
    if (state.local.savedAt === 0 || !state.local.panelTaskId) restoreFromPanel(all);

    // Metas cumplidas desde los iPhones: historial de completadas de Todoist.
    try {
      const since = new Date(Math.min(startOfMonth(now), addDays(startOfWeek(now), -7)));
      const items = await c.completed(since, addDays(now, 1));
      let changed = false;
      for (const it of items) {
        const tid = it.task_id || it.id;
        if (it.project_id === P().metas && it.completed_at) {
          const live = state.cache.tasks.find((t) => t.id === tid);
          const period = live ? goalPeriod(live) : (/mes/.test(norm(it.due?.string)) ? 'mes' : 'semana');
          changed = logGoal(tid, ownerOf(it.content, it.labels), ymd(new Date(it.completed_at)), cleanTitle(it.content), period) || changed;
        }
        if (it.project_id === P().habitos && it.completed_at) logHabit(tid, ymd(new Date(it.completed_at)));
      }
      state.cache.completed = items.filter((it) => it.project_id === P().casa || it.project_id === P().compra)
        .map((it) => ({ id: it.task_id || it.id, content: it.content, project_id: it.project_id, labels: it.labels || [], completed_at: it.completed_at }));
      for (const it of state.cache.completed) {
        if (!state.local.done.some((d) => d.id === it.id)) state.local.done.push({ id: it.id, projectId: it.project_id, doneAt: new Date(it.completed_at).getTime(), snapshot: it });
      }
      if (changed) saveLocal();
    } catch { /* el historial es un extra */ }

    // Metas que Todoist ya movió al siguiente periodo sin que lo viéramos: se apuntan hoy.
    let inferred = false;
    for (const g of goals(now)) {
      const [s, e] = periodRange(g.period, now);
      if (g.done && !state.local.goalLog.some((l) => l.taskId === g.id && l.date >= ymd(s) && l.date < ymd(e))) {
        inferred = logGoal(g.id, g.person, ymd(now), g.title, g.period) || inferred;
      }
    }
    if (inferred) saveLocal();

    // Hábitos: solo hace falta esta semana y la anterior. Si un hábito diario ya pasó a mañana, se hizo hoy (desde el iPhone).
    const keepH = ymd(addDays(startOfWeek(now), -7)), tomorrow = ymd(addDays(now, 1));
    state.local.habitLog = state.local.habitLog.filter((l) => l.date >= keepH);
    for (const t of state.cache.tasks) {
      if (t.project_id === P().habitos && t.due?.date === tomorrow && isDailyDue(t.due.string) && !(t.added_at && new Date(t.added_at) >= startOfDay(now))) logHabit(t.id, ymd(now));
    }
    saveLocal({ backup: false });
    state.cache.tdAt = Date.now();
    state.status.tdError = '';
    saveCache();
  } catch (e) {
    state.status.tdError = e.message || 'No se pudo leer Todoist';
  }
  emit();
}

export async function refreshCalendar() {
  if (!state.cfg.calUrl) return;
  try {
    const raw = DEMO ? demoCalendar() : await fetchCalendar(state.cfg.calUrl, state.cfg.workerUrl);
    // Solo guardamos lo necesario (y nada de hace más de 60 días que no se repita).
    const cutoff = addDays(new Date(), -60);
    state.cache.calTotal = raw.length;
    state.cache.calRaw = raw.filter((e) => e.rrule || (e.end || e.start) >= cutoff).map((e) => ({
      uid: e.uid, title: e.title, location: e.location, start: e.start.toISOString(), end: e.end ? e.end.toISOString() : null,
      allDay: e.allDay, rrule: e.rrule, exdates: e.exdates, recurrenceId: e.recurrenceId, status: e.status, duration: e.duration,
    }));
    state.cache.calAt = Date.now();
    state.status.calError = '';
    saveCache();
  } catch (e) {
    state.status.calError = e.message || 'No se pudo leer el calendario';
  }
  emit();
}

export async function refreshWeather() {
  try {
    state.cache.weather = DEMO ? demoWeather() : await fetchWeather();
    state.cache.weatherAt = Date.now();
    state.status.weatherError = '';
    saveCache();
  } catch {
    state.status.weatherError = 'Sin datos del tiempo';
  }
  emit();
}

export async function refreshAll() {
  state.status.syncing = true; emit();
  await Promise.all([refreshTodoist(), refreshCalendar(), refreshWeather()]);
  state.status.syncing = false; emit();
}

// Pruebas para la pantalla de Ajustes.
export async function testTodoist(token) {
  const c = DEMO ? demoTodoist() : todoist(token);
  const ps = await c.projects();
  const names = ps.map((p) => norm(p.name));
  return ['Compra', 'Casa', 'Metas', 'Hábitos', 'Panel'].map((n) => ({ name: n, ok: names.includes(norm(n)) }));
}
export async function testCalendar(calUrl, workerUrl) {
  const raw = DEMO ? demoCalendar() : await fetchCalendar(calUrl, workerUrl);
  const now = new Date();
  const soon = expandEvents(raw, startOfDay(now), addDays(now, 14));
  const last = raw.reduce((m, e) => (e.rrule ? m : Math.max(m, e.start.getTime())), 0);
  return { total: raw.length, soon: soon.length, next: soon.find((e) => e.end > now)?.start || null, last: last ? new Date(last) : null };
}

export function resetDevice() {
  for (const k of ['cfg', 'cache', 'local', 'outbox']) localStorage.removeItem(KEY + k);
  location.reload();
}
