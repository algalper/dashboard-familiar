// Modo demo (?demo): datos de ejemplo en memoria, sin Todoist ni calendario reales.
import { addDays, startOfWeek, startOfDay, ymd, pad } from './util.js';
import { parseICS } from './ics.js';

export function demoTodoist() {
  let n = 100;
  const id = () => String(++n);
  const projects = [
    { id: 'p-compra', name: 'Compra' }, { id: 'p-casa', name: 'Casa' },
    { id: 'p-metas', name: 'Metas' }, { id: 'p-panel', name: 'Panel' },
  ];
  const sections = {
    'p-compra': ['Fruta', 'Verdura', 'Lácteos y huevo', 'Pan y tortillas', 'Despensa', 'Bebidas', 'Limpieza y casa', 'Carne y pollo', 'Salchichonería y quesos']
      .map((name, i) => ({ id: `s-c${i}`, name, project_id: 'p-compra' })),
    'p-metas': [{ id: 's-sem', name: 'Semana', project_id: 'p-metas' }, { id: 's-mes', name: 'Mes', project_id: 'p-metas' }],
  };
  const now = new Date();
  const d = (k) => ymd(addDays(now, k));
  const wk = startOfWeek(now);
  const old = addDays(wk, -20).toISOString();
  const t = (content, project_id, extra = {}) => ({ id: id(), content, project_id, section_id: null, labels: [], due: null, description: '', added_at: old, checked: false, ...extra });
  const sec = (name) => sections['p-compra'].find((s) => s.name === name).id;
  const tasks = [
    t('Leche', 'p-compra', { section_id: sec('Lácteos y huevo') }),
    t('Huevos', 'p-compra', { section_id: sec('Lácteos y huevo') }),
    t('Fresas', 'p-compra', { section_id: sec('Fruta') }),
    t('Aguacates', 'p-compra', { section_id: sec('Fruta') }),
    t('Papel higiénico', 'p-compra', { section_id: sec('Limpieza y casa') }),
    t('Pañales', 'p-compra'),
    t('Cambiar la bombilla del pasillo', 'p-casa', { labels: ['papa'] }),
    t('M devolver chaqueta', 'p-casa'),
    t('Ordenar el trastero', 'p-casa'),
    t('Comprar regalo para la abuela', 'p-casa', { labels: ['mama'], due: { date: d(0), string: 'hoy', is_recurring: false } }),
    t('Pagar internet', 'p-casa', { due: { date: d(2), string: 'cada mes', is_recurring: true } }),
    t('Cambiar el filtro del agua', 'p-casa', { labels: ['papa'], due: { date: d(6), string: 'cada 3 meses', is_recurring: true } }),
    t('Vacuna de los 6 meses', 'p-casa', { labels: ['sofia'], due: { date: d(3), string: '2 dic', is_recurring: false } }),
    t('Revisión con la pediatra', 'p-casa', { labels: ['sofia'], due: { date: d(9), string: '', is_recurring: false } }),
    t('Ver guarderías', 'p-casa', { labels: ['sofia'] }),
    t('ITV del coche', 'p-casa', { labels: ['papa'], due: { date: d(-1), string: '', is_recurring: false } }),
    t('Caminar 8.000 pasos', 'p-metas', { section_id: 's-sem', labels: ['papa'], due: { date: ymd(addDays(wk, 7)), string: 'cada lunes', is_recurring: true } }),
    t('Leer 20 minutos', 'p-metas', { section_id: 's-sem', labels: ['mama'], due: { date: ymd(wk), string: 'cada lunes', is_recurring: true } }),
    t('Paseo al aire libre', 'p-metas', { section_id: 's-sem', labels: ['sofia'], due: { date: ymd(wk), string: 'cada lunes', is_recurring: true } }),
    t('Cena fuera los dos', 'p-metas', { section_id: 's-mes', due: { date: d(10), string: 'cada mes', is_recurring: true } }),
    t('Llamar a los abuelos', 'p-metas', { section_id: 's-mes', labels: ['mama'], due: { date: d(3), string: 'cada mes', is_recurring: true } }),
  ];
  const completed = [];
  // Historial de metas para que el calendario de puntos tenga algo.
  for (let k = 1; k < 26; k++) {
    const day = addDays(startOfDay(now), -k);
    if (k % 7 === 2) completed.push({ id: tasks.at(-5).id, content: 'Caminar 8.000 pasos', project_id: 'p-metas', completed_at: new Date(day.getTime() + 9 * 3600e3).toISOString(), labels: ['papa'] });
    if (k % 7 === 4) completed.push({ id: tasks.at(-4).id, content: 'Leer 20 minutos', project_id: 'p-metas', completed_at: new Date(day.getTime() + 21 * 3600e3).toISOString(), labels: ['mama'] });
    if (k % 7 === 5 && k > 8) completed.push({ id: tasks.at(-3).id, content: 'Paseo al aire libre', project_id: 'p-metas', completed_at: new Date(day.getTime() + 11 * 3600e3).toISOString(), labels: ['sofia'] });
  }
  completed.push({ id: tasks.at(-5).id, content: 'Caminar 8.000 pasos', project_id: 'p-metas', completed_at: new Date(Math.max(wk.getTime() + 8 * 3600e3, now.getTime() - 3 * 3600e3)).toISOString(), labels: ['papa'] });
  const wait = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 120));
  const find = (tid) => tasks.find((x) => x.id === tid);
  return {
    projects: () => wait(projects),
    sections: (pid) => wait(sections[pid] || []),
    tasks: () => wait(tasks.filter((x) => !x.checked)),
    completed: (since, until) => wait(completed.filter((c) => new Date(c.completed_at) >= since && new Date(c.completed_at) < until)),
    addTask: (task) => { const x = t(task.content, task.project_id, { section_id: task.section_id || null, labels: task.labels || [], added_at: new Date().toISOString() }); if (task.due_string) x.due = { date: d(task.due_string.includes('mañana') ? 1 : 0), string: task.due_string, is_recurring: /cada/.test(task.due_string) }; tasks.push(x); return wait(x); },
    updateTask: (tid, f) => { Object.assign(find(tid) || {}, f); return wait(find(tid)); },
    closeTask: (tid) => {
      const x = find(tid); if (!x) return wait(null);
      completed.push({ id: x.id, content: x.content, project_id: x.project_id, labels: x.labels, completed_at: new Date().toISOString() });
      if (x.due?.is_recurring) { const nd = addDays(new Date(x.due.date), /mes/.test(x.due.string) ? 30 : 7); x.due = { ...x.due, date: ymd(nd > new Date() ? nd : addDays(startOfWeek(new Date()), 7)) }; } else x.checked = true;
      return wait(null);
    },
    reopenTask: (tid) => { const x = find(tid); if (x) x.checked = false; return wait(null); },
  };
}

