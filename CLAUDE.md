# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Panel familiar

Web app for the family iPad (Alfonso = Papá, Alba = Mamá, baby Sofía, born 1 Jun 2026).
Approved PRD: https://claude.ai/artifact/2rs4hDuzPc1kHpG3RiJhxi — read it before building screens. Where it still describes the Shortcut/Cloudflare sync, this file wins (plan changed on 29 Nov 2026).

No build, lint or test commands exist yet. Add them here when the first app code lands.

## Fixed decisions (from the PRD)

- **UI language: Spanish**, everywhere (labels, dates, errors). Alfonso writes to Claude in English.
- **Zero cost**, no login, minimalist, one shared view. Landscape iPad, large type, big tap targets.
- **Weeks start on Monday** (L M X J V S D). Weekly goals reset Monday 00:00.
- **People and colours** (one colour per person, used everywhere):
  | Person | Label | Colour | Prefix |
  |---|---|---|---|
  | Alfonso | Papá | dark blue `#1F3A68` | `P` |
  | Alba | Mamá | cream yellow `#F3E3A3` | `M` |
  | Sofía | Sofía | cream pink `#F4D3D6` | `S` |
  | everyone | Familia | warm grey `#8A8580` | none |
  Pale colours are tinted backgrounds with dark text.
- **Owner = title prefix**: `P:`, `M:`, `S:` or the letter plus a space (`M devolver chaqueta`). No prefix = Familia. The dashboard hides the prefix and shows the colour. Tasks created from the dashboard get the prefix automatically. Calendar event titles are read with the same rule.
- **V1 screens** (left sidebar, as in the reel screenshots IMG_7175–IMG_7191): Hoy (home, with weather and air quality for Rincón de la Victoria via Open-Meteo), Semana, Compra, Menú (typed by hand, no Thermomix/Cookidoo), Tareas, Metas. Out: sleep/baby logs, Sunday shopping message, washer alert.

## Data sources

```
Todoist REST API (read + write)  ─┐
                                   ├─>  dashboard on GitHub Pages (static)
iCloud calendar public link (ICS) ─┘    (read only)
```

- **Todoist** (free plan, personal API token) holds three projects:
  - **"Compra"**: the shopping list, shown on the Compra page.
  - **"Casa"**: home tasks, shown on the Tareas page.
  - **"Metas"**: weekly and monthly goals, shown in their own section on the same page as the tasks, kept apart from them.
- The dashboard reads tasks and can create and complete them.
- The API token is a secret: never commit it to the repo.
- **Calendar**: the shared iCloud family calendar, read only through its public share link (ICS feed). The dashboard does not create or edit events; they are added in the Calendar app.

## Repo layout

- `docs/` — static site served by GitHub Pages (main branch, `/docs`).
- `worker/worker.js` and the current `docs/index.html` are left over from the cancelled Shortcut/Cloudflare sync test and are not part of the plan.

## Working with Alfonso

- One step at a time; ask before assuming anything ambiguous.
- Setup steps for him must be plain, numbered and non-technical (no command line).
