// Arranque: pinta la pantalla, atiende los toques y refresca los datos solo.
import * as M from './model.js';
import * as V from './views.js';
import { esc, fmtTime, fmtShortDate, shortDay, norm, uid, ymd, addDays, PEOPLE } from './util.js';

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal');
const toastEl = document.getElementById('toast');

const ui = { page: 'hoy', weekOffset: 0, monthOffset: 0, metasTab: 'semana', expanded: {}, test: {}, cards: {} };
const PAGE_IDS = new Set([...V.PAGES.map(([id]) => id), 'ajustes']);

function pageFromHash() {
  const h = location.hash.replace('#', '');
  return PAGE_IDS.has(h) ? h : (M.hasConfig() ? 'hoy' : 'ajustes');
}

function render() {
  ui.page = pageFromHash();
  const scroller = app.querySelector('.content');
  const scroll = scroller ? scroller.scrollTop : 0;
  const view = V[ui.page] || V.hoy;
  app.innerHTML = `${V.sidebar(ui.page)}<main class="content">${V.banner()}${view(ui)}</main>`;
  const next = app.querySelector('.content');
  if (next && renderedPage === ui.page) next.scrollTop = scroll;
  renderedPage = ui.page;
}
let renderedPage = null;

// Evita repintar mientras se escribe en un campo de la propia página.
let pendingRender = false;
function requestRender() {
  const a = document.activeElement;
  if (a && app.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) { pendingRender = true; return; }
  pendingRender = false;
  render();
}
document.addEventListener('focusout', () => setTimeout(() => { if (pendingRender) requestRender(); }, 50));
M.onChange(requestRender);

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => toastEl.classList.remove('on'), 2600);
}

function openModal(html) {
  modalRoot.innerHTML = `<div class="scrim" data-act="close"></div>${html}`;
  modalRoot.classList.add('on');
  setTimeout(() => modalRoot.querySelector('input[required]')?.focus(), 50);
}
function closeModal() { modalRoot.classList.remove('on'); modalRoot.innerHTML = ''; }

function safely(fn) {
  try { fn(); } catch (e) { toast(e.message || 'Algo ha fallado'); }
}

const findGoal = (id) => M.goals().find((g) => g.id === id);
const findTask = (id) => M.liveTasks().find((t) => t.id === id);
const findHabit = (id) => M.habits().find((h) => h.id === id);

// Celebración discreta: unos puntos de color que saltan desde lo que se ha tocado. Sin sonido.
const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function confetti(el, color, big = false) {
  if (calm || !el) return;
  const r = el.getBoundingClientRect();
  const box = document.createElement('div');
  box.className = 'confetti';
  box.style.left = `${r.left + Math.min(40, r.width / 2)}px`;
  box.style.top = `${r.top + r.height / 2}px`;
  const colors = [color, '#2F8A4C', '#D99A1E', '#F4D3D6', '#1F3A68'];
  const n = big ? 28 : 14;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const d = (big ? 70 : 40) + Math.random() * (big ? 90 : 40);
    const p = document.createElement('i');
    p.style.cssText = `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 30}px;background:${colors[i % colors.length]};animation-delay:${Math.random() * 60}ms`;
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1100);
}

