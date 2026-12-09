# AGENT.md — Code from Zero

## 1. Project summary

Build an **offline website** that teaches programming from zero. The site is the
whole product: it opens from the local disk with no server and no internet
connection.

The first track is **JavaScript**, which is what every lesson in the current
build covers. The name and branding are deliberately language-neutral so more
language tracks can be added later without renaming the site again.

The curriculum is split into three difficulty levels:

| Level | Name | Purpose |
|-------|------|---------|
| 1 | **Beginner** | Learn the language from zero. This is the required level. |
| 2 | **Medium** | Learn the browser: the DOM, events, forms, classes, data. |
| 3 | **Complex** | Learn professional habits: closures, async, APIs, canvas, testing. |

**Main success goal:** after finishing the Beginner level, a reader can write
basic JavaScript on their own (variables, output, conditions, loops, arrays,
functions, objects, and simple page scripts).

Levels 2 and 3 are follow-on material for readers who want to keep going.

---

## 2. Hard constraints

- **Offline only.** No CDNs, no Google Fonts, no analytics, no network requests
  at runtime. Everything must be local files.
- **No build step required.** The user double-clicks `index.html` and it works.
- **Vanilla web tech.** Plain HTML, CSS, and JavaScript only. No frameworks,
  no npm, no bundler.
- **JavaScript code runs in the page.** This is the big advantage over a Java
  course: examples can be executed by the reader. Run buttons execute snippets
  inside a **sandboxed iframe** (`sandbox="allow-scripts"`), never with `eval`
  in the page itself.
- **Readable on a laptop and a phone.** Responsive layout, comfortable line
  length, code blocks scroll horizontally on small screens.
- **No tracking, no cookies, no accounts.** Progress is stored only in
  `localStorage`.

---

## 3. Target audience

- Complete beginners who have never written code.
- People coming from another language who want JavaScript specifically.
- Assumed environment: any modern browser (Chrome, Edge, Firefox, Safari) on
  Windows, macOS, or Linux. No installer is required.
- Node.js is mentioned as optional, never required.

---

## 4. File structure (as built)

```
proj1/
├── AGENT.md                  # this document
├── index.html                # landing page: hero, roadmap, progress
├── assets/
│   ├── css/styles.css        # all styling, light + dark theme tokens
│   └── js/
│       ├── lessons.js        # course data: levels, lesson titles, availability
│       └── app.js            # sidebar, search, progress, pager, highlighting,
│                             # copy buttons, sandboxed code runner
└── content/
    ├── beginner/             # 14 lessons (01-…-14)
    ├── medium/               # 14 lessons (01-…-14)
    ├── complex/              # 11 lessons (01-…-11)
    └── guides/
        └── vscode.html       # editor / workflow guide
```

Total: 39 lessons and 1 guide, all written. Guides are listed in the sidebar
through `window.GUIDES` and are not counted as lessons, so they do not affect
progress or the previous/next pager.

Design decisions:

- **Branding:** the site is **Code from Zero**, marked with `</>`. The favicon
  is an inline SVG (yellow tile, `</>` glyph), so it needs no image file. The
  brand and mark do not mention JavaScript, which keeps the door open for other
  language tracks.
- **Separate HTML pages per lesson.** No `fetch()`, so nothing is blocked by the
  browser's `file://` security rules. Each page loads the shared CSS,
  `lessons.js`, and `app.js` with relative paths.
- **`lessons.js` is the single source of truth** for the sidebar, previous/next
  links, and progress. To publish a lesson, create its HTML file and set
  `available: true` (with the matching `file` name) in `lessons.js`.
- **No JS build step.** Classic `<script>` tags, no ES modules (modules are
  blocked on `file://`). `app.js` is an IIFE.
- **Lesson pages** carry `data-root="../../"` and `data-lesson="<id>"` on
  `<body>`; `app.js` uses those to build links and track progress.
- **Page shell is injected.** Beginner lessons 01–03 contain the full sidebar
  markup. Every page written after them contains only the lesson inside
  `<div class="layout">`; `app.js` (`buildShell`) adds the sidebar, backdrop,
  and mobile menu button. Both styles coexist, so the two page shapes can be
  mixed without changes.
