// Lector de calendarios ICS (el enlace público de iCloud) con eventos repetidos.
import { DAY, addDays, startOfDay } from './util.js';

const fmtCache = {};
function tzOffset(ms, tz) {
  const f = (fmtCache[tz] ||= new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }));
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - ms;
}

function zoned(y, mo, d, h, mi, s, tz) {
  try {
    const guess = Date.UTC(y, mo, d, h, mi, s);
    let t = guess - tzOffset(guess, tz);
    t = guess - tzOffset(t, tz);
    return new Date(t);
  } catch {
    return new Date(y, mo, d, h, mi, s); // zona desconocida: hora local
  }
}

function parseDate(value, params) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(value || '');
  if (!m) return null;
  const [, y, mo, d, h, mi, s, z] = m;
  if (h === undefined || params.VALUE === 'DATE') return { date: new Date(+y, +mo - 1, +d), allDay: true };
  if (z) return { date: new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +(s || 0))), allDay: false };
  if (params.TZID) return { date: zoned(+y, +mo - 1, +d, +h, +mi, +(s || 0), params.TZID.replace(/^"|"$/g, '')), allDay: false };
  return { date: new Date(+y, +mo - 1, +d, +h, +mi, +(s || 0)), allDay: false };
}

const unescape = (v) => v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');

function parseLine(line) {
  let i = 0, q = false;
  for (; i < line.length; i++) {
    const c = line[i];
    if (c === '"') q = !q;
    else if (c === ':' && !q) break;
  }
  const head = line.slice(0, i), value = line.slice(i + 1);
  const [name, ...ps] = head.split(';');
  const params = {};
  for (const p of ps) { const j = p.indexOf('='); if (j > 0) params[p.slice(0, j).toUpperCase()] = p.slice(j + 1); }
  return { name: name.toUpperCase(), params, value };
}

export function parseICS(text) {
  if (!/BEGIN:VCALENDAR/.test(text)) throw new Error('No parece un calendario');
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n').map((l) => l.trimEnd());
  const out = [];
  let cur = null, nested = 0;
  for (const raw of lines) {
    if (!raw) continue;
    if (raw === 'BEGIN:VEVENT') { cur = { exdates: [] }; nested = 0; continue; }
    if (!cur) continue;
    if (raw === 'END:VEVENT') { if (cur.start) out.push(cur); cur = null; continue; }
    if (raw.startsWith('BEGIN:')) { nested++; continue; } // VALARM, etc.
    if (raw.startsWith('END:')) { nested--; continue; }
    if (nested > 0) continue;
    const { name, params, value } = parseLine(raw);
    switch (name) {
      case 'UID': cur.uid = value; break;
      case 'SUMMARY': cur.title = unescape(value); break;
      case 'LOCATION': cur.location = unescape(value).split('\n')[0]; break;
      case 'STATUS': cur.status = value.toUpperCase(); break;
      case 'DTSTART': { const p = parseDate(value, params); if (p) { cur.start = p.date; cur.allDay = p.allDay; } break; }
      case 'DTEND': { const p = parseDate(value, params); if (p) cur.end = p.date; break; }
      case 'DURATION': cur.duration = parseDuration(value); break;
      case 'RRULE': cur.rrule = Object.fromEntries(value.split(';').map((kv) => kv.split('=')).map(([k, v]) => [k.toUpperCase(), v])); break;
      case 'EXDATE': for (const v of value.split(',')) { const p = parseDate(v, params); if (p) cur.exdates.push(p.date.getTime()); } break;
      case 'RECURRENCE-ID': { const p = parseDate(value, params); if (p) cur.recurrenceId = p.date.getTime(); break; }
    }
  }
  return out;
}

function parseDuration(v) {
  const m = /^(-)?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(v || '');
  if (!m) return 0;
  const ms = ((+m[2] || 0) * 7 * DAY) + ((+m[3] || 0) * DAY) + ((+m[4] || 0) * 3600e3) + ((+m[5] || 0) * 60e3) + ((+m[6] || 0) * 1e3);
  return m[1] ? -ms : ms;
}

const WD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

function withTime(day, src) {
  const x = new Date(day);
  x.setHours(src.getHours(), src.getMinutes(), src.getSeconds(), 0);
  return x;
}

// Día n-ésimo (1, 2, -1…) de un día de la semana dentro de un mes.
function nthWeekday(year, month, wd, n) {
  if (n > 0) {
    const first = new Date(year, month, 1);
    const d = 1 + ((wd - first.getDay() + 7) % 7) + (n - 1) * 7;
    const r = new Date(year, month, d);
    return r.getMonth() === month ? r : null;
  }
  const last = new Date(year, month + 1, 0);
  const d = last.getDate() - ((last.getDay() - wd + 7) % 7) + (n + 1) * 7;
  const r = new Date(year, month, d);
  return r.getMonth() === month && d > 0 ? r : null;
}

