# AGENT.md — Code from Zero

## 1. Project summary

Build an **offline website** that teaches programming from zero. The site is the
whole product: it opens from the local disk with no server and no internet
connection.

There are six courses:

| Course | Status | Lessons |
|--------|--------|---------|
| **JavaScript** | Complete | 39 (Beginner, Medium, Complex) |
| **Python** | Complete | 39 (Beginner, Medium, Complex) |
| **C++** | Complete | 30 (Beginner, Medium, Complex), compiled locally |
| **HTML** | Beginner + Medium + Complex | 27, with live previews |
| **CSS** | Beginner + Medium + Complex | 28, with live previews |
| **Projects** | Complete | 10, one integrated full-stack track |

The five language courses are split into three difficulty levels. The Projects
course is a single track that combines four languages in one app:

| Level | Name | Purpose |
|-------|------|---------|
| 1 | **Beginner** | Learn the language from zero. This is the required level. |
| 2 | **Medium** | Go deeper: objects, data, the browser or files. |
| 3 | **Complex** | Learn the habits of working developers. |

**Main success goal:** after finishing a Beginner level, a reader can write
basic programs in that language on their own (variables, output, conditions,
loops, collections, functions, and small projects).

Medium and Complex are follow-on material for readers who want to keep going.

---

## 2. Hard constraints

- **Offline only.** No CDNs, no Google Fonts, no analytics, no network requests
  at runtime. Everything must be local files.
- **No build step required.** The user double-clicks `index.html` and it works.
- **Vanilla web tech.** Plain HTML, CSS, and JavaScript only. No frameworks,
  no npm, no bundler. One deliberate exception: Skulpt (MIT) is bundled locally
  to run Python in the browser; it is not fetched from a CDN.
- **Code runs in the page.** JavaScript examples run inside a **sandboxed
  iframe** (`sandbox="allow-scripts"`), never with `eval` in the page itself.
  Python runs through the bundled Skulpt interpreter, loaded only on Python
  course pages.
- **Readable on a laptop and a phone.** Responsive layout, comfortable line
  length, code blocks scroll horizontally on small screens.
- **No tracking, no cookies, no accounts.** Progress is stored only in
  `localStorage`.

---

## 3. Target audience

- Complete beginners who have never written code.
- People coming from another language who want JavaScript or Python.
- Assumed environment: any modern browser (Chrome, Edge, Firefox, Safari) on
  Windows, macOS, or Linux. No installer is required for the in-page lessons.
- Node.js is mentioned as optional, never required.

---

## 4. File structure (as built)

```
project/
├── AGENT.md                  # this document
├── README.md                 # run and deploy instructions
├── .nojekyll                 # GitHub Pages: serve files as-is
├── index.html                # landing page: course cards and progress
├── assets/
│   ├── css/styles.css        # all styling, light + dark theme tokens
│   ├── img/sample.svg        # local image used by the HTML lessons
│   ├── js/
│   │   ├── lessons.js        # COURSES catalogue, tests, and GUIDES
│   │   ├── quizzes.js        # test questions, answers, explanations
│   │   ├── app.js            # sidebar, progress, editors, runners, quiz
│   │   └── effects.js        # katakana pointer trail + draggable home chips
│   └── vendor/               # Skulpt (Python interpreter), MIT licence
└── content/
    ├── test.html             # JavaScript test
    ├── beginner/             # JavaScript Beginner (14)
    ├── medium/               # JavaScript Medium (14)
    ├── complex/              # JavaScript Complex (11)
    ├── python/               # Python Beginner/Medium/Complex (39) + test.html
    ├── cpp/                  # C++ Beginner (10) + Medium (10) + Complex (10)
    ├── html/                 # HTML Beginner (8) + Medium (8) + Complex (11)
    ├── css/                  # CSS Beginner (8) + Medium (9) + Complex (11)
    ├── projects/             # Projects course (10, full-stack expense tracker)
    └── guides/vscode.html    # editor / workflow guide
```

Total: 173 ready lessons (39 JavaScript + 39 Python + 30 C++ + 27 HTML +
28 CSS + 10 Projects) and 1 guide. Guides are listed in the sidebar through `window.GUIDES` and are not
counted as lessons, so they do not affect progress or the previous/next pager.

