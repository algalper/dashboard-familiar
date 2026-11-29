// Pantallas del panel. Cada función devuelve HTML; main.js lo pinta y gestiona los toques.
import {
  esc, norm, PEOPLE, PERSON_IDS, DIAS, DIAS_LUNES, LETRAS, MESES, cap, fmtTime, fmtLongDate, fmtShortDate,
  relDay, inDays, ago, startOfDay, startOfWeek, startOfMonth, addDays, addMonths, sameDay, ymd, weekdayIndex,
} from './util.js';
import { ICON } from './icons.js';
import { FACTS, TONES, weatherInfo, aqiInfo } from './data.js';
import * as M from './model.js';

const pv = (id) => { const p = PEOPLE[id]; return `--pc:${p.color};--pbg:${p.bg};--pink:${p.ink};--pline:${p.line};--pon:${p.onColor}`; };
const ini = (id, cls = '') => `<span class="ini ${cls}" style="${pv(id)}">${PEOPLE[id].initial}</span>`;
const box = (done) => `<span class="box ${done ? 'on' : ''}">${done ? ICON.check : ''}</span>`;
const circ = (done) => `<span class="circ ${done ? 'on' : ''}">${done ? ICON.check : ''}</span>`;
const pageHead = (title, sub, right = '') => `<header class="phead"><h1>${title}</h1>${sub ? `<span class="sub">${sub}</span>` : ''}<div class="phead-r">${right}</div></header>`;

// ---------- Barra lateral ----------
export const PAGES = [
  ['hoy', 'Hoy'], ['semana', 'Semana'], ['compra', 'Compra'], ['menu', 'Menú'], ['tareas', 'Tareas'], ['metas', 'Metas'],
];

export function sidebar(page) {
  const now = new Date();
  const shop = M.shopping().length;
  const due = M.casa().filter((t) => t.dueDate && t.dueDate <= now).length;
  const badges = { compra: shop, tareas: due };
  const st = M.state.status;
  const pending = M.pendingCount();
  const err = st.tdError || st.calError;
  const dot = pending ? 'amber' : err ? 'red' : 'green';
  const fresh = M.state.cache.tdAt ? ago(M.state.cache.tdAt) : 'sin sincronizar';
  return `<nav class="side">
    ${PAGES.map(([id, label]) => `<a href="#${id}" class="nav ${page === id ? 'on' : ''}" data-act="nav" data-page="${id}">
      <span class="ico">${ICON[id]}${badges[id] ? `<b class="badge">${badges[id] > 99 ? '99+' : badges[id]}</b>` : ''}</span><span>${label}</span></a>`).join('')}
    <div class="side-foot">
      <button class="sync ${st.syncing ? 'spin' : ''}" data-act="refresh" aria-label="Actualizar">${ICON.refresh}<span>Actualizar</span></button>
      <div class="fresh"><i class="dot ${dot}"></i>${esc(fresh)}</div>
      ${pending ? `<div class="fresh warn">${pending} sin enviar</div>` : ''}
      <a href="#ajustes" class="nav small ${page === 'ajustes' ? 'on' : ''}" data-act="nav" data-page="ajustes"><span class="ico">${ICON.ajustes}</span><span>Ajustes</span></a>
    </div>
  </nav>`;
}

export function banner() {
  const st = M.state.status;
  const msgs = [st.tdError, st.calError].filter(Boolean);
  if (M.DEMO) msgs.unshift('Modo demo: datos de ejemplo, nada se guarda en Todoist.');
  if (!msgs.length) return '';
  return `<div class="banner ${M.DEMO && msgs.length === 1 ? 'info' : ''}">${msgs.map(esc).join(' · ')}</div>`;
}