// Genera los inicios de un evento repetido, en orden, hasta "to".
function* occurrences(ev, from, to) {
  const r = ev.rrule, start = ev.start;
  const freq = r.FREQ, interval = Math.max(1, +r.INTERVAL || 1);
  const count = r.COUNT ? +r.COUNT : Infinity;
  let until = Infinity;
  if (r.UNTIL) { const p = parseDate(r.UNTIL, {}); if (p) until = p.allDay ? p.date.getTime() + DAY - 1 : p.date.getTime(); }
  const byday = r.BYDAY ? r.BYDAY.split(',').map((s) => { const m = /^([+-]?\d+)?([A-Z]{2})$/.exec(s); return m ? { n: m[1] ? +m[1] : 0, wd: WD[m[2]] } : null; }).filter(Boolean) : null;
  const bymonthday = r.BYMONTHDAY ? r.BYMONTHDAY.split(',').map(Number) : null;
  let n = 0, guard = 0;
  const emit = function* (d) {
    if (d < start) return false;
    if (n >= count || d.getTime() > until || d > to) return 'stop';
    n++;
    yield d;
  };
  const day0 = startOfDay(start);

  if (freq === 'DAILY') {
    let k = 0;
    if (count === Infinity) k = Math.max(0, Math.floor((from - day0 - 2 * DAY) / (interval * DAY)));
    for (; guard++ < 3000; k++) {
      const d = withTime(addDays(day0, k * interval), start);
      if (byday && !byday.some((b) => b.wd === d.getDay())) continue;
      const res = yield* emit(d); if (res === 'stop') return;
    }
  } else if (freq === 'WEEKLY') {
    const days = byday ? byday.map((b) => b.wd) : [start.getDay()];
    const week0 = addDays(day0, -((day0.getDay() + 6) % 7)); // semana desde lunes (WKST=MO)
    let k = 0;
    if (count === Infinity) k = Math.max(0, Math.floor((from - week0 - 7 * DAY) / (interval * 7 * DAY)));
    for (; guard++ < 3000; k++) {
      const wk = addDays(week0, k * interval * 7);
      const ds = days.map((wd) => withTime(addDays(wk, (wd + 6) % 7), start)).sort((a, b) => a - b);
      for (const d of ds) { const res = yield* emit(d); if (res === 'stop') return; }
    }
  } else if (freq === 'MONTHLY') {
    for (let k = 0; guard++ < 1200; k += interval) {
      const y = start.getFullYear(), m = start.getMonth() + k;
      const base = new Date(y, m, 1);
      let ds = [];
      if (byday) ds = byday.map((b) => nthWeekday(base.getFullYear(), base.getMonth(), b.wd, b.n || 1)).filter(Boolean);
      else if (bymonthday) ds = bymonthday.map((md) => md > 0 ? new Date(base.getFullYear(), base.getMonth(), md) : new Date(base.getFullYear(), base.getMonth() + 1, md + 1)).filter((d) => d.getMonth() === base.getMonth());
      else { const d = new Date(base.getFullYear(), base.getMonth(), start.getDate()); if (d.getMonth() === base.getMonth()) ds = [d]; }
      ds = ds.map((d) => withTime(d, start)).sort((a, b) => a - b);
      for (const d of ds) { const res = yield* emit(d); if (res === 'stop') return; }
    }
  } else if (freq === 'YEARLY') {
    for (let k = 0; guard++ < 200; k += interval) {
      const d = new Date(start.getFullYear() + k, start.getMonth(), start.getDate());
      if (d.getMonth() !== start.getMonth()) continue; // 29 de febrero
      const res = yield* emit(withTime(d, start)); if (res === 'stop') return;
    }
  } else {
    yield start;
  }
}

// Devuelve los eventos (ya repetidos) que tocan el intervalo [from, to).
export function expandEvents(raw, from, to) {
  const overrides = new Map();
  for (const e of raw) if (e.recurrenceId != null) overrides.set(`${e.uid}|${e.recurrenceId}`, e);
  const out = [];
  const push = (e, s) => {
    let dur = e.end ? e.end - e.start : e.duration || (e.allDay ? DAY : 3600e3);
    if (dur <= 0) dur = e.allDay ? DAY : 0;
    const end = new Date(s.getTime() + dur);
    if (end > from && s < to || (dur === 0 && s >= from && s < to)) {
      out.push({ uid: e.uid, title: e.title || '(Sin título)', start: s, end, allDay: !!e.allDay, location: e.location || '' });
    }
  };
  for (const e of raw) {
    if (e.status === 'CANCELLED') continue;
    if (e.recurrenceId != null) { push(e, e.start); continue; }
    if (!e.rrule) { push(e, e.start); continue; }
    const ex = new Set(e.exdates);
    for (const s of occurrences(e, from, to)) {
      const t = s.getTime();
      if (ex.has(t) || overrides.has(`${e.uid}|${t}`)) continue;
      push(e, s);
    }
  }
  return out.sort((a, b) => a.start - b.start || (b.allDay - a.allDay));
}