- **Syntax highlighting is hand-written** (in `app.js`) so there are no
  libraries to ship. It handles `language-javascript` and `language-html`;
  other blocks render as plain code.
- **Code runner:** `.playground` blocks become an editor + Run button. The code
  is sent with `postMessage` to a hidden sandboxed iframe that runs it and
  posts output back. `console.log` output and errors are displayed inline.
- **Live syntax highlighting in editors:** each `.playground-code` textarea is
  wrapped in a `.code-editor` (see `createHighlightedEditor`). The textarea's
  text is transparent and a highlighted copy behind it supplies the colour, so
  code is coloured while typing. Scrolling and Reset are kept in sync.
- **Token palette:** One Light / One Dark style — keywords purple, strings
  green, numbers orange, functions blue, comments grey.
- **Floating code box:** every page gets a `</>` button in the top-right corner
  (in the landing header, otherwise fixed). It opens a compact editor + output
  panel that reuses the playground runner and can be collapsed again. The draft
  is kept in `localStorage` under `jfz-dock-code`.
- **VS Code guide:** `content/guides/vscode.html` covers installing VS Code,
  opening a project folder, creating HTML/JS files, Live Server, the integrated
  terminal, shortcuts, extensions, and the built-in debugger. It is linked from
  Beginner lesson 2, the landing page, and the sidebar.
- **Shell/terminal snippets** use `<code class="language-shell">` and are left
  unhighlighted.
- **Progress** is stored in `localStorage` under `jfz-progress`; the last lesson
  opened is `jfz-last`, so the home page can offer **Continue learning**. The
  theme is `jfz-theme`, and the floating editor draft is `jfz-dock-code`. All of
  it is per browser, no backend.
- **Status:** all 39 lessons written (Beginner 1–14, Medium 1–14, Complex 1–11),
  plus the VS Code guide. Every lesson has exercises with answers; many have an
  embedded run box, and every page has the floating code box.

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

## 8. Content rules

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

## 9. UI / UX requirements

- Sticky sidebar with the three levels and their lessons; current lesson
  highlighted.
- Prev / Next buttons at the bottom of each lesson.
- Syntax highlighting done locally, no libraries.
- "Copy code" button on every code block.
- Runnable examples with a Run and Reset button, output shown inline.
- A floating quick-code box on every page: icon in the top-right corner, opens
  and collapses, has its own editor, Run/Reset, and output.
- A linked guide for writing the same code in VS Code, kept separate from the
  numbered lessons.
- Search box that filters lesson titles (client-side only).
- Optional: mark lesson as complete, stored in `localStorage`.
- Dark and light theme; respect `prefers-color-scheme`.
- Accessible: keyboard navigation, visible focus states, semantic headings,
  sufficient contrast, labels on controls.

---

## 10. Acceptance criteria

- [ ] Site opens from `file://` with no console errors and no network requests.
- [ ] All three levels present with the lesson outlines above.
- [ ] Level 1 is complete and sufficient on its own to reach "can code basic
      JavaScript".
- [ ] Every code sample runs as written in a current browser.
- [ ] Run buttons execute code in a sandboxed iframe and show output inline.
- [ ] The floating code box opens and collapses on every page and runs code.
- [ ] The VS Code guide is reachable from the landing page, the sidebar, and
      Beginner lesson 2.
- [ ] Navigation works: level list → lesson → prev/next.
- [ ] Layout works at 360 px and 1440 px widths.
- [ ] No external fonts, scripts, images, or stylesheets.

---

## 11. Deployment

Pure static files. Deploy the repository root to GitHub Pages (branch `main`,
folder `/`); `.nojekyll` is included, so no build configuration is needed.
`README.md` has the click-by-click steps. Progress stays in each visitor's
browser, so deployment needs no server or database.

---

## 12. Non-goals

- No backend, database, or user accounts.
- No frameworks (React, Vue, etc.) and no npm build step.
- No Node.js requirement; browser JavaScript only.
- No video, no audio.
- Not a full language reference manual; scope is a guided course.