// ---------- Hoy ----------
function weatherBlock() {
  const w = M.state.cache.weather;
  if (!w) return `<div class="weather empty">${M.state.status.weatherError ? 'Sin datos del tiempo' : 'Cargando el tiempo…'}</div>`;
  const info = weatherInfo(w.code, w.isDay);
  const now = new Date();
  const idx = w.hourly.findIndex((h) => { const t = new Date(h.time); return sameDay(t, now) && t.getHours() === now.getHours(); });
  const start = idx >= 0 ? idx : w.hourly.findIndex((h) => new Date(h.time) >= now);
  const hours = w.hourly.slice(Math.max(0, start), Math.max(0, start) + 7);
  const next12 = w.hourly.slice(Math.max(0, start), Math.max(0, start) + 12);
  const rainy = next12.find((h) => h.rain >= 50);
  const rainTxt = rainy ? `Posible lluvia a las ${new Date(rainy.time).getHours()} h.` : 'Sin lluvia a la vista.';
  const aq = aqiInfo(w.aqi);
  return `<div class="weather">
    <div class="w-now">
      <span class="w-ico">${ICON[info.icon]}</span>
      <span class="w-temp">${Math.round(w.temp)}°</span>
      <div class="w-meta">
        <div class="w-cond">${esc(info.text)}</div>
        <div class="w-mm">Máx ${Math.round(w.max)}° · Mín ${Math.round(w.min)}°</div>
        ${aq ? `<div class="w-aq"><i style="background:${aq.color}"></i>Aire ${Math.round(w.aqi)} · ${aq.text}</div>` : ''}
      </div>
    </div>
    <div class="w-rain">${rainTxt}</div>
    <div class="w-hours">${hours.map((h, i) => { const hi = weatherInfo(h.code, h.isDay); return `<div><span>${i === 0 ? 'Ahora' : `${new Date(h.time).getHours()}h`}</span>${ICON[hi.icon]}<b>${Math.round(h.temp)}°</b></div>`; }).join('')}</div>
    <a class="attr" href="https://open-meteo.com/" target="_blank" rel="noopener">Tiempo: Open-Meteo.com</a>
  </div>`;
}

function ring(person, done, total) {
  const p = PEOPLE[person];
  const r = 25, c = 2 * Math.PI * r, f = total ? done / total : 0;
  return `<div class="ring" style="${pv(person)}">
    <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="${r}" class="rbg"/><circle cx="30" cy="30" r="${r}" class="rfg" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 30 30)"/></svg>
    <b>${done}/${total}</b><span>${p.label}</span></div>`;
}

function nextEvent(now) {
  const evs = M.events(addDays(now, -1), addDays(now, 8)).filter((e) => !e.allDay && e.end > now);
  return evs[0] || null;
}

function proximoCard(now) {
  const e = nextEvent(now);
  if (!e) {
    return `<section class="next empty"><div class="next-k">PRÓXIMO</div><div class="next-t">${M.state.cfg.calUrl ? 'Nada en el calendario estos días' : 'Calendario sin conectar'}</div>
      <div class="next-m">${M.state.cfg.calUrl ? 'Los eventos se añaden en la app Calendario.' : 'Añade el enlace del calendario en Ajustes.'}</div></section>`;
  }
  const mins = Math.round((e.start - now) / 60000);
  const leave = mins - (Number(M.state.cfg.leaveMin) || 15);
  let pill, big = '';
  if (mins <= 0) pill = 'EN CURSO';
  else if (leave > 90) pill = `SALIR A LAS ${fmtTime(new Date(e.start.getTime() - (Number(M.state.cfg.leaveMin) || 15) * 60000))}`;
  else if (leave > 0) pill = `SALIR EN ${leave} MIN`;
  else { pill = 'SAL YA'; big = `<div class="next-big">${mins}<small>MIN</small></div>`; }
  const day = sameDay(e.start, now) ? '' : ` · ${relDay(e.start, now).toUpperCase()}`;
  return `<section class="next" style="${pv(e.person)}">
    <div class="next-body">
      <div class="next-k">PRÓXIMO · ${PEOPLE[e.person].label.toUpperCase()}${day}</div>
      <div class="next-t">${esc(e.title)}</div>
      <div class="next-m">${fmtTime(e.start)} – ${fmtTime(e.end)}${e.location ? ` · ${esc(e.location)}` : ''}</div>
      <span class="pill">${ICON.car}${pill}</span>
    </div>${big}</section>`;
}

function todayItems(person, now) {
  const s = startOfDay(now), e = addDays(s, 1);
  const evs = M.events(s, e).filter((ev) => ev.person === person || ev.person === 'familia').map((ev) => ({ kind: 'ev', ev, sort: ev.allDay ? 0 : ev.start.getTime() }));
  const tasks = M.casa().filter((t) => t.person === person && t.dueDate && t.dueDate < e).map((t) => ({ kind: 'task', t, sort: Infinity }));
  return [...evs, ...tasks].sort((a, b) => a.sort - b.sort);
}

