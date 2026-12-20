FULL AI GENERATED PLATFORM at the moment!

Use with extreme caution and at own risk

Available in Polish and English (PL / EN switcher in the top bar).

[Polski](README.md) | **English**

# LaravelQuest

LaravelQuest is a static platform for learning **Laravel 11/12 theory**. It does not run code and has no sandbox, editor or quizzes. Instead it explains framework mechanisms, shows annotated examples and explains why a given decision matters.

The platform runs locally from `index.html` — no PHP, Composer, database or application server needed.

---

## Languages (PL / EN)

- The **PL | EN** switcher in the top bar changes all content without reloading the page: the interface, modules, lessons, cheat sheet, glossary, search and the browser tab title.
- The selected language is saved in `localStorage["laravelquest-lang"]`; you can also force it with the `?lang=en` or `?lang=pl` query parameter.
- Polish and English data sets are loaded in parallel. `i18n.js` swaps the active set, and `app.js` rebuilds the view and search index on the `lq:langchange` event.
- Hash URLs (e.g. `#/lekcja/m01-l1`, `#/modul/m01`, `#/sciaga`, `#/slownik`) stay the same in both languages, as do progress and checklists (`laravelquest:v1`).
- The English version covers all boards, blocks, code examples (with translated comments and messages), cheat sheet and glossary.

---

## Quick start

### 1. Open directly

Double-click `index.html` or run:

```powershell
.\start.ps1
```

or:

```bat
start.bat
```

### 2. Run a local server (optional)

If you want clean `http://` instead of `file://`:

```powershell
.\start.ps1 -Server
```

The script uses Python or PHP if available. The default port is `8123`:

```powershell
.\start.ps1 -Server -Port 9000
```

There is no backend or API. The server only serves static files.

---

## What's inside

- **49 lessons** in **12 modules** and **4 learning stages**.
- **303 content blocks**: explanations, tables, PHP/Blade/JS code, terminal, checklists, comparisons and summaries.
- **92 code examples** with “what this line does and why” annotations.
- **Cheat sheet** with 142 entries in 12 categories, with filtering and copying.
- **Glossary** of 54 concepts with links to lessons.
- Search covering lessons, concepts and commands (`Ctrl K` or `/`).
- Progress, checklists, theme and last lesson saved in `localStorage`.
- Light “amber day” theme (default) and dark theme.
- Print view (`Ctrl P`) without navigation and interactive elements.

### Curriculum

| Stage | Modules | Topics |
| --- | --- | --- |
| 01. Understand the foundation | M01–M02 | Laravel philosophy, project structure, request lifecycle, routing |
| 02. Daily work | M03–M06 | controllers, requests, validation, Blade, Eloquent, database |
| 03. Scale and security | M07–M09 | auth, policies, middleware, architecture, queues, cache |
| 04. Delivery | M10–M12 | API, Sanctum, integrations, frontend, tests, deploy |

The full lesson list is visible in the **Learning path** view.

---

## Project structure

```text
laravelquest/
├── index.html
├── start.ps1
├── start.bat
├── README.md
├── README.en.md
├── assets/
│   ├── favicon.svg
│   ├── fonts/
│   │   ├── manrope-latin.woff2
│   │   ├── manrope-latin-ext.woff2
│   │   ├── jetbrains-mono-latin.woff2
│   │   └── jetbrains-mono-latin-ext.woff2
│   ├── css/
│   │   └── app.css
│   └── js/
│       ├── icons.js
│       ├── data.js
│       ├── content-01.js … content-12.js
│       ├── cheatsheet.js
│       ├── glossary.js
│       ├── en/
│       │   ├── data.en.js
│       │   ├── content-01.en.js … content-12.en.js
│       │   ├── cheatsheet.en.js
│       │   └── glossary.en.js
│       ├── i18n.js
│       ├── store.js
│       └── app.js
└── scripts/
    └── validate.js
```

- `data.js` — modules, stages, levels, helpers and lesson search.
- `content-*.js` — lesson content; each file corresponds to one module.
- `en/*.js` — English data sets (same IDs, block structure and counts as PL).
- `i18n.js` — language selection, data set swapping, interface translations, `LQI18n.t(pl, en)`.
- `store.js` — progress, checklists, theme in `localStorage` under `laravelquest:v1`.
- `app.js` — hash routing, views, search, code highlighting, interactions.
- `app.css` — visual system, responsiveness, print.

Everything works as classic scripts (no ES modules or `fetch`), so the platform can be opened from `file://`.

---

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl K` or `/` | open search |
| `↑` / `↓` | select a result |
| `Enter` | open a result |
| `Esc` | close search or menu |
| `Ctrl Shift L` | toggle theme |

---

## Laravel version

The material describes **Laravel 11/12**. Where relevant, lessons point out differences from older versions:

- no `app/Http/Kernel.php` — middleware and exceptions are configured in `bootstrap/app.php`;
- no `app/Console/Kernel.php` — schedule and commands live in `routes/console.php` / `bootstrap/app.php`;
- simplified `config/` structure, `casts()` as a method instead of the `$casts` property;
- new queue API, `Context`, `defer()` and other mechanisms described in the relevant modules.

Before deploying, always check the documentation for the exact version in `composer.json`.

---

## Content validation

Node.js is not needed to use the platform, but it is used to check course consistency:

```powershell
node scripts/validate.js
```

The script checks, among other things:

- 12 modules, 4 stages and 49 lessons,
- lesson ID uniqueness and order,
- required lesson and block fields,
- table column count consistency,
- code annotation validity,
- duplicate commands in the cheat sheet,
- links to non-existent lessons and modules,
- leftover `TODO` / `FIXME` placeholders,
- EN parity with PL: same IDs and order of modules, stages, lessons, blocks, cheat sheet and glossary, preserved HTML tag structure and code skeleton, and no Polish diacritics in EN content.

Exit code `0` means success, `1` — errors to fix. Warnings do not block validation.

---

## Progress and privacy

The platform sends no data. Progress is stored only in your browser:

```text
localStorage["laravelquest:v1"] = {
  completed: { "m01-l1": "2026-…" },
  checks: { "m01-l4": [true, false, true, true] },
  theme: "light",
  lastLesson: "m01-l2"
}
```

“Reset progress” in the sidebar clears this entry. Data is not synchronised between devices.

---

## Printing and accessibility

- The lesson view can be printed or saved as PDF (`Ctrl P`). Navigation, buttons and the table of contents are hidden, and code blocks switch to a print version.
- The interface has a skip link, visible focus states, ARIA labels and respects `prefers-reduced-motion`.
- Search ignores Polish diacritics: typing `slownik` finds “Słownik”, and `sciezka` finds “Ścieżkę”.

---

## Scope and philosophy

This platform is **reading material**, not a practice environment. It does not grade code and does not pretend to be production. After each lesson, retype the example in your own project, run it locally and check the effects of each decision. That is the only way theory turns into skill.
