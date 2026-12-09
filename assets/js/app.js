/*
 * Code from Zero - shared page behaviour.
 *
 * Works on landing pages and lesson pages. Everything is guarded so a page
 * missing a feature (for example no sidebar on the landing page) still works.
 *
 * Requires lessons.js to be loaded first.
 */
(function () {
  'use strict';

  var ROOT = (document.body && document.body.dataset.root) || '';
  var THEME_KEY = 'jfz-theme';
  var PROGRESS_KEY = 'jfz-progress';
  var LAST_KEY = 'jfz-last';
  var COURSE = window.COURSE || [];

  /* ------------------------------------------------------------------ */
  /* Theme                                                              */
  /* ------------------------------------------------------------------ */

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.theme-toggle').forEach(function (btn) {
      btn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
      btn.setAttribute('title', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }

  function initTheme() {
    applyTheme(currentTheme());
    document.querySelectorAll('.theme-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
        applyTheme(next);
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Progress (localStorage only)                                       */
  /* ------------------------------------------------------------------ */

  function getProgress() {
    try {
      var raw = localStorage.getItem(PROGRESS_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function setProgress(list) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  function availableLessons() {
    var out = [];
    COURSE.forEach(function (section) {
      section.lessons.forEach(function (lesson) {
        if (lesson.available) {
          out.push({
            id: lesson.id,
            title: lesson.title,
            file: lesson.file,
            sectionKey: section.key,
            sectionName: section.name
          });
        }
      });
    });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Page shell (sidebar, backdrop, menu button)                        */
  /* ------------------------------------------------------------------ */

  /*
   * Older pages carry the sidebar in their HTML; new pages only contain the
   * lesson itself. Create whatever is missing so both styles work.
   */
  function buildShell() {
    var layout = document.querySelector('.layout');
    if (!layout) return;

    if (!document.getElementById('sidebar')) {
      var aside = document.createElement('aside');
      aside.className = 'sidebar';
      aside.id = 'sidebar';
      aside.innerHTML =
        '<div class="sidebar-head">' +
          '<a class="brand" href="' + ROOT + 'index.html">' +
            '<span class="brand-mark" aria-hidden="true">&lt;/&gt;</span><span>Code from Zero</span>' +
          '</a>' +
          '<button class="icon-btn theme-toggle" type="button" aria-label="Switch theme">' +
            '<span class="icon-sun" aria-hidden="true">\u2600</span>' +
            '<span class="icon-moon" aria-hidden="true">\u263e</span>' +
          '</button>' +
        '</div>' +
        '<label class="search">' +
          '<span class="search-icon" aria-hidden="true">\u2315</span>' +
          '<input type="search" id="lesson-search" placeholder="Filter lessons" aria-label="Filter lessons">' +
        '</label>' +
        '<nav class="lesson-nav" id="lesson-nav" aria-label="Lessons"></nav>' +
        '<div class="sidebar-foot"><p class="muted small">39 lessons \u00b7 works offline</p></div>';
      layout.insertBefore(aside, layout.firstChild);
    }

    if (!document.getElementById('backdrop')) {
      var backdrop = document.createElement('div');
      backdrop.className = 'backdrop';
      backdrop.id = 'backdrop';
      document.body.appendChild(backdrop);
    }

    if (!document.getElementById('menu-btn')) {
      var menu = document.createElement('button');
      menu.className = 'menu-btn';
      menu.id = 'menu-btn';
      menu.type = 'button';
      menu.setAttribute('aria-label', 'Open navigation');
      menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-controls', 'sidebar');
      menu.textContent = '\u2630';
      document.body.appendChild(menu);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Sidebar                                                            */
  /* ------------------------------------------------------------------ */

  function lessonHref(sectionKey, file) {
    return ROOT + 'content/' + sectionKey + '/' + file;
  }

  function buildSidebar() {
    var nav = document.getElementById('lesson-nav');
    if (!nav) return;

    var current = document.body.dataset.lesson || '';

    COURSE.forEach(function (section) {
      var group = document.createElement('section');
      group.className = 'nav-group';

      var heading = document.createElement('h2');
      heading.className = 'nav-level';
      heading.innerHTML = '<span class="badge badge-' + section.key + '">' + section.name + '</span>';
      group.appendChild(heading);

      var list = document.createElement('ul');
      list.className = 'nav-list';

      section.lessons.forEach(function (lesson) {
        var item = document.createElement('li');
        var label = document.createElement('span');
        label.className = 'nav-title';
        label.textContent = lesson.title;

        if (lesson.available) {
          var link = document.createElement('a');
          link.className = 'nav-item' + (lesson.id === current ? ' active' : '');
          link.dataset.lesson = lesson.id;
          link.href = lessonHref(section.key, lesson.file);
          link.appendChild(label);
          if (lesson.id === current) link.setAttribute('aria-current', 'page');
          item.appendChild(link);
        } else {
          var soon = document.createElement('span');
          soon.className = 'nav-soon';
          soon.title = 'Coming soon';
          soon.appendChild(label);
          item.appendChild(soon);
        }

        list.appendChild(item);
      });

      group.appendChild(list);
      nav.appendChild(group);
    });

    var guides = window.GUIDES || [];
    if (guides.length) {
      var guideGroup = document.createElement('section');
      guideGroup.className = 'nav-group';

      var guideHeading = document.createElement('h2');
      guideHeading.className = 'nav-level';
      guideHeading.innerHTML = '<span class="badge badge-guide">Guide</span>';
      guideGroup.appendChild(guideHeading);

      var guideList = document.createElement('ul');
      guideList.className = 'nav-list';
      var here = location.pathname.replace(/\\/g, '/');

      guides.forEach(function (guide) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.className = 'nav-item';
        link.href = ROOT + guide.href;
        link.textContent = guide.title;

        if (here.indexOf('/' + guide.href) !== -1) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }

        item.appendChild(link);
        guideList.appendChild(item);
      });

      guideGroup.appendChild(guideList);
      nav.appendChild(guideGroup);
    }
  }

  function initSearch() {
    var input = document.getElementById('lesson-search');
    if (!input) return;

    input.addEventListener('input', function () {
      var query = input.value.trim().toLowerCase();

      document.querySelectorAll('.nav-group').forEach(function (group) {
        var visible = 0;
        group.querySelectorAll('.nav-item, .nav-soon').forEach(function (item) {
          var match = !query || item.textContent.toLowerCase().indexOf(query) !== -1;
          item.parentElement.classList.toggle('hidden', !match);
          if (match) visible += 1;
        });
        group.classList.toggle('hidden', Boolean(query) && visible === 0);
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Mark lesson complete                                               */
  /* ------------------------------------------------------------------ */

  function refreshProgressUI() {
    var progress = getProgress();

    document.querySelectorAll('.nav-item').forEach(function (link) {
      link.classList.toggle('done', progress.indexOf(link.dataset.lesson) !== -1);
    });

    var button = document.getElementById('mark-complete');
    var lessonId = document.body.dataset.lesson;
    if (button && lessonId) {
      var done = progress.indexOf(lessonId) !== -1;
      button.classList.toggle('is-done', done);
      button.textContent = done ? '\u2713 Completed' : 'Mark as complete';
      button.setAttribute('aria-pressed', done ? 'true' : 'false');
    }

    var bar = document.getElementById('progress-bar');
    var text = document.getElementById('progress-text');
    if (bar || text) {
      var available = availableLessons();
      var doneCount = available.filter(function (lesson) {
        return progress.indexOf(lesson.id) !== -1;
      }).length;

      if (bar) {
        var percent = available.length ? Math.round((doneCount / available.length) * 100) : 0;
        bar.style.width = percent + '%';
        if (bar.parentElement) {
          bar.parentElement.setAttribute('aria-valuenow', String(percent));
          bar.parentElement.setAttribute('aria-valuemin', '0');
          bar.parentElement.setAttribute('aria-valuemax', '100');
        }
      }
      if (text) {
        text.textContent = doneCount + ' of ' + available.length + ' available lessons completed';
      }
    }
  }

  /* Remember the last lesson opened so the home page can offer to resume. */
  function rememberLastLesson() {
    var lessonId = document.body.dataset.lesson;
    if (!lessonId) return;
    try { localStorage.setItem(LAST_KEY, lessonId); } catch (e) { /* ignore */ }
  }

  /* Home page: show "Continue learning" when there is saved activity. */
  function initHomeProgress() {
    var resume = document.getElementById('resume');
    if (!resume) return;

    var progress = getProgress();
    var lastId = null;
    try { lastId = localStorage.getItem(LAST_KEY); } catch (e) { /* ignore */ }

    if (!progress.length && !lastId) return;

    var list = availableLessons();
    if (!list.length) return;

    var chosen = null;
    var i;

    for (i = 0; i < list.length; i++) {
      if (list[i].id === lastId) {
        chosen = list[i];
        break;
      }
    }

    if (!chosen) {
      for (i = 0; i < list.length; i++) {
        if (progress.indexOf(list[i].id) === -1) {
          chosen = list[i];
          break;
        }
      }
    }

    if (!chosen) chosen = list[list.length - 1];

    var title = document.getElementById('resume-title');
    var link = document.getElementById('resume-link');
    if (!title || !link) return;

    title.textContent = chosen.title;
    link.href = lessonHref(chosen.sectionKey, chosen.file);
    link.textContent = progress.indexOf(chosen.id) === -1 ? 'Continue \u2192' : 'Review \u2192';

    var hero = document.getElementById('hero-start');
    if (hero) {
      hero.textContent = 'Continue learning \u2192';
      hero.href = link.href;
    }

    resume.hidden = false;
  }

  function initMarkComplete() {
    var button = document.getElementById('mark-complete');
    var lessonId = document.body.dataset.lesson;
    if (!button || !lessonId) return;

    button.addEventListener('click', function () {
      var progress = getProgress();
      var index = progress.indexOf(lessonId);
      if (index === -1) {
        progress.push(lessonId);
      } else {
        progress.splice(index, 1);
      }
      setProgress(progress);
      refreshProgressUI();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Previous / next links                                              */
  /* ------------------------------------------------------------------ */

  function renderPager() {
    var pager = document.getElementById('pager');
    var lessonId = document.body.dataset.lesson;
    if (!pager || !lessonId) return;

    var list = availableLessons();
    var index = -1;
    list.forEach(function (lesson, i) {
      if (lesson.id === lessonId) index = i;
    });

    if (index === -1) {
      pager.hidden = true;
      return;
    }

    var prev = list[index - 1];
    var next = list[index + 1];
    var html = '';

    html += prev
      ? '<a class="pager-link prev" href="' + lessonHref(prev.sectionKey, prev.file) + '">' +
        '<span class="pager-label">\u2190 Previous</span>' +
        '<span class="pager-title">' + prev.title + '</span></a>'
      : '<span class="pager-spacer"></span>';

    html += next
      ? '<a class="pager-link next" href="' + lessonHref(next.sectionKey, next.file) + '">' +
        '<span class="pager-label">Next \u2192</span>' +
        '<span class="pager-title">' + next.title + '</span></a>'
      : '<span class="pager-spacer"></span>';

    pager.innerHTML = html;
  }

  /* ------------------------------------------------------------------ */
  /* Syntax highlighting (hand-written, no libraries)                   */
  /* ------------------------------------------------------------------ */

  var KEYWORDS = ('as async await break case catch class const continue debugger default ' +
    'delete do else export extends finally for from function get if import in instanceof let ' +
    'new of return set static super switch this throw try typeof var void while with yield ' +
    'true false null undefined NaN Infinity').split(' ');

  var keywordSet = {};
  KEYWORDS.forEach(function (word) { keywordSet[word] = true; });

  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightJavaScript(source) {
    var pattern = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|@[A-Za-z_$][\w$]*|\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)[nN]?\b|\b[A-Za-z_$][\w$]*\b/g;

    var out = '';
    var last = 0;
    var match;

    while ((match = pattern.exec(source)) !== null) {
      out += escapeHtml(source.slice(last, match.index));
      var token = match[0];
      var className = '';

      if (token.indexOf('//') === 0 || token.indexOf('/*') === 0) {
        className = 'tok-com';
      } else if (token.charAt(0) === '"' || token.charAt(0) === "'" || token.charAt(0) === '`') {
        className = 'tok-str';
      } else if (token.charAt(0) === '@') {
        className = 'tok-ann';
      } else if (/^(?:\d|0[xX]|0[bB]|0[oO])/.test(token)) {
        className = 'tok-num';
      } else if (keywordSet[token]) {
        className = 'tok-kw';
      } else if (/^[A-Z]/.test(token)) {
        className = 'tok-type';
      } else {
        var rest = source.slice(match.index + token.length);
        if (/^\s*\(/.test(rest)) className = 'tok-fn';
      }

      out += className
        ? '<span class="' + className + '">' + escapeHtml(token) + '</span>'
        : escapeHtml(token);

      last = match.index + token.length;
    }

    out += escapeHtml(source.slice(last));
    return out;
  }

  function highlightHtml(source) {
    var pattern = /<!--[\s\S]*?-->|<\/?[A-Za-z][\w-]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b[A-Za-z_:][\w:.-]*(?=\s*=)|&#?\w+;/g;

    var out = '';
    var last = 0;
    var match;

    while ((match = pattern.exec(source)) !== null) {
      out += escapeHtml(source.slice(last, match.index));
      var token = match[0];
      var className = '';

      if (token.indexOf('<!--') === 0) {
        className = 'tok-com';
      } else if (token.charAt(0) === '<') {
        className = 'tok-kw';
      } else if (token.charAt(0) === '"' || token.charAt(0) === "'") {
        className = 'tok-str';
      } else if (token.charAt(0) === '&') {
        className = 'tok-num';
      } else {
        className = 'tok-type';
      }

      out += '<span class="' + className + '">' + escapeHtml(token) + '</span>';
      last = match.index + token.length;
    }

    out += escapeHtml(source.slice(last));
    return out;
  }

  function highlightCode() {
    document.querySelectorAll('pre code.language-javascript').forEach(function (code) {
      code.innerHTML = highlightJavaScript(code.textContent);
    });
    document.querySelectorAll('pre code.language-html').forEach(function (code) {
      code.innerHTML = highlightHtml(code.textContent);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Copy buttons                                                       */
  /* ------------------------------------------------------------------ */

  function flashButton(button, message) {
    var original = button.dataset.label || button.textContent;
    button.dataset.label = original;
    button.textContent = message;
    button.classList.add('is-flashing');
    window.setTimeout(function () {
      button.textContent = button.dataset.label;
      button.classList.remove('is-flashing');
    }, 1400);
  }

  function copyText(text, button) {
    function fallback() {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        flashButton(button, 'Copied');
      } catch (e) {
        flashButton(button, 'Press Ctrl+C');
      }
      document.body.removeChild(area);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        flashButton(button, 'Copied');
      }, fallback);
    } else {
      fallback();
    }
  }

  function initCopyButtons() {
    document.querySelectorAll('pre.code-block').forEach(function (pre) {
      var wrap = document.createElement('div');
      wrap.className = 'code-wrap';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'code-copy';
      button.textContent = 'Copy';
      button.setAttribute('aria-label', 'Copy code to clipboard');
      button.addEventListener('click', function () {
        copyText(pre.innerText, button);
      });

      wrap.appendChild(button);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Runnable code playground                                           */
  /* ------------------------------------------------------------------ */

  /*
   * User code never runs in this page. It is posted to a hidden iframe with
   * sandbox="allow-scripts", which accepts the code, runs it with
   * new Function(), and posts console output back. The iframe has an opaque
   * origin, so it cannot touch the course page or localStorage.
   */
  var RUNNER_HTML = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>' +
    'var send = function (type, text) { parent.postMessage({ jfz: true, type: type, text: text }, "*"); };' +
    'var fmt = function (value) {' +
    '  try {' +
    '    if (typeof value === "string") return value;' +
    '    if (value instanceof Error) return value.name + ": " + value.message;' +
    '    if (typeof value === "object" && value !== null) return JSON.stringify(value);' +
    '    return String(value);' +
    '  } catch (e) { return String(value); }' +
    '};' +
    '["log", "info", "warn", "error"].forEach(function (name) {' +
    '  console[name] = function () {' +
    '    send("out", Array.prototype.map.call(arguments, fmt).join(" "));' +
    '  };' +
    '});' +
    'window.addEventListener("error", function (event) { send("error", event.message); });' +
    'window.addEventListener("message", function (event) {' +
    '  var data = event.data || {};' +
    '  if (data.type !== "jfz-run") return;' +
    '  try { new Function(data.code)(); }' +
    '  catch (err) { send("error", err.name + ": " + err.message); }' +
    '  send("done");' +
    '});' +
    '</scr' + 'ipt></body></html>';

  /*
   * A textarea cannot colour its own text. Keep the textarea for typing and
   * place a highlighted copy of its value behind it. The textarea's text is
   * transparent, so only the coloured copy is visible; the caret stays real.
   */
  function createHighlightedEditor(textarea) {
    var wrap = document.createElement('div');
    wrap.className = 'code-editor';

    var pre = document.createElement('pre');
    pre.className = 'code-editor-highlight';
    pre.setAttribute('aria-hidden', 'true');
    var code = document.createElement('code');
    pre.appendChild(code);

    textarea.parentNode.insertBefore(wrap, textarea);
    wrap.appendChild(pre);
    wrap.appendChild(textarea);

    function render() {
      code.innerHTML = highlightJavaScript(textarea.value);
      pre.scrollTop = textarea.scrollTop;
      pre.scrollLeft = textarea.scrollLeft;
    }

    textarea.addEventListener('input', render);
    textarea.addEventListener('scroll', function () {
      pre.scrollTop = textarea.scrollTop;
      pre.scrollLeft = textarea.scrollLeft;
    });

    render();
    return render;
  }

  function initPlaygrounds() {
    var boxes = document.querySelectorAll('.playground');
    if (!boxes.length) return;

    boxes.forEach(function (box) {
      var editor = box.querySelector('.playground-code');
      var output = box.querySelector('.playground-output');
      var runButton = box.querySelector('.playground-run');
      var resetButton = box.querySelector('.playground-reset');
      if (!editor || !output || !runButton) return;

      var renderEditor = createHighlightedEditor(editor);
      var initial = editor.value;
      var ready = false;
      var pending = null;

      var frame = document.createElement('iframe');
      frame.className = 'playground-frame';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('title', 'Sandboxed code runner');
      frame.setAttribute('aria-hidden', 'true');
      frame.srcdoc = RUNNER_HTML;
      box.appendChild(frame);

      function placeholder() {
        output.innerHTML = '';
        output.dataset.placeholder = 'true';
        var line = document.createElement('div');
        line.className = 'playground-line is-muted';
        line.textContent = 'Output appears here.';
        output.appendChild(line);
      }

      function print(text, isError) {
        if (output.dataset.placeholder === 'true') {
          output.innerHTML = '';
          output.dataset.placeholder = 'false';
        }
        var line = document.createElement('div');
        line.className = 'playground-line' + (isError ? ' is-error' : '');
        line.textContent = text === '' ? ' ' : text;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
      }

      function run() {
        placeholder();
        if (!ready) {
          pending = editor.value;
          return;
        }
        frame.contentWindow.postMessage({ type: 'jfz-run', code: editor.value }, '*');
      }

      frame.addEventListener('load', function () {
        ready = true;
        if (pending !== null) {
          frame.contentWindow.postMessage({ type: 'jfz-run', code: pending }, '*');
          pending = null;
        }
      });

      window.addEventListener('message', function (event) {
        if (event.source !== frame.contentWindow) return;
        var data = event.data || {};
        if (!data.jfz) return;
        if (data.type === 'out') print(data.text, false);
        else if (data.type === 'error') print(data.text, true);
      });

      runButton.addEventListener('click', run);

      if (resetButton) {
        resetButton.addEventListener('click', function () {
          editor.value = initial;
          renderEditor();
          placeholder();
          editor.focus();
        });
      }

      editor.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          run();
        }
      });

      placeholder();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Floating quick-code box                                            */
  /* ------------------------------------------------------------------ */

  var DOCK_CODE_KEY = 'jfz-dock-code';
  var DOCK_DEFAULT = '// Quick code box — runs offline in the page\n' +
    'console.log("Hello from the code box!");\n\n' +
    'const answer = 6 * 7;\n' +
    'console.log(`Six times seven is ${answer}`);\n';

  function buildCodeDock() {
    if (document.getElementById('code-dock-panel')) return;

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'code-dock-toggle';
    toggle.className = 'icon-btn code-dock-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'code-dock-panel');
    toggle.setAttribute('aria-label', 'Open code box');
    toggle.setAttribute('title', 'Open code box');
    toggle.innerHTML = '<span class="code-dock-icon" aria-hidden="true">&lt;/&gt;</span>';

    var panel = document.createElement('section');
    panel.id = 'code-dock-panel';
    panel.className = 'code-dock-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Quick code box');
    panel.innerHTML =
      '<div class="playground">' +
        '<div class="playground-head">' +
          '<span>Quick code</span>' +
          '<span class="playground-hint">Ctrl + Enter to run</span>' +
          '<button type="button" class="code-dock-close" aria-label="Close code box">&times;</button>' +
        '</div>' +
        '<textarea class="playground-code" spellcheck="false" aria-label="Quick code editor"></textarea>' +
        '<div class="playground-actions">' +
          '<button class="btn btn-primary btn-sm playground-run" type="button">Run</button>' +
          '<button class="btn btn-ghost btn-sm playground-reset" type="button">Reset</button>' +
        '</div>' +
        '<div class="playground-output" aria-live="polite"></div>' +
      '</div>';

    var editor = panel.querySelector('.playground-code');
    var saved = null;
    try { saved = localStorage.getItem(DOCK_CODE_KEY); } catch (e) { /* ignore */ }
    editor.value = saved || DOCK_DEFAULT;

    var actions = document.querySelector('.topbar-actions');
    if (actions) {
      toggle.classList.add('in-header');
      actions.appendChild(toggle);
    } else {
      toggle.classList.add('is-floating');
      document.body.appendChild(toggle);
    }

    document.body.appendChild(panel);
  }

  function initCodeDock() {
    var toggle = document.getElementById('code-dock-toggle');
    var panel = document.getElementById('code-dock-panel');
    if (!toggle || !panel) return;

    var editor = panel.querySelector('.playground-code');
    var close = panel.querySelector('.code-dock-close');

    function setOpen(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close code box' : 'Open code box');
      toggle.setAttribute('title', open ? 'Close code box' : 'Open code box');

      if (open) {
        editor.focus();
        editor.setSelectionRange(editor.value.length, editor.value.length);
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(panel.hidden);
    });

    if (close) {
      close.addEventListener('click', function () {
        setOpen(false);
        toggle.focus();
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !panel.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });

    editor.addEventListener('input', function () {
      try { localStorage.setItem(DOCK_CODE_KEY, editor.value); } catch (e) { /* ignore */ }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Mobile navigation                                                  */
  /* ------------------------------------------------------------------ */

  function initNav() {
    var menuButton = document.getElementById('menu-btn');
    var backdrop = document.getElementById('backdrop');
    if (!menuButton) return;

    function setOpen(open) {
      document.body.classList.toggle('nav-open', open);
      menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    }

    menuButton.addEventListener('click', function () {
      setOpen(!document.body.classList.contains('nav-open'));
    });

    if (backdrop) {
      backdrop.addEventListener('click', function () { setOpen(false); });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setOpen(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Start                                                              */
  /* ------------------------------------------------------------------ */

  function init() {
    buildShell();
    buildCodeDock();
    initTheme();
    buildSidebar();
    initSearch();
    initMarkComplete();
    renderPager();
    highlightCode();
    initCopyButtons();
    initPlaygrounds();
    initCodeDock();
    initNav();
    rememberLastLesson();
    refreshProgressUI();
    initHomeProgress();

    // Keep another tab's progress in sync without a backend.
    window.addEventListener('storage', function (event) {
      if (event.key === PROGRESS_KEY || event.key === LAST_KEY) {
        refreshProgressUI();
        initHomeProgress();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
