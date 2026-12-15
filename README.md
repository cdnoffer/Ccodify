# Code from Zero

An offline, static site that teaches programming and the web from zero. Six
courses:

- **JavaScript** — 39 lessons across Beginner, Medium, and Complex.
- **Python** — 39 lessons across Beginner, Medium, and Complex.
- **C++** — 30 lessons across Beginner, Medium, and Complex. Compiled locally;
  no in-page code box (setup is lesson 2).
- **HTML** — 27 lessons (Beginner + Medium + Complex) with live page previews.
- **CSS** — 28 lessons (Beginner + Medium + Complex) with live page previews.
- **Projects** — 10 lessons that build one full-stack app with all four
  languages (HTML, CSS, JavaScript, and a Python Flask API).

Every lesson has explanations and exercises with answers. JavaScript, Python,
HTML, and CSS lessons have runnable examples; C++ examples are compiled on your
own machine.
JavaScript and Python have an eight-question multiple-choice test with
explanations and a saved best score. Each course page has a floating quick-code
box that matches the course (console for JS/Python, rendered preview for
HTML/CSS), plus syntax highlighting and a VS Code guide.

No frameworks, no build step, no backend, and no network requests at runtime.

## Run it locally

Double-click `index.html`, or serve the folder:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>.

Serving is optional for the lessons; it is required if you want to test the
module/API examples, because browsers block those on `file://`.

## Deploy to GitHub Pages

This repository is ready to publish as-is.

1. Push the repository to GitHub.
2. Open the repository on GitHub: **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/ (root)**, then save.
5. Wait a minute. The site appears at
   `https://<your-user>.github.io/<repository>/`.

There is no build step and no workflow to configure. `.nojekyll` is included so
GitHub Pages serves the files exactly as they are.

## Custom domain

The site is served from `https://codifyno.duckdns.org/` (free DuckDNS
subdomain). The `CNAME` file in the repository root tells GitHub Pages to use
it; keep the file in sync with **Settings → Pages → Custom domain**.

DuckDNS has no CNAME record support, so the name points at GitHub Pages with a
single `A` record instead:

```
codifyno.duckdns.org  A  185.199.108.153
```

Do not run DuckDNS's IP updater for this name: it would replace the GitHub
address with the machine's own IP. The `github.io` address keeps working
alongside the custom domain.

## Saving progress

Progress is stored in the browser with `localStorage`, separately per course:

- `jfz-progress-<course>` — completed lesson ids (one per course);
- `jfz-last-<course>` — the last lesson opened;
- `jfz-theme` — light or dark theme;
- `jfz-dock-code-<language>` — quick-code drafts;
- `jfz-quiz-javascript` / `jfz-quiz-python` — best test scores.

The home page shows each course's progress and a **Continue** button when there
is saved activity. This survives reloads and restarts without a backend. It is
specific to one browser and one site address, and clearing site data resets it.

## Structure

```
index.html             landing page and course cards
assets/css/styles.css  all styling and both themes
assets/js/lessons.js   course catalogue: titles, files, tests, guides
assets/js/quizzes.js   test questions and explanations
assets/js/app.js       sidebar, progress, editors, runners, quiz system
assets/js/effects.js   katakana pointer trail and draggable code chips
assets/img/            local sample image used by the HTML lessons
assets/vendor/         bundled Skulpt (Python), MIT licence
content/test.html      JavaScript test
content/beginner/      JavaScript Beginner (14)
content/medium/        JavaScript Medium (14)
content/complex/       JavaScript Complex (11)
content/python/        Python Beginner (14), Medium (14), Complex (11), test.html
content/cpp/           C++ Beginner (10) + Medium (10) + Complex (10)
content/html/          HTML Beginner (8) + Medium (8) + Complex (11)
content/css/           CSS Beginner (8) + Medium (9) + Complex (11)
content/projects/      Projects course (10, full-stack expense tracker)
content/guides/        VS Code guide
```

To add or rename a lesson, create or edit its file and update its entry in
`assets/js/lessons.js`. To add a course, add an object to `window.COURSES` with
its own `base` path.

## Editing the tests

Questions live in `assets/js/quizzes.js`, grouped by course id. Each entry has
`q`, `options`, the index of the correct `answer`, and a short `why`. The test
pages (`content/test.html`, `content/python/test.html`) render them
automatically, so adding a question needs no HTML changes. Best scores are kept
per browser in `localStorage`.

## HTML and CSS previews

HTML and CSS boxes do not print text; they render a page. The HTML box treats
your code as a document (or wraps it in one). The CSS box styles a fixed sample
page containing `.card`, `h1`, `.intro`, `.list`, and `.button`. Previews run in
a sandboxed iframe with scripts disabled, so the box cannot run JavaScript.

## C++ is compiled locally

C++ lessons contain static code examples, not an in-page runner. A browser
cannot compile C++. Lesson 1 explains this, and lesson 2 walks through installing
VS Code with GCC (recommended) or Dev-C++, plus macOS and Linux commands. Every
example is compiled with a command such as:

```sh
g++ -std=c++17 -Wall -Wextra hello.cpp -o hello
```

## Python in the browser

Python code boxes use [Skulpt](https://skulpt.org), a Python interpreter written
in JavaScript, bundled in `assets/vendor/` under the MIT licence. It is only
loaded on Python course pages. It covers normal beginner code (types, loops,
lists, dicts, functions, classes, exceptions); it does not provide `input()`,
file access, or the wider package ecosystem — those need a real Python install.