function personColumn(person, now, ui) {
  const p = PEOPLE[person];
  const weekly = M.goals(now).filter((g) => g.person === person && g.period === 'semana');
  const done = weekly.filter((g) => g.done).length;
  const goal = weekly.find((g) => !g.done) || weekly[0];
  const items = todayItems(person, now);
  const open = ui.expanded?.[person];
  const shown = open ? items : items.slice(0, 3);
  const row = (it) => {
    if (it.kind === 'ev') {
      const ev = it.ev;
      return `<div class="item ev" style="${pv(ev.person)}"><small>${ev.allDay ? 'Todo el día' : fmtTime(ev.start)}${ev.person === 'familia' && person !== 'familia' ? ' · Familia' : ''}</small>${esc(ev.title)}</div>`;
    }
    const t = it.t;
    const late = t.dueDate < startOfDay(now);
    return `<button class="item task" data-act="complete" data-id="${esc(t.id)}">${circ(false)}<span>${esc(t.title)}${late ? '<small class="late">Atrasada</small>' : ''}</span></button>`;
  };
  return `<div class="pcol" style="${pv(person)}">
    <div class="phd">${ini(person)}<span>${p.label.toUpperCase()}</span></div>
    ${goal ? `<button class="goal-row ${goal.done ? 'done' : ''}" data-act="goal" data-id="${esc(goal.id)}">${box(goal.done)}<span>${esc(goal.title)}</span><em>${done}/${weekly.length}</em></button>` : '<div class="goal-row none">Sin meta esta semana</div>'}
    <div class="klabel">HOY</div>
    ${shown.map(row).join('') || '<div class="nada">Nada para hoy</div>'}
    ${items.length > 3 ? `<button class="more" data-act="expand" data-person="${person}">${open ? 'Ver menos' : `+${items.length - 3} más hoy`}</button>` : ''}
  </div>`;
}

function upcoming(now) {
  const s = startOfDay(now), e = addDays(s, 8);
  const evs = M.events(now, e).map((ev) => ({ when: ev.start, allDay: ev.allDay, person: ev.person, title: ev.title }));
  const tasks = M.casa().filter((t) => t.dueDate && t.dueDate >= s && t.dueDate < e).map((t) => ({ when: t.dueDate, allDay: true, person: t.person, title: t.title, task: true }));
  const all = [...evs, ...tasks].sort((a, b) => a.when - b.when).slice(0, 7);
  if (!all.length) return '<div class="nada">Nada importante en los próximos días</div>';
  return all.map((x) => `<div class="up">${ini(x.person, 'sm')}<span><b>${relDay(x.when, now)}${x.allDay ? '' : ` ${fmtTime(x.when)}`}</b> · ${esc(x.title)}</span></div>`).join('');
}

function factCard(now) {
  const start = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now - start) / 86400000);
  const [cat, title, text] = FACTS[(day + now.getFullYear()) % FACTS.length];
  return `<section class="fact"><div><div class="klabel">¿SABÍAS QUE…? · ${esc(cat.toUpperCase())}</div><h3>${esc(title)}</h3><p>${esc(text)}</p></div><div class="fact-art">${ICON.sparkle}</div></section>`;
}

export function hoy(ui) {
  const now = new Date();
  const goals = M.goals(now).filter((g) => g.period === 'semana');
  const dishes = M.state.local.menu.dishes.length;
  const missing = M.menuMissing().length;
  const shop = M.shopping();
  return `<section class="page hoy">
    <header class="hoy-top">
      <div class="clock"><div class="time" data-clock>${fmtTime(now)}</div><div class="date">${DIAS[now.getDay()].toUpperCase()} <em>${fmtShortDate(now)}</em></div></div>
      ${weatherBlock()}
      <div class="goals-strip"><div class="klabel">METAS · ESTA SEMANA</div><div class="rings">
        ${PERSON_IDS.map((p) => { const g = goals.filter((x) => x.person === p); return ring(p, g.filter((x) => x.done).length, g.length); }).join('')}
      </div></div>
    </header>
    ${proximoCard(now)}
    <div class="hoy-main">
      <div class="cols">${PERSON_IDS.map((p) => personColumn(p, now, ui)).join('')}</div>
      ${factCard(now)}
      <aside class="hoy-side">
        <a class="menu-line" href="#menu" data-act="nav" data-page="menu">${ICON.menu}<span><b>Menú:</b> ${dishes} ${dishes === 1 ? 'receta' : 'recetas'} esta semana${missing ? ` · faltan ${missing} ingredientes` : ''}</span></a>
        <div class="klabel">PRÓXIMOS DÍAS · LO IMPORTANTE</div>
        <div class="ups">${upcoming(now)}</div>
        <a class="shop-tile" href="#compra" data-act="nav" data-page="compra">
          <div><div class="klabel">COMPRA</div><div class="big">${shop.length}</div><div class="muted">por comprar</div></div>
          <ul>${shop.slice(0, 3).map((t) => `<li>${esc(t.title)}</li>`).join('')}${shop.length > 3 ? `<li class="muted">y ${shop.length - 3} más</li>` : ''}</ul>
        </a>
      </aside>
    </div>
  </section>`;
}