// ---------- Toques ----------
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.tagName === 'FORM') return;
  const act = el.dataset.act, id = el.dataset.id;
  switch (act) {
    case 'nav': ev.preventDefault(); if (location.hash !== `#${el.dataset.page}`) location.hash = el.dataset.page; else render(); app.querySelector('.content')?.scrollTo(0, 0); break;
    case 'refresh': M.refreshAll(); break;
    case 'complete': {
      const t = findTask(id);
      if (!t) break;
      if (String(id).startsWith('tmp-')) { toast('Un momento, se está guardando…'); break; }
      el.classList.add('ticking');
      setTimeout(() => safely(() => { M.completeTask(t); toast('Hecho ✓'); }), 180);
      break;
    }
    case 'reopen': if (!String(id).startsWith('tmp-')) M.reopenTask(id); break;
    case 'goal': {
      const g = findGoal(id);
      if (!g) break;
      if (g.done) { toast(g.period === 'mes' ? 'Ya cumplida este mes' : 'Ya cumplida esta semana'); break; }
      if (String(id).startsWith('tmp-')) { toast('Un momento, se está guardando…'); break; }
      safely(() => { M.completeTask(g); toast('¡Meta cumplida! 🎉'); });
      break;
    }
    case 'habit': {
      const h = findHabit(id);
      if (!h) break;
      if (h.doneToday) { toast('Ya hecho hoy ✓'); break; }
      if (String(id).startsWith('tmp-')) { toast('Un momento, se está guardando…'); break; }
      const color = PEOPLE[h.person].line;
      el.classList.add('ticking');
      // ¿Con este toque se llega al objetivo de la semana, o se acaban los hábitos de hoy de esa persona?
      const week = h.kind === 'times' ? h.count + 1 === h.target : h.kind === 'daily' && h.count + 1 === 7;
      const dayDone = M.habits().filter((x) => x.person === h.person && x.pending).length === 1;
      confetti(el, color, week || dayDone);
      setTimeout(() => safely(() => {
        M.completeTask(h);
        toast(week ? '¡Objetivo de la semana cumplido! 🎉' : dayDone ? `¡${PEOPLE[h.person].label}: hábitos de hoy hechos! 🎉` : '¡Hábito hecho! ✓');
      }), 220);
      break;
    }
    case 'next-card': V.nextCard(ui, el.dataset.kind); render(); break;
    case 'expand': ui.expanded[el.dataset.person] = !ui.expanded[el.dataset.person]; render(); break;
    case 'week': ui.weekOffset = el.dataset.d === '0' ? 0 : ui.weekOffset + Number(el.dataset.d); render(); break;
    case 'month': ui.monthOffset += Number(el.dataset.d); render(); break;
    case 'metas-tab': ui.metasTab = el.dataset.tab; render(); break;
    case 'product': {
      const name = el.dataset.name, cat = el.dataset.cat;
      const on = M.isOnList(name);
      safely(() => {
        if (on) { if (!String(on.id).startsWith('tmp-')) M.completeTask(on); toast(`${name}: quitado de la lista`); }
        else { M.addShopping(name, cat); toast(`${name}: añadido a la lista`); }
      });
      break;
    }
    case 'task-new': openModal(V.taskModal()); break;
    case 'goal-new': openModal(V.goalModal()); break;
    case 'dish-new': openModal(V.dishModal(null)); break;
    case 'dish-edit': openModal(V.dishModal(M.state.local.menu.dishes.find((d) => d.id === id))); break;
    case 'dish-recent': {
      const r = M.state.local.menu.recent[Number(el.dataset.i)];
      const f = el.closest('form');
      f.name.value = r.name;
      if (r.minutes) f.minutes.value = r.minutes;
      f.ingredients.value = r.ingredients.map((i) => i.name).join('\n');
      break;
    }
    case 'dish-delete': {
      const fid = el.closest('form').dataset.id;
      M.setMenu((m) => { const d = m.dishes.find((x) => x.id === fid); if (d) remember(m, d); m.dishes = m.dishes.filter((x) => x.id !== fid); });
      closeModal();
      break;
    }
    case 'ing': M.setMenu((m) => { const d = m.dishes.find((x) => x.id === id); if (d) d.ingredients[Number(el.dataset.i)].atHome = !d.ingredients[Number(el.dataset.i)].atHome; }); break;
    case 'menu-send': {
      let n = 0;
      safely(() => {
        for (const ing of M.menuMissing()) if (M.addShopping(ing.name)) n++;
        toast(n ? `${n} ${n === 1 ? 'ingrediente añadido' : 'ingredientes añadidos'} a la compra` : 'Ya estaba todo en la lista');
      });
      break;
    }
    case 'menu-clear':
      if (confirm('¿Empezar una semana nueva? Los platos pasan a «recientes» para repetirlos cuando quieras.')) {
        M.setMenu((m) => { for (const d of m.dishes) remember(m, d); m.dishes = []; });
      }
      break;
    case 'test-td': testTd(); break;
    case 'test-cal': testCal(); break;
    case 'save-products': {
      const text = app.querySelector('[data-products]').value;
      const tones = ['green', 'lime', 'orange', 'blue', 'amber', 'purple', 'slate', 'red', 'teal', 'pink'];
      const prev = M.products();
      const list = text.split('\n').map((l) => l.trim()).filter(Boolean).map((l, i) => {
        const j = l.indexOf(':');
        const cat = (j > 0 ? l.slice(0, j) : 'Otros').trim();
        const items = (j > 0 ? l.slice(j + 1) : l).split(',').map((s) => s.trim()).filter(Boolean);
        return { cat, tone: prev.find((p) => norm(p.cat) === norm(cat))?.tone || tones[i % tones.length], items };
      });
      M.setProducts(list);
      toast('Botones guardados');
      break;
    }
    case 'reset-products': M.setProducts(null); toast('Botones de serie'); break;
    case 'reset': if (confirm('¿Borrar los datos guardados en este iPad (claves, caché, menú)?')) M.resetDevice(); break;
    case 'close': closeModal(); break;
  }
});