Design decisions:

- **Branding:** the site is **Code from Zero**, marked with `</>`. The favicon
  is an inline SVG (chartreuse tile, `</>` glyph), so it needs no image file.
  The brand and mark do not mention JavaScript, which keeps the door open for
  other language tracks.
- **Visual theme ("Codebook", 2026 redesign):** a technical field manual built
  with the `frontend-design` and `theme-factory` skills. Sage paper, pine ink,
  cobalt links, chartreuse highlighter, dark code surfaces and a dark course
  sidebar. Local system fonts only: Bahnschrift/DIN display, Charter/Sitka
  serif body, Cascadia/Consolas code. Landing page uses an editorial hero with
  a runnable, editable code specimen (`.hero-specimen.playground`,
  `data-lang="javascript"`, `data-autorun`), a ruled course ledger instead of a
  card grid, and one chartreuse guide banner. Home top decorations: a six-segment course-colour
  `.top-palette` strip, a centred `.topbar-code` syntax ornament (`{ }`, `=>`,
  `</>`, `&&`, `;`), and a `.hero-rail` editor ruler (`$ ./start`, blinking
  cursor, tick marks, `~/code-from-zero`); the rail and ornament hide at
  980px and below. The ruler ticks are generated by `effects.js` as
  `.rail-tick` elements; when the pointer's x position is within the ticks'
  span, the tick under it rises and glows accent-coloured with a smooth
  bell-shaped wave (6→16px minor, 10→22px major, 74px radius), easing back
  when the pointer leaves that x range. The prompt and path characters are
  individual `.rail-char` spans; whichever letter contains the pointer's x
  position gets `.is-lit` (`--rail-lit`: #c2410c light, #ffd166 dark) and
  reverts when the pointer moves to another letter, the ticks, or away. The
  home top-left wordmark is `codifyno` (`#home-logo.home-brand`): lowercase
  monospace, first four letters in ink, `fy` in accent, `no` in `--logo-cyan`,
  with a gradient underline; other pages keep "Code from Zero". Clicking it
  prevents the same-page reload and plays a WAAPI bounce: letters spread evenly
  from the first letter to 30px before `.topbar-actions` with alternating
  vertical offsets, hold, then return right-to-left with overshoot; the
  `.topbar-code` ornament and underline fade out while `.topbar.is-spreading`.
  The bounce only runs at viewport widths of 820px or more; below that the
  logo is a normal home link (no preventDefault, no animation), and resizing
  below 820px cancels a running bounce. Home markup uses `.course-id`,
  `.course-info`, and
  `.course-cta` inside each `[data-course-card]`; the JS progress hooks are
  unchanged.
- **Interactive layer (`assets/js/effects.js`, loaded by every page):**
  a short katakana glyph trail follows fine pointers and fades (characters are
  random, colours switch with the theme). Pointer speed drives the trail:
  slow movement gives sparse, small glyphs (up to 30px apart, about
  0.7–0.86s fade); fast movement packs glyphs tightly (down to 7px apart, up
  to 3 per pointer event), keeps them close to the cursor with little drift,
  and cuts the pop/fade to about 0.14–0.2s. Above 2.0 px/ms the trail is
  hidden completely for a short hold (150ms) while a white `.fx-pointer` ring
  stays on the real cursor. The trail and ring are both suppressed (and glyphs
  cleared) while the pointer is over any code surface — `pre`, `textarea`,
  `.code-block`, `.code-wrap`, `.code-editor`, `.playground`, `.output`,
  `.hero-specimen`, or `.code-dock-panel`. A fixed `.fx-rain` layer at
  z-index 0 drops slow katakana in the side gutters outside the reading column
  (`hero-inner` on home, `content-inner` elsewhere, starting after the desktop
  sidebar, measured from the container's inner content edge so padding counts
  as free space). It only draws when a gutter is at least 32px wide, uses 1–5
  columns with two staggered glyphs each, recomputes on resize, and runs at
  11–22s per fall; main/hero/footer sit at z-index 1, so rain stays behind all
  content and code. The home page gets a stronger `.fx-rain-home` variant:
  three glyphs per column, 15–23px, opacity 0.6 (0.42 under reduced motion),
  10–20s falls (14–26s under reduced motion), density one column per 40px;
  lesson pages keep the quieter values. Each drop is a vertical
  `.fx-rain-kana` stack of the same katakana: a `.fx-rain-head` plus fading
  copies above it in the same colour (`.fx-rain-tail.t1`–`t4` at
  0.7/0.46/0.28/0.14 × the drop alpha) — four trail glyphs on home, three on
  other pages — for a Matrix-style tail. Clicking interactive controls
  (`a`, `button`, `summary`, `.code-toy`, quiz labels, etc.) spawns a small
  two-ring `.fx-ripple` wave in a `mix-blend-mode: difference` overlay; plain
  text clicks do not ripple. With
  `prefers-reduced-motion: reduce` the trail and ripples keep their timing but
  become stationary fades (no drift, rotation, or expansion), click bursts are
  skipped, and the side rain runs slower (16–30s) and fainter. The home hero's
  `.hero-stage` carries six draggable `.code-toy` chips around the specimen;
  drag positions persist in `localStorage` (`jfz-code-toys`), with a
  `Reset code chips` button and hidden below 980px. All effects are decorative
  and never block clicks, scrolling, or text selection.
- **Separate HTML pages per lesson.** No `fetch()`, so nothing is blocked by the
  browser's `file://` security rules. Each page loads the shared CSS,
  `lessons.js`, and `app.js` with relative paths.
- **`lessons.js` is the single source of truth** for the course catalogue,
  sidebar, previous/next links, and progress. Each course has a `base` path, so
  JavaScript lives under `content/` and Python under `content/python/`. To
  publish a lesson, create its HTML file and set `available: true`.
- **No JS build step.** Classic `<script>` tags, no ES modules (modules are
  blocked on `file://`). `app.js` is an IIFE. CSS/JS links carry a `?v=`
  version query (currently `20261217a`); bump it whenever those files change
  so GitHub Pages' 10-minute cache is bypassed after the HTML reloads.
- **Lesson pages** carry `data-root`, `data-course`, and `data-lesson` on
  `<body>`; `app.js` uses those to filter the sidebar, build links, and use the
  right progress ledger and code runner.
- **Page shell is injected.** Beginner lessons 01–03 contain the full sidebar
  markup. Every page written after them contains only the lesson inside
  `<div class="layout">`; `app.js` (`buildShell`) adds the sidebar, backdrop,
  and mobile menu button. Both styles coexist, so the two page shapes can be
  mixed without changes.
- **Syntax highlighting is hand-written** (in `app.js`): JavaScript, HTML,
  CSS, and Python. Other blocks render as plain code.
- **Code runners:** `.playground` blocks become an editor + Run button. On
  JavaScript pages the code is sent with `postMessage` to a hidden sandboxed
  iframe. On Python pages Skulpt runs it in the page and its output/tracebacks
  are shown inline. HTML and CSS pages render a **preview** in a sandboxed
  iframe with scripts disabled (CSS is applied to a fixed sample page). The
  runner follows the course, not the page style. A box can declare `data-lang`
  so it works on pages without a course; the home hero uses this to run its
  example in the JS sandbox, and `data-autorun` runs it once on load (and again
  after Reset). C++ pages have no runner: C++ must be compiled locally, as
  lesson 1 explains.
- **Live syntax highlighting in editors:** each `.playground-code` textarea is
  wrapped in a `.code-editor` (see `createHighlightedEditor`). The textarea's
  text is transparent and a highlighted copy behind it supplies the colour, so
  code is coloured while typing. Scrolling and Reset are kept in sync. The
  highlight copy mirrors a trailing newline in the textarea (a textarea renders
  the final empty line; a `<pre>` does not), so both layers have identical
  heights and scroll offsets — this fixes the floating box's one-line caret
  drift. Opening the dock also forces `scrollTop` sync after focusing.
- **Token palette:** One Light / One Dark style — keywords purple, strings
  green, numbers orange, functions blue, comments grey.
- **Floating code box:** only lesson pages get it (not the home page, guide, or
  tests). The box matches the open course: JS runner, Skulpt, or an HTML/CSS
  preview. It is disabled for Projects and C++, which have no single in-page
  language. It collapses, and drafts are kept per language in `localStorage`
  (`jfz-dock-code-<language>`).
- **VS Code guide:** `content/guides/vscode.html` covers installing VS Code,
  opening a project folder, creating HTML/JS files, Live Server, the integrated
  terminal, shortcuts, extensions, and the built-in debugger. It is linked from
  Beginner lesson 2, the landing page, and the sidebar.
- **Shell/terminal snippets** use `<code class="language-shell">` and are left
  unhighlighted.
- **Progress is per course:** `jfz-progress-javascript` /
  `jfz-progress-python`, and the last lesson per course in
  `jfz-last-<course>`. The old shared keys are copied into JavaScript once. The
  home page shows a card per course with its own bar and **Continue** button.
  Theme and drafts use their own keys. All of it is per browser, no backend.
- **Course tests:** each course has an 8-question multiple-choice test in
  `assets/js/quizzes.js`, rendered by `initQuiz`. Pick answers, check them, see
  a score and an explanation per question; the best score is kept per browser
  (`jfz-quiz-<course>`). Tests are data-driven, so adding a question needs no
  HTML change.
- **Status:** JavaScript (39), Python (39), and C++ (30) complete; HTML (27) and
  CSS (28) complete through Complex (39 each still planned); the Projects course
  is complete (10); plus tests for JavaScript and Python and the VS Code guide.
  Every ready lesson has exercises with answers; language lessons also have an
  embedded or floating run/preview box, except C++ (compiled locally).

---

## 5. Level 1 — Beginner (required)

Goal: the reader can write and run a small JavaScript program alone.

Lessons, in order:

1. **What is JavaScript?** — where it runs, what it does on a page, HTML/CSS/JS
   responsibilities, JavaScript vs Java.
2. **Set up your tools** — the browser is the runtime; DevTools console; VS Code;
   a practice folder; optional Node.js.
3. **Your first program** — `<script>`, `console.log`, changing the page with
   `document.querySelector`, reading errors.
4. **Output and comments** — `console.log` vs `alert`, template strings,
   single-line and block comments.
5. **Variables and types** — `let`, `const`, `var` (and why to avoid it),
   `string`, `number`, `boolean`, `null`, `undefined`, `typeof`.
6. **Operators** — arithmetic, `+` with strings, comparison, `===` vs `==`,
   logical operators, `??`.
7. **Strings and templates** — concatenation, template literals, `.length`,
   `.toUpperCase()`, `.includes()`, `.split()`.
8. **Making decisions** — `if`, `else if`, `else`, `switch`, truthiness.
9. **Loops** — `for`, `while`, `for...of`, `break`, `continue`, nested loops.
10. **Arrays** — indexing, `.length`, `.push`, `.pop`, iteration, simple
    searching and summing.
11. **Functions** — declarations, parameters, `return`, arrow functions, scope.
12. **Objects** — properties, methods, nested objects, arrays of objects.
13. **Reading errors** — console errors, line numbers, `TypeError`,
    `ReferenceError`, `undefined` vs `null`, `try`/`catch`.
14. **Level 1 project** — a small interactive page combining input, loops,
    arrays, functions, and the DOM.

Every lesson ends with: a runnable example where useful, a short recap, 2–4
practice exercises, and a collapsible "show answer" block.

**Exit check (Level 1):** a self-test quiz plus a small challenge (e.g. read a
list of numbers, print the sum, average, max, and min using a function).

---

## 6. Level 2 — Medium

Goal: the reader can build interactive pages with real structure.

1. **The DOM** — the page as a tree; `querySelector`, `querySelectorAll`.
2. **Changing the page** — `textContent`, `innerHTML`, classes, styles.
3. **Events** — `addEventListener`, click, input, submit; event objects.
4. **Forms and validation** — reading inputs, preventing submit, basic checks.
5. **Classes** — `class`, constructor, methods, `new`.
6. **Inheritance** — `extends`, `super`, overriding.
7. **JSON and data** — `JSON.parse`/`stringify`, arrays of objects.
8. **localStorage** — saving and loading simple state.
9. **Array methods** — `map`, `filter`, `find`, `reduce`, `sort`.
10. **Destructuring and spread** — objects, arrays, rest parameters.
11. **Error handling** — `try`/`catch`/`finally`, throwing, custom errors.
12. **Date and Math** — timestamps, formatting, random numbers.
13. **Async basics** — `setTimeout`, callbacks, first look at Promises.
14. **Level 2 project** — a to-do list with add, complete, delete, and save.

---

## 7. Level 3 — Complex

Goal: the reader writes JavaScript that looks like real production code.

1. **Closures and scope** — lexical scope, private state, factories.
2. **`this` and prototypes** — call sites, binding, the prototype chain.
3. **Promises in depth** — chaining, error propagation, `Promise.all`.
4. **async / await** — writing asynchronous code that reads like sync code.
5. **Working with APIs** — `fetch`, JSON, loading states. (Needs internet or a
   local server; mark the lesson clearly.)
6. **Regular expressions** — patterns, groups, common validation.
7. **Modules and code organization** — ES modules, the `file://` limitation,
   when a local server is needed.
8. **Canvas and graphics** — drawing, animation loop, simple games.
9. **Debugging and DevTools** — breakpoints, network panel, performance basics.
10. **Testing basics** — assertions, test structure, running tests offline.
11. **Capstone project** — a small app with structure, saved data, and tests.

---

## 8. Python, C++, HTML, and CSS courses

All use the same lesson template. Python lives under `content/python/`, C++
under `content/cpp/`, HTML under `content/html/`, and CSS under
`content/css/`.

**HTML (27, ready):** Beginner covers the language, first page, text, links and
images, lists and tables, structure, forms, and a profile project. Medium adds
block/inline flow, media, advanced forms, accessibility, metadata, inline SVG,
native widgets, and an accessible article project. Complex adds Web Components,
templates/slots, iframes, SVG paths, advanced media, drag and drop, the
validation API, internationalization, structured data, resource hints, and a
media-article capstone. Examples render in a preview iframe with scripts
disabled.

**CSS (28, ready):** Beginner covers rules, selectors, colour/text, box model,
borders, flexbox, and a styled card. Medium adds the cascade, units, display and
positioning, Grid, responsive design, motion, custom properties,
pseudo-elements, and a responsive-card project. Complex adds container queries,
cascade layers, modern colour, logical properties, subgrid, view/scroll
animations, object-fit, architecture, performance, an accessibility audit, and
a design-system capstone. The preview uses a fixed sample page (`.card`, `h1`,
`.intro`, `.list`, `.button`) so every lesson can target stable selectors.

**Python (39, ready):** Beginner covers the language, setup, first program,
output, variables, numbers, strings, decisions, loops, lists, functions,
dictionaries, errors, and a word-counter project. Medium adds modules, classes,
inheritance, exceptions, tuples/sets, comprehensions, iterators/generators,
decorators, JSON and files, testing, virtual environments, pip, CSV, and a data
project. Complex adds generator pipelines, context managers, type hints,
dataclasses, concurrency, async, performance, packaging, CLI tools, web APIs,
and an expense-tracker capstone.

Python runs through **Skulpt**, bundled in `assets/vendor/` (MIT). It supports
normal beginner code but not `input()`, file access, or third-party packages;
the lessons say so and point to a real terminal for those cases. Skulpt is only
loaded on Python pages.

**C++ (30, ready):** Beginner covers what C++ is, installing VS Code + GCC
(recommended) or Dev-C++ with macOS/Linux alternatives, the first program,
variables, input/output, operators, decisions, loops, functions, and a
number-guessing project. Medium adds arrays/vectors, strings, references and
pointers, structs/classes, headers and multiple files, exceptions, file I/O, STL
algorithms, maps/sets, and a contact-book project. Complex adds memory and RAII,
class design, inheritance and polymorphism, templates, move semantics,
concurrency, performance, CMake, testing/debugging, and an inventory-manager
capstone. There is deliberately **no in-page code box**: lesson 1 explains that
C++ must be compiled, and lesson 2 covers installation and the `g++` command.

**Projects (10, ready):** a single project track under `content/projects/` that
builds an expense tracker end to end: what a full project is, setup and file
structure, the semantic HTML shell, CSS tokens and responsive form layout,
JavaScript state and safe rendering, the Flask API and validation, connecting
the client with `fetch`, atomic JSON storage, pytest and DevTools debugging, and
deployment with Gunicorn/Waitress plus an extension plan. Each lesson carries the
language it demonstrates on its playground with `data-lang`
(`html`, `css`, `javascript`, or `python`), so one course can show all four. The
floating quick-code dock is disabled for this course.

---

## 9. Content rules

- Explain **why**, not just **what**. Short sentences, plain language.
- One idea per section. Code first, prose second.
- Every code sample must run in a browser without edits. Use modern JavaScript
  (ES2020+) and say when older syntax differs.
- Show expected output under each example.
- Keep runnable snippets small; the sandbox has no page HTML of its own.
- No "TODO: explain later". Either write it or drop it.
- Consistent lesson template:

  ```
  Title
  What you will learn (2–4 bullets)
  Explanation
  Example code (with Run where useful)
  Output
  Common mistakes
  Exercises (with answer toggles)
  Recap
  Next lesson link
  ```

---

## 10. UI / UX requirements

- Sticky sidebar with a JavaScript/Python switcher and only the current
  course's levels; current lesson highlighted.
- Prev / Next buttons at the bottom of each lesson.
- Syntax highlighting done locally for JavaScript, HTML, and Python.
- "Copy code" button on every code block.
- Runnable examples with a Run and Reset button, output shown inline.
- A floating quick-code box on lesson pages only, in the language of the open
  course: JavaScript runner on JS pages, Skulpt on Python pages. C++ and Projects
  have no single in-page language, so they do not show it.
- A **Test** entry at the top of the JavaScript and Python sidebars, opening an
  8-question multiple-choice test with scoring, per-question explanations,
  retry, and a saved best score.
- HTML and CSS lessons render their code to a live preview instead of console
  output.
- A linked guide for writing the same code in VS Code, kept separate from the
  numbered lessons.
- Search box that filters lesson titles (client-side only).
- Optional: mark lesson as complete, stored in `localStorage`.
- Dark and light theme; respect `prefers-color-scheme`.
- Accessible: keyboard navigation, visible focus states, semantic headings,
  sufficient contrast, labels on controls.

---

## 11. Acceptance criteria

- [ ] Site opens from `file://` with no console errors and no network requests.
- [ ] All six courses appear on the home page with separate progress and
      Continue buttons.
- [ ] JavaScript and Python each have all three levels complete; C++ has 30
      lessons across three levels; HTML and CSS have Beginner, Medium, and
      Complex (reaching 39 each is still pending).
- [ ] The Projects course builds one full-stack app and each lesson's code box
      runs the language it demonstrates.
- [ ] Level 1 of either course is sufficient to write basic programs.
- [ ] JavaScript runs in a sandboxed iframe; Python runs through Skulpt and
      shows tracebacks inline.
- [ ] The quick-code box appears only on language-course pages and matches the
      course language (JS box on JS pages, Python box on Python pages); the
      Projects course uses per-box `data-lang` instead, and C++ has no box
      because it is compiled locally.
- [ ] Progress and the last lesson are stored per course and survive reloads.
- [ ] JavaScript and Python each have a test with at least 5 questions;
      checking shows a score and explanations, and the best score survives a
      reload.
- [ ] HTML and CSS boxes render a live preview in a sandboxed iframe, and the
      CSS preview applies the learner's styles to the sample page.
- [ ] The VS Code guide is reachable from the landing page, the sidebar, and
      Beginner lesson 2.
- [ ] Navigation works: course switch → level list → lesson → prev/next.
- [ ] Layout works at 360 px and 1440 px widths.
- [ ] No external fonts, images, or runtime requests; Skulpt is bundled.

---

## 12. Deployment

Pure static files. Deploy the repository root to GitHub Pages (branch `main`,
folder `/`); `.nojekyll` is included, so no build configuration is needed.
`README.md` has the click-by-click steps. Progress stays in each visitor's
browser, so deployment needs no server or database.

---

## 13. Non-goals

- No backend, database, or user accounts.
- No frameworks (React, Vue, etc.) and no npm build step.
- No Node.js requirement; browser JavaScript only.
- No video, no audio.
- Not a full language reference manual; scope is a guided course.