// ---------- Semana ----------
export function semana(ui) {
  const now = new Date();
  const ws = addDays(startOfWeek(now), 7 * (ui.weekOffset || 0));
  const we = addDays(ws, 7);
  const evs = M.events(ws, we);
  const range = `${fmtShortDate(ws)} – ${fmtShortDate(addDays(we, -1))}`;
  const chip = (e) => `<div class="chip" style="${pv(e.person)}"><b>${e.allDay ? 'Todo el día' : fmtTime(e.start)}</b> ${esc(e.title)}</div>`;
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i), de = addDays(d, 1);
    const dayEvs = evs.filter((e) => e.start < de && e.end > d);
    const isToday = sameDay(d, now);
    rows.push(`<div class="wrow ${isToday ? 'today' : ''}">
      <div class="wday"><div><span>${isToday ? 'HOY' : sameDay(d, addDays(now, 1)) ? 'MAÑANA' : DIAS[d.getDay()].toUpperCase()}</span><b>${d.getDate()}</b></div>
        ${dayEvs.filter((e) => e.person === 'familia').map(chip).join('')}</div>
      ${PERSON_IDS.map((p) => `<div class="wcell">${dayEvs.filter((e) => e.person === p).map(chip).join('')}</div>`).join('')}
    </div>`);
  }
  const nav = `<div class="seg"><button data-act="week" data-d="-1" aria-label="Semana anterior">${ICON.left}</button><button data-act="week" data-d="0">Hoy</button><button data-act="week" data-d="1" aria-label="Semana siguiente">${ICON.right}</button></div>`;
  return `<section class="page semana">
    ${pageHead('La semana', range, nav)}
    <div class="wgrid">
      <div class="whead"><div class="wday-h"><span class="ini-f">Familia</span></div>${PERSON_IDS.map((p) => `<div class="wph" style="${pv(p)}">${ini(p)}<span>${PEOPLE[p].label.toUpperCase()}</span></div>`).join('')}</div>
      ${rows.join('')}
    </div>
    <p class="note">Solo lectura. Los eventos se añaden en la app Calendario del iPhone; empieza el título con P:, M: o S: para darle color.${M.state.cache.calAt ? ` Calendario leído ${ago(M.state.cache.calAt)}.` : ''}</p>
  </section>`;
}

// ---------- Compra ----------
export function compra() {
  const list = M.shopping();
  const onList = new Map(list.map((t) => [norm(t.title), t]));
  const sections = M.state.cache.sections[M.state.cache.projects.compra] || [];
  const secName = (id) => sections.find((s) => s.id === id)?.name || '';
  const cards = M.products().map((c) => {
    const [bg, fg] = TONES[c.tone] || TONES.slate;
    const count = c.items.filter((i) => onList.has(norm(i))).length;
    return `<div class="cat" style="--cbg:${bg};--cfg:${fg}">
      <div class="cat-h"><span>${esc(c.cat)}</span>${count ? `<b>${count}</b>` : ''}</div>
      <div class="chips">${c.items.map((i) => { const on = onList.has(norm(i)); return `<button class="prod ${on ? 'on' : ''}" data-act="product" data-name="${esc(i)}" data-cat="${esc(c.cat)}">${on ? ICON.check : ''}${esc(i)}</button>`; }).join('')}</div>
    </div>`;
  }).join('');
  const done = M.doneToday('compra');
  return `<section class="page compra">
    ${pageHead('Se acabó…', 'Toca lo que se acabe y pasa a la lista.')}
    <div class="compra-main">
      <div class="cats">${cards}</div>
      <aside class="list">
        <div class="list-h"><h2>Lista de la compra</h2><b>${list.length}</b></div>
        <form class="add" data-act="add-shopping"><input name="item" placeholder="+ Otra cosa" autocomplete="off" enterkeyhint="done"><button aria-label="Añadir">${ICON.plus}</button></form>
        <div class="rows">
          ${list.map((t) => `<button class="row" data-act="complete" data-id="${esc(t.id)}">${circ(false)}<span>${esc(t.title)}${secName(t.section_id) ? `<small>${esc(secName(t.section_id))}</small>` : ''}</span></button>`).join('') || '<div class="nada">La lista está vacía</div>'}
          ${done.map((t) => `<button class="row done" data-act="reopen" data-id="${esc(t.id)}">${circ(true)}<span>${esc(t.title)}</span></button>`).join('')}
        </div>
      </aside>
    </div>
  </section>`;
}

