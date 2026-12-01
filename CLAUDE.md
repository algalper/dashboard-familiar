# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Panel familiar

Web app for the family iPad (Alfonso = Papá, Alba = Mamá, baby Sofía, born 1 Jun 2026).
Approved PRD: https://claude.ai/artifact/2rs4hDuzPc1kHpG3RiJhxi — read it before building screens. Where it still describes the Shortcut/Cloudflare sync, this file wins (plan changed on 29 Nov 2026).

No build step: plain HTML, CSS and ES modules in `docs/`, no dependencies.

- Preview locally: `cd docs && python3 -m http.server 8765`, then open `http://localhost:8765/?demo#hoy` (demo mode uses in-memory sample data, no Todoist or calendar needed, and stores under the `panel-demo.` localStorage prefix).
- No test suite or linter. Check changes by driving the demo with Playwright at iPad landscape size (1180×820, `timezoneId: 'Europe/Madrid'`).
- When adding or renaming a file in `docs/`, add it to `FILES` in `docs/sw.js` and bump `CACHE`.

## Fixed decisions (from the PRD)

- **UI language: Spanish**, everywhere (labels, dates, errors). Alfonso writes to Claude in English.
- **Zero cost**, no login, minimalist, one shared view. Landscape iPad, large type, big tap targets.
- **Typography: Apple's SF Pro everywhere** (set by Alfonso on 1 Dec 2026): titles, subtitles and body all use the system stack (`--display` for headings, `--sans` for text in `docs/css/app.css`), with Inter as fallback outside Apple devices. No serif or italic subtitles, no web fonts loaded.
- **Weeks start on Monday** (L M X J V S D). Weekly goals reset Monday 00:00.
- **People and colours** (one colour per person, used everywhere):
  | Person | Label | Colour | Prefix |
  |---|---|---|---|
  | Alfonso | Papá | dark blue `#1F3A68` | `P` |
  | Alba | Mamá | cream yellow `#F3E3A3` | `M` |
  | Sofía | Sofía | cream pink `#F4D3D6` | `S` |
  | everyone | Familia | warm grey `#8A8580` | none |
  Pale colours are tinted backgrounds with dark text.
