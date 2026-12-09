# Code from Zero

An offline, static site that teaches programming from zero. Two courses:

- **JavaScript** — 39 lessons across Beginner, Medium, and Complex.
- **Python** — the 14-lesson Beginner track is ready; Medium and Complex are planned.

Every lesson has explanations, runnable examples, and exercises with answers.
Each course also has an eight-question multiple-choice test with explanations
and a saved best score. There is a floating quick-code box on each course page
(JavaScript or Python, matching the course), syntax highlighting, and a VS Code
guide.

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

## Saving progress

Progress is stored in the browser with `localStorage`, separately per course:

- `jfz-progress-javascript` / `jfz-progress-python` — completed lesson ids;
- `jfz-last-javascript` / `jfz-last-python` — the last lesson opened;
- `jfz-theme` — light or dark theme;
- `jfz-dock-code-javascript` / `jfz-dock-code-python` — quick-code drafts;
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
assets/vendor/         bundled Skulpt (Python), MIT licence
content/test.html      JavaScript test
content/beginner/      JavaScript Beginner (14)
content/medium/        JavaScript Medium (14)
content/complex/       JavaScript Complex (11)
content/python/        Python Beginner (14) and test.html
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

## Python in the browser

Python code boxes use [Skulpt](https://skulpt.org), a Python interpreter written
in JavaScript, bundled in `assets/vendor/` under the MIT licence. It is only
loaded on Python course pages. It covers normal beginner code (types, loops,
lists, dicts, functions, classes, exceptions); it does not provide `input()`,
file access, or the wider package ecosystem — those need a real Python install.