// ---------- Menú ----------
export function menu() {
  const dishes = [...M.state.local.menu.dishes].sort((a, b) => (a.day ?? 9) - (b.day ?? 9));
  const all = dishes.flatMap((d) => d.ingredients.map((ing, i) => ({ d, ing, i })));
  const missing = all.filter((x) => !x.ing.atHome);
  return `<section class="page menu">
    ${pageHead('Menú de la semana', 'Escrito a mano', '<button class="btn" data-act="dish-new">' + ICON.plus + 'Plato</button>')}
    <div class="menu-main">
      <div class="dishes">
        ${dishes.map((d) => `<button class="dish" data-act="dish-edit" data-id="${esc(d.id)}">
          <small>${d.day != null ? DIAS_LUNES[d.day].toUpperCase() : 'ESTA SEMANA'}${d.minutes ? ` · ${d.minutes} MIN` : ''}</small>
          <span>${esc(d.name)}</span>
          <em>${d.ingredients.length ? `${d.ingredients.length} ingredientes${d.ingredients.some((i) => !i.atHome) ? ` · faltan ${d.ingredients.filter((i) => !i.atHome).length}` : ''}` : 'Sin ingredientes'}</em>
        </button>`).join('')}
        <button class="dish add" data-act="dish-new">${ICON.plus}<span>Añadir plato</span></button>
      </div>
      <aside class="falta">
        <div class="klabel">FALTA PARA EL MENÚ</div>
        <div class="rows">
          ${all.map(({ d, ing, i }) => `<button class="row ${ing.atHome ? 'done' : ''}" data-act="ing" data-id="${esc(d.id)}" data-i="${i}">${box(ing.atHome)}<span>${esc(ing.name)}</span></button>`).join('') || '<div class="nada">Añade platos con sus ingredientes</div>'}
        </div>
        <p class="hint">Marca lo que ya tienes en casa.</p>
        <button class="btn wide" data-act="menu-send" ${missing.length ? '' : 'disabled'}>Enviar a la compra${missing.length ? ` (${missing.length})` : ''}</button>
        ${dishes.length ? '<button class="btn ghost wide" data-act="menu-clear">Empezar semana nueva</button>' : ''}
      </aside>
    </div>
  </section>`;
}

// ---------- Tareas (y metas al lado) ----------
function dueText(t, now) {
  if (!t.dueDate) return '';
  const late = t.dueDate < startOfDay(now);
  const parts = [`${cap(DIAS[t.dueDate.getDay()])} ${t.dueDate.getDate()}`, inDays(t.dueDate, now)];
  if (t.due?.datetime) parts[0] += ` ${fmtTime(new Date(t.due.datetime))}`;
  if (t.due?.is_recurring && t.due.string) parts.push(t.due.string);
  return `<small class="${late ? 'late' : ''}">${t.due?.is_recurring ? ICON.repeat : ''}${esc(parts.join(' · '))}</small>`;
}

function taskRow(t, now) {
  const tag = t.person !== 'familia' ? `<em class="tag" style="${pv(t.person)}">${PEOPLE[t.person].label}</em>` : '';
  return `<button class="row task ${t._pending ? 'pending' : ''}" data-act="complete" data-id="${esc(t.id)}">${circ(false)}<span>${esc(t.title)}${dueText(t, now)}</span>${tag}</button>`;
}

function goalRow(g) {
  return `<button class="row goal ${g.done ? 'done' : ''}" data-act="goal" data-id="${esc(g.id)}" style="${pv(g.person)}">${box(g.done)}<span>${esc(g.title)}</span><em class="tag">${PEOPLE[g.person].label}</em></button>`;
}

