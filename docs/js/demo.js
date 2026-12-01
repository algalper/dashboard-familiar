// Modo demo (?demo): datos de ejemplo en memoria, sin Todoist ni calendario reales.
import { addDays, startOfWeek, startOfDay, ymd, pad, parseYmd, norm } from './util.js';
import { parseICS } from './ics.js';

export function demoTodoist() {
  let n = 100;
  const id = () => String(++n);
  const projects = [
    { id: 'p-compra', name: 'Compra' }, { id: 'p-casa', name: 'Casa' },
    { id: 'p-metas', name: 'Metas' }, { id: 'p-habitos', name: 'Hábitos' }, { id: 'p-panel', name: 'Panel' },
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
  const t = (content, project_id, extra = {}) => ({ id: id(), content, project_id, section_id: null, labels: [], due: null, priority: 1, description: '', added_at: old, checked: false, ...extra });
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
    t('Comprar regalo para la abuela', 'p-casa', { labels: ['mama'], priority: 4, due: { date: d(0), string: 'hoy', is_recurring: false } }),
    t('Renovar el DNI', 'p-casa', { labels: ['mama'], due: { date: d(4), string: '', is_recurring: false } }),
    t('Llamar al seguro del coche', 'p-casa', { labels: ['papa'], priority: 4 }),
    t('Montar la cuna nueva', 'p-casa', { labels: ['papa'], due: { date: d(1), string: 'mañana', is_recurring: false } }),
    t('Revisar la declaración', 'p-casa', { labels: ['papa'], due: { date: d(5), string: '', is_recurring: false } }),
    t('Arreglar la persiana', 'p-casa', { labels: ['papa'], due: { date: d(8), string: '', is_recurring: false } }),
    t('Pagar internet', 'p-casa', { due: { date: d(2), string: 'cada mes', is_recurring: true } }),
    t('Cambiar el filtro del agua', 'p-casa', { labels: ['papa'], due: { date: d(6), string: 'cada 3 meses', is_recurring: true } }),
    t('Vacuna de los 6 meses', 'p-casa', { labels: ['sofia'], priority: 4, due: { date: d(3), string: '2 dic', is_recurring: false } }),
    t('Revisión con la pediatra', 'p-casa', { labels: ['sofia'], due: { date: d(9), string: '', is_recurring: false } }),
    t('Ver guarderías', 'p-casa', { labels: ['sofia'] }),
    t('ITV del coche', 'p-casa', { labels: ['papa'], priority: 4, due: { date: d(-1), string: '', is_recurring: false } }),
    t('Caminar 8.000 pasos', 'p-metas', { section_id: 's-sem', labels: ['papa'], due: { date: ymd(addDays(wk, 7)), string: 'cada lunes', is_recurring: true } }),
    t('Leer 20 minutos', 'p-metas', { section_id: 's-sem', labels: ['mama'], due: { date: ymd(wk), string: 'cada lunes', is_recurring: true } }),
    t('Paseo al aire libre', 'p-metas', { section_id: 's-sem', labels: ['sofia'], due: { date: ymd(wk), string: 'cada lunes', is_recurring: true } }),
    t('Cena fuera los dos', 'p-metas', { section_id: 's-mes', due: { date: d(10), string: 'cada mes', is_recurring: true } }),
    t('Llamar a los abuelos', 'p-metas', { section_id: 's-mes', labels: ['mama'], due: { date: d(3), string: 'cada mes', is_recurring: true } }),
    t('Correr 10 km', 'p-metas', { section_id: 's-mes', labels: ['papa'], due: { date: d(12), string: 'cada mes', is_recurring: true } }),
    t('Terminar un libro', 'p-metas', { section_id: 's-mes', labels: ['mama'], due: { date: d(15), string: 'cada mes', is_recurring: true } }),
    t('Clase de inglés', 'p-metas', { section_id: 's-sem', labels: ['mama'], due: { date: ymd(wk), string: 'cada lunes', is_recurring: true } }),
  ];
  const completed = [];
  const byTitle = (c) => tasks.find((x) => x.content === c);
  // Historial de metas para que el calendario de puntos tenga algo.
  for (let k = 1; k < 26; k++) {
    const day = addDays(startOfDay(now), -k);
    if (k % 7 === 2) completed.push({ id: byTitle('Caminar 8.000 pasos').id, content: 'Caminar 8.000 pasos', project_id: 'p-metas', completed_at: new Date(day.getTime() + 9 * 3600e3).toISOString(), labels: ['papa'] });
    if (k % 7 === 4) completed.push({ id: byTitle('Leer 20 minutos').id, content: 'Leer 20 minutos', project_id: 'p-metas', completed_at: new Date(day.getTime() + 21 * 3600e3).toISOString(), labels: ['mama'] });
    if (k % 7 === 5 && k > 8) completed.push({ id: byTitle('Paseo al aire libre').id, content: 'Paseo al aire libre', project_id: 'p-metas', completed_at: new Date(day.getTime() + 11 * 3600e3).toISOString(), labels: ['sofia'] });
  }
  completed.push({ id: byTitle('Caminar 8.000 pasos').id, content: 'Caminar 8.000 pasos', project_id: 'p-metas', completed_at: new Date(Math.max(wk.getTime() + 8 * 3600e3, now.getTime() - 3 * 3600e3)).toISOString(), labels: ['papa'] });
  // Hábitos: lo hecho cada día de esta semana (0 = lunes) y si ya está hecho hoy.
  const daily = (k) => ({ date: d(k), string: 'cada día', is_recurring: true });
  const habit = (content, labels, due, days, today) => {
    const h = t(content, 'p-habitos', { labels, due });
    tasks.push(h);
    for (const k of days) {
      const at = new Date(addDays(wk, k).getTime() + 10 * 3600e3);
      if (at < startOfDay(now)) completed.push({ id: h.id, content, project_id: 'p-habitos', labels, completed_at: at.toISOString() });
    }
    if (today) completed.push({ id: h.id, content, project_id: 'p-habitos', labels, completed_at: new Date(Math.max(startOfDay(now).getTime() + 60e3, now.getTime() - 3600e3)).toISOString() });
  };
  habit('Beber 2 litros de agua', ['papa'], daily(1), [0, 1, 2, 4, 5], true);
  habit('Correr 3 veces por semana', ['papa'], daily(0), [1, 3], false);
  habit('Leer 10 páginas', ['papa'], daily(0), [0, 2, 3, 5], false);
  habit('Estirar 10 minutos', ['mama'], daily(0), [0, 1, 2, 3, 4, 5], false);
  habit('Yoga 2 veces por semana', ['mama'], daily(1), [1], true);
  habit('Escribir el diario', ['mama'], { date: d(-1), string: 'cada 3 días', is_recurring: true }, [2], false);
  habit('Tiempo boca abajo', ['sofia'], daily(0), [0, 1, 2, 3, 4, 5], false);
  habit('Leer un cuento', ['sofia'], daily(1), [0, 2, 4], true);
  habit('Cena sin pantallas', [], daily(0), [0, 1, 3, 4], false);
  habit('Paseo juntos por la playa', [], { date: ymd(addDays(wk, 12)), string: 'cada sábado', is_recurring: true }, [5], false);
  const wait = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 120));
  const find = (tid) => tasks.find((x) => x.id === tid);
  return {
    projects: () => wait(projects),
    sections: (pid) => wait(sections[pid] || []),
    tasks: () => wait(tasks.filter((x) => !x.checked)),
    completed: (since, until) => wait(completed.filter((c) => new Date(c.completed_at) >= since && new Date(c.completed_at) < until)),
    addTask: (task) => { const x = t(task.content, task.project_id, { section_id: task.section_id || null, labels: task.labels || [], priority: task.priority || 1, added_at: new Date().toISOString() }); if (task.due_date) x.due = { date: task.due_date, string: '', is_recurring: false }; else if (task.due_string) x.due = { date: d(task.due_string.includes('mañana') ? 1 : 0), string: task.due_string, is_recurring: /cada/.test(task.due_string) }; tasks.push(x); return wait(x); },
    updateTask: (tid, f) => { Object.assign(find(tid) || {}, f); return wait(find(tid)); },
    closeTask: (tid) => {
      const x = find(tid); if (!x) return wait(null);
      completed.push({ id: x.id, content: x.content, project_id: x.project_id, labels: x.labels, completed_at: new Date().toISOString() });
      if (x.due?.is_recurring) {
        const s = norm(x.due.string), every = /cada (\d+) dias/.exec(s);
        const step = every ? Number(every[1]) : /dia/.test(s) ? 1 : /mes/.test(s) ? 30 : 7;
        let nd = addDays(parseYmd(x.due.date), step);
        while (nd <= startOfDay(new Date())) nd = addDays(nd, step);
        x.due = { ...x.due, date: ymd(nd) };
      } else x.checked = true;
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
    + ev('e', 'Pediatra de la niña', dt(1, 12, 0), dt(1, 12, 30), 'LOCATION:Centro de salud\r\n')
    + ev('f', 'M: Yoga', dt(1 - mon, 18, 0), dt(1 - mon, 19, 0), 'RRULE:FREQ=WEEKLY;INTERVAL=1\r\n')
    + ev('g', 'Compra semanal', dt(5 - mon, 10, 0), dt(5 - mon, 11, 0), 'RRULE:FREQ=WEEKLY\r\n')
    + `BEGIN:VEVENT\r\nUID:h\r\nSUMMARY:Cumpleaños de la tía Carmen\r\nDTSTART;VALUE=DATE:${dd(2)}\r\nDTEND;VALUE=DATE:${dd(3)}\r\nEND:VEVENT\r\n`
    + ev('i', 'Peluquería Alba', dt(3, 12, 0), dt(3, 13, 0))
    + ev('j', 'Vuelo de Fito a Madrid', dt(4, 7, 30), dt(4, 9, 0))
    + ev('l', 'Llamada con enfermería', dt(-mon - 3, 18, 0), dt(-mon - 3, 18, 30))
    + ev('m', 'Revisión del pediatra', dt(-mon - 2, 10, 30), dt(-mon - 2, 11, 0))
    + ev('n', 'Su cita en Rincón de la Victoria', dt(-mon - 2, 12, 44), dt(-mon - 2, 13, 30))
    + ev('o', 'S: Revisión del pediatra en el centro de salud de Rincón de la Victoria con la vacuna', dt(2, 10, 30), dt(2, 11, 0))
    + ev('q', 'Su cita en Rincón de la Victoria', dt(2, 12, 44), dt(2, 13, 30))
    + 'END:VCALENDAR\r\n';
  return parseICS(ics);
}

export function demoWeather() {
  const today = startOfDay(new Date());
  const codes = [2, 1, 0, 3, 61, 80, 1], rain = [10, 5, 0, 30, 80, 60, 15];
  const daily = codes.map((code, i) => ({
    date: ymd(new Date(today.getTime() + i * 86400e3 + 12 * 3600e3)), code,
    max: [21, 22, 23, 19, 16, 17, 20][i], min: [11, 12, 12, 13, 11, 10, 11][i], rain: rain[i],
  }));
  return { daily, aqi: 24 };
}
