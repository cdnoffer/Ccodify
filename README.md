# Code from Zero

An offline, static course that teaches programming from zero, starting with
JavaScript. It has 39 lessons across three levels, runnable code boxes,
exercises with answers, a floating quick-code editor, and a VS Code guide.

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

Progress is stored in the browser with `localStorage`:

- `jfz-progress` — completed lesson ids;
- `jfz-last` — the last lesson opened;
- `jfz-theme` — light or dark theme;
- `jfz-dock-code` — the draft in the floating code box.

This survives reloads and restarts without a backend. It is specific to one
browser and one site address, and clearing site data resets it. The home page
shows a **Continue learning** card when there is saved activity.

## Structure

```
index.html            landing page, roadmap, progress and resume
assets/css/styles.css  all styling and both themes
assets/js/lessons.js   course data: titles, files, guides
assets/js/app.js       sidebar, search, progress, code runner, quick-code box
content/beginner/      14 lessons
content/medium/        14 lessons
content/complex/       11 lessons
content/guides/        VS Code guide
```

To add or rename a lesson, create or edit its HTML file and update its entry in
`assets/js/lessons.js`.