export function tareas() {
  const now = new Date();
  const tasks = M.casa();
  const sofia = tasks.filter((t) => t.person === 'sofia');
  const rest = tasks.filter((t) => t.person !== 'sofia');
  const pend = rest.filter((t) => !t.dueDate);
  const prox = rest.filter((t) => t.dueDate).sort((a, b) => a.dueDate - b.dueDate);
  sofia.sort((a, b) => (a.dueDate || Infinity) - (b.dueDate || Infinity));
  const done = M.doneToday('casa');
  const goals = M.goals(now);
  const block = (title, list, extra = '') => `<div class="tblock"><div class="klabel">${title}</div>${list.map((t) => taskRow(t, now)).join('') || (extra ? '' : '<div class="nada">Nada por aquí</div>')}${extra}</div>`;
  return `<section class="page tareas">
    ${pageHead('Tareas y metas', 'Toca para marcar como hecha.', `<button class="btn" data-act="task-new">${ICON.plus}Tarea</button>`)}
    <div class="tareas-main">
      <div class="tcol">
        ${block('PENDIENTES DE LA CASA', pend, done.map((t) => `<button class="row done" data-act="reopen" data-id="${esc(t.id)}">${circ(true)}<span>${esc(t.title)}</span></button>`).join(''))}
        ${block('PRÓXIMOS', prox)}
        ${block('SOFÍA', sofia)}
      </div>
      <aside class="gcol">
        <div class="gcol-h"><h2>Metas</h2><button class="btn small" data-act="goal-new">${ICON.plus}Meta</button></div>
        <div class="klabel">ESTA SEMANA</div>
        ${goals.filter((g) => g.period === 'semana').map(goalRow).join('') || '<div class="nada">Sin metas semanales</div>'}
        <div class="klabel">ESTE MES</div>
        ${goals.filter((g) => g.period === 'mes').map(goalRow).join('') || '<div class="nada">Sin metas del mes</div>'}
      </aside>
    </div>
  </section>`;
}

// ---------- Metas ----------
export function metas(ui) {
  const now = new Date();
  const period = ui.metasTab || 'semana';
  const goals = M.goals(now).filter((g) => g.period === period);
  const ws = startOfWeek(now);
  const people = [...PERSON_IDS, ...(goals.some((g) => g.person === 'familia') ? ['familia'] : [])];
  const cards = people.map((p) => {
    const mine = goals.filter((g) => g.person === p);
    const log = M.goalLogFor(p, ws, addDays(ws, 7));
    const days = LETRAS.map((l, i) => { const d = ymd(addDays(ws, i)); return `<span class="wd ${log.some((x) => x.date === d) ? 'on' : ''} ${sameDay(addDays(ws, i), now) ? 'today' : ''}"><small>${l}</small><i></i></span>`; }).join('');
    return `<div class="mcard" style="${pv(p)}">
      <div class="phd">${ini(p)}<span>${PEOPLE[p].label.toUpperCase()}</span></div>
      ${mine.map((g) => `<button class="mgoal ${g.done ? 'done' : ''}" data-act="goal" data-id="${esc(g.id)}">${box(g.done)}<span>${esc(g.title)}</span></button>`).join('') || `<div class="nada">Sin metas ${period === 'mes' ? 'este mes' : 'esta semana'}</div>`}
      <div class="mfoot"><div class="wds">${days}</div><b>${mine.filter((g) => g.done).length}<small>/${mine.length}</small></b></div>
    </div>`;
  }).join('');

  // Calendario del mes con un punto por persona cada día que cumplió una meta.
  const ms = addMonths(startOfMonth(now), ui.monthOffset || 0);
  const me = addMonths(ms, 1);
  const gs = startOfWeek(ms);
  const cells = [];
  for (let d = gs; d < me || weekdayIndex(d) !== 0; d = addDays(d, 1)) {
    const key = ymd(d);
    const dots = PERSON_IDS.map((p) => `<i class="${M.state.local.goalLog.some((l) => l.person === p && l.date === key) ? 'on' : ''}" style="${pv(p)}"></i>`).join('');
    cells.push(`<div class="cell ${d.getMonth() !== ms.getMonth() ? 'out' : ''} ${sameDay(d, now) ? 'today' : ''}"><span>${d.getDate()}</span><div class="dots">${dots}</div></div>`);
  }

  // Clasificación de este periodo y campeones de la semana pasada.
  const all = M.goals(now).filter((g) => g.period === period);
  const board = PERSON_IDS.map((p) => { const mine = all.filter((g) => g.person === p); return { p, done: mine.filter((g) => g.done).length, total: mine.length }; });
  const top = Math.max(...board.map((b) => b.done));
  const lw = addDays(ws, -7);
  const lastCounts = PERSON_IDS.map((p) => ({ p, n: M.goalLogFor(p, lw, ws).length }));
  const lastTop = Math.max(...lastCounts.map((x) => x.n));
  const champs = lastTop > 0 ? lastCounts.filter((x) => x.n === lastTop) : [];

  const tabs = `<div class="seg"><button class="${period === 'semana' ? 'on' : ''}" data-act="metas-tab" data-tab="semana">Semana</button><button class="${period === 'mes' ? 'on' : ''}" data-act="metas-tab" data-tab="mes">Mes</button></div>`;
  return `<section class="page metas">
    ${pageHead('Metas', 'Toca la meta cuando la cumplas.', tabs + `<button class="btn" data-act="goal-new">${ICON.plus}Meta</button>`)}
    <div class="mcards">${cards}</div>
    <div class="metas-main">
      <div class="month">
        <div class="month-h"><button data-act="month" data-d="-1" aria-label="Mes anterior">${ICON.left}</button><h2>${cap(MESES[ms.getMonth()])} ${ms.getFullYear()}</h2><button data-act="month" data-d="1" aria-label="Mes siguiente">${ICON.right}</button></div>
        <div class="mgrid">${LETRAS.map((l) => `<div class="dow">${l}</div>`).join('')}${cells.join('')}</div>
      </div>
      <aside class="board">
        <div class="klabel">${period === 'mes' ? 'ESTE MES' : 'ESTA SEMANA'}</div>
        ${board.map((b) => `<div class="brow">${ini(b.p)}<span>${PEOPLE[b.p].label}${b.total && b.done === b.total && b.done === top ? ` <i class="trophy">${ICON.trophy}</i>` : ''}</span><b>${b.done}<small> de ${b.total}</small></b></div>`).join('')}
        <div class="klabel">CAMPEONES DE LA SEMANA PASADA</div>
        ${champs.map((c) => `<div class="brow">${ini(c.p)}<span>${PEOPLE[c.p].label} <i class="trophy">${ICON.trophy}</i></span><b>${c.n}</b></div>`).join('') || '<div class="nada">Nadie cumplió metas la semana pasada</div>'}
      </aside>
    </div>
  </section>`;
}