function remember(menu, dish) {
  menu.recent = [dish, ...(menu.recent || []).filter((r) => norm(r.name) !== norm(dish.name))].slice(0, 12)
    .map((r) => ({ name: r.name, minutes: r.minutes, ingredients: r.ingredients.map((i) => ({ name: i.name, atHome: false })) }));
}

// En «Nueva tarea», elegir un día en el calendario quita «Sin fecha / Hoy / Mañana», y al revés.
document.addEventListener('change', (ev) => {
  const f = ev.target.closest('form[data-act="task-save"]');
  if (!f) return;
  if (ev.target.name === 'date' && ev.target.value) f.querySelectorAll('input[name=when]').forEach((r) => { r.checked = false; });
  if (ev.target.name === 'when') f.date.value = '';
  f.date.classList.toggle('on', !!f.date.value);
});

// ---------- Formularios ----------
document.addEventListener('submit', (ev) => {
  const f = ev.target.closest('form[data-act]');
  if (!f) return;
  ev.preventDefault();
  const data = Object.fromEntries(new FormData(f));
  switch (f.dataset.act) {
    case 'add-shopping': {
      const v = (data.item || '').trim();
      if (!v) return;
      safely(() => { if (M.addShopping(v)) toast(`${v}: añadido a la lista`); else toast('Ya está en la lista'); });
      f.reset();
      f.item.blur();
      break;
    }
    case 'task-save':
      safely(() => {
        const projectKey = data.project || 'casa';
        const dueDate = data.date || (data.when === 'hoy' ? ymd(new Date()) : data.when === 'manana' ? ymd(addDays(new Date(), 1)) : '');
        M.addTask({ projectKey, content: data.content, person: data.who, dueDate });
        closeModal(); toast(`Tarea añadida a ${projectKey === 'compra' ? 'Compra' : 'Casa'}`);
      });
      break;
    case 'goal-save':
      safely(() => { M.addGoal({ content: data.content, person: data.who, period: data.period }); closeModal(); toast('Meta añadida'); });
      break;
    case 'dish-save': {
      const ingredients = (data.ingredients || '').split('\n').map((s) => s.trim()).filter(Boolean);
      M.setMenu((m) => {
        let d = m.dishes.find((x) => x.id === f.dataset.id);
        if (!d) { d = { id: uid(), ingredients: [] }; m.dishes.push(d); }
        const had = new Map(d.ingredients.map((i) => [norm(i.name), i.atHome]));
        d.name = data.name.trim();
        d.day = data.day === '' ? null : Number(data.day);
        d.minutes = data.minutes ? Number(data.minutes) : null;
        d.ingredients = ingredients.map((name) => ({ name, atHome: had.get(norm(name)) || false }));
      });
      closeModal();
      break;
    }
    case 'save-cfg':
      M.saveCfg({ token: data.token.trim(), calUrl: data.calUrl.trim(), workerUrl: data.workerUrl.trim(), leaveMin: Number(data.leaveMin) || 15 });
      toast('Guardado');
      document.activeElement?.blur();
      M.state.cache.projectsAt = 0;
      M.refreshAll();
      if (M.hasConfig()) location.hash = 'hoy';
      break;
  }
});