- **Owner = title prefix**: `P:`, `M:`, `S:` or the letter plus a space (`M devolver chaqueta`). No prefix = Familia. The dashboard hides the prefix and shows the colour. Tasks created from the dashboard get the prefix automatically. Calendar event titles are read with the same rule; an event with no prefix is then assigned by keyword in its title (`EVENT_KEYWORDS` in `docs/js/util.js`): "fito"/"papá" → Papá, "mamá"/"Alba" → Mamá, "sofía"/"niña" → Sofía. Whole words only, ignoring case and accents ("papas" and "albaricoque" don't match); if several people are named, the first one in the title wins; none = Familia. Keywords apply to events only, not to Todoist tasks.
- **Hoy habits** (only when the Todoist project "Hábitos" exists): under the Metas rings in the top-right corner, a second row "HÁBITOS · HOY" with one ring per person (done today / due today), plus a grey Familia ring when there are family habits; both rows use smaller rings so the header keeps its height. Each person's habits for today are listed at the bottom of their column (see below); pending family habits show as one dashed pill at the top of the right column (tap = done, "+N" opens Hábitos).
- **Hoy person columns** (Papá, Mamá, Sofía; redesigned 1 Dec 2026 at Alfonso's request), top to bottom, in three separate tinted boxes close together (tasks = P1 + Próximas, Metas, Hábitos), aligned across the three columns with a shared CSS subgrid so Metas and Hábitos start at the same height, each block showing the first 3 with "+N más" to unfold the rest: "P1 PRIORIDAD" (that person's Casa tasks with Todoist priority 1, which the API sends as `priority: 4`, dated or not, compact cards in that person's colour, a bit stronger than their normal cards (no red), tap = done); "PRÓXIMAS" (the other dated Casa tasks, earliest first, overdue and today included); "METAS" (all that person's goals, weekly and monthly, pending first, tagged Semana/Mes, tap = done); "HÁBITOS · HOY" (habits due or done today, pending first, dashed rows, tap = done, done ones struck through). Tasks without a due date and without P1 only show on Tareas. Everything should ideally fit one iPad screen; with many items the page scrolls, which Alfonso accepted.
- **Hoy event row** (below the weather, inside a dark-blue `#1F3A68` rounded panel that separates the top from the task columns): the next 5 calendar events as small cards, day and time on top, owner-colour stripe, title up to 2 lines; today's events tinted. Only the first timed event (within 24 h) gets the "Salir…" leave-by tag.
- **No "¿Sabías que…?" or "Hábito del día" cards on Hoy** (removed 1 Dec 2026 to make room for goals and habits in each column).
- **Hoy right column**: "Eventos Sofía" (upcoming `S:` events, max 5 with "+N más"; empty: "Sin eventos de Sofía próximos"), then the Compra counter. No menu line on Hoy.
- **Hábitos page**: one card per person (plus Familia if any), each habit a big tappable row with a week strip L–D. Weekly progress only, no streaks. Three kinds, read from Todoist with no new schema: "N veces por semana" in the title → counted 1/3, 2/3, 3/3 (at most once a day, phrase hidden from the title); due string "cada día" → N/7 with missed past days in soft red; any other repetition (cada 3 días, cada sábado…) → "Hecho hoy", "Toca hoy", "Atrasado" or the next date. Already done today = tap only says so (no undo). A tap gives a small confetti burst (bigger, plus a toast, when the week target or that person's last habit of the day is reached; none with reduced motion; no sound). Bottom: a "Para mantener hábitos" tip card (`HABIT_TIPS` in `docs/js/data.js`, 25 tips in Empezar, Constancia, Entorno, Motivación; one per day counted from 1 Jan 1970, green tint, icon per category; a small refresh button (44 px) shows another random tip, never repeating until the list is used up; the choice lives only in memory (`ui.cards`)) and a short "Cómo se cuenta" note. Habits are created in Todoist, not on the dashboard.
- **Tareas page** (redesigned 1 Dec 2026 at Alfonso's request; title "Tareas", no goals here, goals live on Hoy and Metas): one column per person like Hábitos (Papá, Mamá, Sofía, plus Familia only when there are family tasks), each with that person's open Casa tasks as simple cards (owner-colour stripe, circle, title, date; dated first, earliest first, overdue in red, then undated). Tap = done in Todoist; tasks done today stay struck through at the bottom of the column and a tap reopens them. "+ Tarea" opens a form: name, project (Casa or Compra, only those found in Todoist), who (Papá, Mamá, Sofía or Familia, required) and date (Sin fecha, Hoy, Mañana or another day from the date picker, sent to Todoist as `due_date`).
- **V1 screens** (left sidebar in this order, set by Alfonso on 29 Nov 2026; Actualizar and Ajustes stay at the bottom): Hoy (home, with weather and air quality for Rincón de la Victoria via Open-Meteo), Semana, Metas, Hábitos (added 29 Nov 2026), Tareas, Compra, Menú (typed by hand, no Thermomix/Cookidoo). Look and feel as in the reel screenshots IMG_7175–IMG_7191. Out: sleep/baby logs, Sunday shopping message, washer alert.

## Data sources

```
Todoist REST API (read + write)  ─┐
                                   ├─>  dashboard on GitHub Pages (static)
iCloud calendar public link (ICS) ─┘    (read only)
```

- **Todoist** (free plan, personal API token, API v1 called straight from Safari) holds five projects (the free plan's limit, so no more can be added):
  - **"Compra"**: the shopping list, shown on the Compra page.
  - **"Casa"**: home tasks, shown on the Tareas page.
  - **"Metas"**: weekly and monthly goals (sections "Semana" and "Mes"), each a repeating task, shown beside the tasks and on the Metas page.
  - **"Hábitos"**: habits, each a repeating task (owner by label `papa` / `mama` / `sofia`, none = Familia). Completions come from taps (kept in the iPad's localStorage) and from Todoist's completed tasks for this week; a daily habit whose date already moved to tomorrow counts as done today. Only this week and the last are kept; habits are not copied to "Panel".
  - **"Panel"** (private): one task "Copia del panel (no borrar)" whose description holds a JSON backup of goal history, menu and product buttons.
- Owner of a task: Todoist label `papa` / `mama` / `sofia`, or the title prefix. Tasks created on the dashboard get both.
- A goal counts as done for the period if the goal log has a completion in it (logged on tap, or read from Todoist's completed tasks), or if Todoist already moved its due date past the period. Goals created on the dashboard use `cada semana` / `cada mes`.
- The dashboard reads tasks and can create and complete them.
- The API token is a secret: never commit it to the repo.
- **Calendar**: the shared iCloud family calendar, read only through its public share link (ICS feed). The dashboard does not create or edit events; they are added in the Calendar app.
- iCloud sends no CORS headers, so Safari reads the feed through `worker/worker.js`, a Cloudflare Worker (free plan, approved by Alfonso on 29 Nov 2026) that only forwards `https://*.icloud.com/published/…` files and stores nothing. The iPad keeps the calendar link; the Worker holds no secrets.
- Calendar reads time out (12 s in the app, 8 s in the Worker for iCloud) and every failure shows a short Spanish reason in the blue box and in "Probar calendario" (Worker down vs iCloud not answering, 404, empty calendar, not a calendar). Settings values are stripped of spaces and invisible characters.
- The token, calendar link and Worker address are typed once on the Ajustes screen and kept only in the iPad's localStorage. Never commit them.
- Weather and air quality: Open-Meteo, no key, attribution shown on Hoy.

## Repo layout

- `docs/` — static site served by GitHub Pages (main branch, `/docs`).
  - `js/main.js` start-up, taps and refresh timers; `js/model.js` state, Todoist sync, offline outbox, goals, habits, Panel backup; `js/views.js` the screens; `js/api.js` Todoist, calendar and Open-Meteo calls; `js/ics.js` ICS parser with repeating events; `js/util.js` dates in Spanish, people and colours; `js/data.js` product buttons, habit-keeping tips, weather texts; `js/demo.js` demo data.
  - `sw.js` caches the app for instant, offline start.
- `worker/worker.js` — the calendar forwarder, pasted into the Cloudflare dashboard editor.

## Working with Alfonso

- One step at a time; ask before assuming anything ambiguous.
- Setup steps for him must be plain, numbered and non-technical (no command line).