// ---------- Ajustes ----------
export function ajustes(ui) {
  const c = M.state.cfg;
  const t = ui.test || {};
  return `<section class="page ajustes">
    ${pageHead('Ajustes', 'Se guardan solo en este iPad.')}
    <form class="cfg" data-act="save-cfg" autocomplete="off">
      <label><span>Clave de Todoist (token)</span>
        <input name="token" type="password" value="${esc(c.token === 'demo' ? '' : c.token)}" placeholder="Pega aquí el token de Todoist" autocapitalize="off" spellcheck="false">
        <small>En todoist.com: tu foto, Configuración, Integraciones, Desarrollador, Copiar token de API.</small></label>
      <div class="test"><button type="button" class="btn ghost" data-act="test-td">Probar Todoist</button><span>${t.td || ''}</span></div>
      <label><span>Enlace del calendario familiar</span>
        <input name="calUrl" type="url" value="${esc(c.calUrl === 'demo' ? '' : c.calUrl)}" placeholder="webcal://p…-caldav.icloud.com/published/…" autocapitalize="off" spellcheck="false">
        <small>App Calendario del iPhone, (i) junto al calendario familiar, Calendario público, Compartir enlace.</small></label>
      <label><span>Dirección del Worker (reenviador del calendario)</span>
        <input name="workerUrl" type="url" value="${esc(c.workerUrl)}" placeholder="https://calendario-panel.TU-NOMBRE.workers.dev" autocapitalize="off" spellcheck="false">
        <small>Safari no deja leer el calendario de iCloud directamente; el Worker solo se lo pasa al panel.</small></label>
      <div class="test"><button type="button" class="btn ghost" data-act="test-cal">Probar calendario</button><span>${t.cal || ''}</span></div>
      <label class="inline"><span>Minutos para salir antes de un evento</span><input name="leaveMin" type="number" min="0" max="120" value="${esc(c.leaveMin ?? 15)}"></label>
      <div class="actions"><button class="btn">Guardar</button>${M.DEMO ? '<a class="btn ghost" href="./">Salir del modo demo</a>' : '<a class="btn ghost" href="?demo#hoy">Ver demo</a>'}</div>
    </form>
    <div class="cfg">
      <h2>Botones de la compra</h2>
      <p class="hint">Una línea por categoría: <b>Categoría: producto, producto…</b>. La categoría debe llamarse igual que la sección en Todoist.</p>
      <textarea name="products" rows="10" data-products>${esc(M.products().map((p) => `${p.cat}: ${p.items.join(', ')}`).join('\n'))}</textarea>
      <div class="actions"><button class="btn" data-act="save-products">Guardar botones</button><button class="btn ghost" data-act="reset-products">Volver a los de serie</button></div>
    </div>
    <div class="cfg danger"><button class="btn ghost" data-act="reset">Borrar los datos de este iPad</button><small>La copia de metas y menú queda en Todoist (proyecto Panel).</small></div>
  </section>`;
}