export function demoCalendar() {
  const now = new Date();
  const wk = startOfDay(now);
  const dt = (day, h, m = 0) => { const x = addDays(wk, day); return `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(h)}${pad(m)}00`; };
  const dd = (day) => { const x = addDays(wk, day); return `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}`; };
  const soon = new Date(now.getTime() + 50 * 60e3);
  const today = 0;
  const mon = (now.getDay() + 6) % 7; // días desde el lunes
  const ev = (uid, title, start, end, extra = '') => `BEGIN:VEVENT\r\nUID:${uid}\r\nSUMMARY:${title}\r\nDTSTART;TZID=Europe/Madrid:${start}\r\nDTEND;TZID=Europe/Madrid:${end}\r\n${extra}END:VEVENT\r\n`;
  const ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'
    + ev('a', 'M: Matronatación con Sofía', dt(today, soon.getHours(), soon.getMinutes()), dt(today, Math.min(23, soon.getHours() + 1), soon.getMinutes()), 'LOCATION:Piscina municipal\r\n')
    + ev('b', 'P: Reunión de equipo', dt(today, 9, 30), dt(today, 10, 30))
    + ev('k', 'S: Vacuna', dt(today, 17, 0), dt(today, 17, 30), 'EXDATE;TZID=Europe/Madrid:' + dt(7, 17, 0) + '\r\nRRULE:FREQ=WEEKLY;COUNT=3\r\n')
    + ev('c', 'Cena con los abuelos', dt(today, 21, 0), dt(today, 23, 0))
    + ev('d', 'P Pádel', dt(-mon, 19, 0), dt(-mon, 20, 30), 'RRULE:FREQ=WEEKLY;BYDAY=MO,TH\r\n')
    + ev('e', 'S: Pediatra', dt(1, 12, 0), dt(1, 12, 30), 'LOCATION:Centro de salud\r\n')
    + ev('f', 'M: Yoga', dt(1 - mon, 18, 0), dt(1 - mon, 19, 0), 'RRULE:FREQ=WEEKLY;INTERVAL=1\r\n')
    + ev('g', 'Compra semanal', dt(5 - mon, 10, 0), dt(5 - mon, 11, 0), 'RRULE:FREQ=WEEKLY\r\n')
    + `BEGIN:VEVENT\r\nUID:h\r\nSUMMARY:Cumpleaños de la tía Carmen\r\nDTSTART;VALUE=DATE:${dd(2)}\r\nDTEND;VALUE=DATE:${dd(3)}\r\nEND:VEVENT\r\n`
    + ev('i', 'M: Peluquería', dt(3, 12, 0), dt(3, 13, 0))
    + ev('j', 'P: Vuelo a Madrid', dt(4, 7, 30), dt(4, 9, 0))
    + 'END:VCALENDAR\r\n';
  return parseICS(ics);
}

export function demoWeather() {
  const now = new Date();
  const hourly = [];
  for (let h = 0; h < 48; h++) {
    const t = new Date(startOfDay(now).getTime() + h * 3600e3);
    const hr = t.getHours();
    hourly.push({ time: `${ymd(t)}T${pad(hr)}:00`, temp: Math.round(14 + 6 * Math.sin(((hr - 8) / 24) * Math.PI * 2)), code: hr > 7 && hr < 18 ? (hr < 13 ? 1 : 2) : 0, rain: 5, isDay: hr > 7 && hr < 18 });
  }
  return { temp: 19, code: 2, isDay: true, max: 21, min: 11, hourly, aqi: 24 };
}