async function testTd() {
  const token = app.querySelector('input[name=token]').value.trim();
  if (!token && !M.DEMO) { ui.test.td = '<b class="bad">Pega primero el token.</b>'; return render(); }
  ui.test.td = 'Probando…'; render();
  try {
    const res = await M.testTodoist(token);
    ui.test.td = res.map((r) => `<b class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'} ${r.name}</b>`).join(' ')
      + (res.every((r) => r.ok) ? '' : ' <small>Crea los proyectos que faltan con ese nombre exacto.</small>');
  } catch (e) { ui.test.td = `<b class="bad">${esc(e.message)}</b>`; }
  render();
}

async function testCal() {
  const cal = app.querySelector('input[name=calUrl]').value.trim();
  const worker = app.querySelector('input[name=workerUrl]').value.trim();
  if (!cal && !M.DEMO) { ui.test.cal = '<b class="bad">Pega primero el enlace del calendario.</b>'; return render(); }
  ui.test.cal = 'Probando…'; render();
  try {
    const r = await M.testCalendar(cal, worker);
    const via = worker ? 'con el Worker' : 'directo, sin Worker';
    if (!r.total) ui.test.cal = `<b class="bad">⚠ Conecta (${via}), pero el calendario está vacío: 0 eventos. Comprueba que el enlace sea el del calendario familiar.</b>`;
    else if (!r.soon) ui.test.cal = `<b class="bad">⚠ Conecta (${via}): ${r.total} eventos en el calendario, pero ninguno en las próximas 2 semanas${r.last ? ` (el último es del ${fmtShortDate(r.last)})` : ''}.</b>`;
    else ui.test.cal = `<b class="ok">✓ Funciona (${via}): ${r.total} eventos en el calendario, ${r.soon} en las próximas 2 semanas${r.next ? `. Próximo: ${shortDay(r.next)}` : ''}.</b>`;
  } catch (e) { ui.test.cal = `<b class="bad">✗ ${esc(e.message)}</b>`; }
  render();
}

// ---------- Ritmo de actualización ----------
window.addEventListener('hashchange', render);
render();
M.refreshAll();

setInterval(() => {
  const c = app.querySelector('[data-clock]');
  if (c) c.textContent = fmtTime(new Date());
}, 5000);
setInterval(requestRender, 60e3); // cuentas atrás, "hace X min"
setInterval(() => { if (!document.hidden) M.refreshTodoist(); }, 2 * 60e3);
setInterval(() => { if (!document.hidden) M.refreshCalendar(); }, 15 * 60e3);
setInterval(() => { if (!document.hidden) M.refreshWeather(); }, 30 * 60e3);
setInterval(() => { if (!document.hidden) M.processOutbox(); }, 30e3);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const c = M.state.cache;
  if (Date.now() - c.tdAt > 60e3) M.refreshTodoist();
  if (Date.now() - c.calAt > 10 * 60e3) M.refreshCalendar();
  if (Date.now() - c.weatherAt > 30 * 60e3) M.refreshWeather();
  render();
});
window.addEventListener('online', () => M.processOutbox());

// A medianoche, el día cambia: repintar todo.
let today = new Date().getDate();
setInterval(() => { if (new Date().getDate() !== today) { today = new Date().getDate(); render(); } }, 60e3);

if ('serviceWorker' in navigator && !M.DEMO && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