// ---------- Ventanas ----------
const whoPicker = (sel = 'familia') => `<div class="who">${[...PERSON_IDS, 'familia'].map((p) => `<label style="${pv(p)}"><input type="radio" name="who" value="${p}" ${p === sel ? 'checked' : ''}><span>${PEOPLE[p].label}</span></label>`).join('')}</div>`;

export function taskModal() {
  const whens = [['', 'Sin fecha'], ['hoy', 'Hoy'], ['mañana', 'Mañana'], ['el sábado', 'Este finde'], ['el lunes', 'El lunes'], ['cada mes', 'Cada mes']];
  return `<form class="modal" data-act="task-save">
    <h2>Nueva tarea</h2>
    <input name="content" placeholder="¿Qué hay que hacer?" required autocomplete="off">
    <div class="klabel">QUIÉN</div>${whoPicker()}
    <div class="klabel">CUÁNDO</div>
    <div class="when">${whens.map(([v, l], i) => `<label><input type="radio" name="when" value="${v}" ${i === 0 ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
    <input name="due" placeholder="U otra fecha: «viernes 18:00», «cada lunes», «15 dic»" autocomplete="off">
    <div class="actions"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn">Añadir a Casa</button></div>
  </form>`;
}

export function goalModal() {
  return `<form class="modal" data-act="goal-save">
    <h2>Nueva meta</h2>
    <input name="content" placeholder="Ej.: Caminar 8.000 pasos" required autocomplete="off">
    <div class="klabel">QUIÉN</div>${whoPicker('papa')}
    <div class="klabel">CADA CUÁNTO</div>
    <div class="when"><label><input type="radio" name="period" value="semana" checked><span>Cada semana</span></label><label><input type="radio" name="period" value="mes"><span>Cada mes</span></label></div>
    <div class="actions"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn">Añadir meta</button></div>
  </form>`;
}

export function dishModal(dish) {
  const d = dish || { name: '', day: null, minutes: '', ingredients: [] };
  const recent = !dish ? (M.state.local.menu.recent || []).slice(0, 10) : [];
  return `<form class="modal" data-act="dish-save" data-id="${esc(dish?.id || '')}">
    <h2>${dish ? 'Editar plato' : 'Nuevo plato'}</h2>
    ${recent.length ? `<div class="klabel">REPETIR UNO RECIENTE</div><div class="when">${recent.map((r, i) => `<button type="button" class="chipbtn" data-act="dish-recent" data-i="${i}">${esc(r.name)}</button>`).join('')}</div>` : ''}
    <input name="name" placeholder="Nombre del plato" value="${esc(d.name)}" required autocomplete="off">
    <div class="klabel">DÍA</div>
    <div class="when">${['', ...LETRAS].map((l, i) => `<label><input type="radio" name="day" value="${i === 0 ? '' : i - 1}" ${(d.day == null ? i === 0 : d.day === i - 1) ? 'checked' : ''}><span>${i === 0 ? 'Sin día' : l}</span></label>`).join('')}</div>
    <label class="inline"><span>Minutos</span><input name="minutes" type="number" min="0" max="600" value="${esc(d.minutes)}"></label>
    <div class="klabel">INGREDIENTES (UNO POR LÍNEA)</div>
    <textarea name="ingredients" rows="6" placeholder="1 kg de calabaza&#10;1 puerro">${esc(d.ingredients.map((i) => i.name).join('\n'))}</textarea>
    <div class="actions">${dish ? '<button type="button" class="btn ghost danger" data-act="dish-delete">Quitar</button>' : ''}<button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn">Guardar</button></div>
  </form>`;
}
