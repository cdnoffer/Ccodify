/*
 * Code from Zero - shared page behaviour.
 *
 * Works for every course page, the landing page, and the guide. Everything is
 * guarded so a page missing a feature simply skips it.
 *
 * Requires lessons.js to be loaded first.
 */
(function () {
  'use strict';

  var ROOT = (document.body && document.body.dataset.root) || '';
  var THEME_KEY = 'jfz-theme';
  var COURSES = window.COURSES || [];
  var GUIDES = window.GUIDES || [];

  var LEGACY_PROGRESS = 'jfz-progress';
  var LEGACY_LAST = 'jfz-last';
  var LEGACY_DOCK = 'jfz-dock-code';

  /* ------------------------------------------------------------------ */
  /* Course helpers                                                     */
  /* ------------------------------------------------------------------ */

  function findCourse(id) {
    for (var i = 0; i < COURSES.length; i++) {
      if (COURSES[i].id === id) return COURSES[i];
    }
    return null;
  }

  function currentCourse() {
    return findCourse(document.body.dataset.course || '');
  }

  function isPython(course) {
    return Boolean(course) && course.id === 'python';
  }

  function lessonHref(course, sectionKey, file) {
    return ROOT + (course.base || 'content') + '/' + sectionKey + '/' + file;
  }

  function availableLessons(course) {
    var out = [];
    course.levels.forEach(function (section) {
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

  function findLesson(course, id) {
    var list = availableLessons(course);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function courseStartHref(course) {
    var list = availableLessons(course);
    if (!list.length) return ROOT + 'index.html';

    var chosen = findLesson(course, getLast(course)) || list[0];
    return lessonHref(course, chosen.sectionKey, chosen.file);
  }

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
  /* Progress (one ledger per course)                                   */
  /* ------------------------------------------------------------------ */

  function progressKey(course) { return 'jfz-progress-' + course.id; }
  function lastKey(course) { return 'jfz-last-' + course.id; }
  function dockKey(lang) { return 'jfz-dock-code-' + lang; }

  function parseIds(raw) {
    try {
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function getProgress(course) {
    try {
      var key = progressKey(course);
      var raw = localStorage.getItem(key);

      // Earlier versions stored one shared ledger. Copy it to JavaScript once.
      if (!raw && course.id === 'javascript') {
        var legacy = localStorage.getItem(LEGACY_PROGRESS);
        if (legacy) {
          localStorage.setItem(key, legacy);
          raw = legacy;
        }
      }

      return parseIds(raw);
    } catch (e) {
      return [];
    }
  }

  function setProgress(course, list) {
    try { localStorage.setItem(progressKey(course), JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  function getLast(course) {
    try {
      var value = localStorage.getItem(lastKey(course));

      if (!value && course.id === 'javascript') {
        var legacy = localStorage.getItem(LEGACY_LAST);
        if (legacy) {
          localStorage.setItem(lastKey(course), legacy);
          value = legacy;
        }
      }

      return value;
    } catch (e) {
      return null;
    }
  }

  function setLast(course, lessonId) {
    try { localStorage.setItem(lastKey(course), lessonId); } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------ */
  /* Page shell (sidebar, backdrop, menu button)                        */
  /* ------------------------------------------------------------------ */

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
        '<div class="sidebar-foot"><p class="muted small">6 courses \u00b7 works offline</p></div>';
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

  function buildSidebar() {
    var nav = document.getElementById('lesson-nav');
    if (!nav) return;

    var course = currentCourse();
    var current = document.body.dataset.lesson || '';

    var sidebar = document.getElementById('sidebar');
    var switcher = document.getElementById('course-switch');

    if (sidebar && !switcher) {
      switcher = document.createElement('div');
      switcher.id = 'course-switch';
      switcher.className = 'course-switch';

      var search = sidebar.querySelector('.search');
      if (search) {
        search.insertAdjacentElement('afterend', switcher);
      } else {
        sidebar.insertBefore(switcher, nav);
      }
    }

    if (switcher) {
      switcher.innerHTML = '';
      COURSES.forEach(function (item) {
        var link = document.createElement('a');
        link.className = 'course-tab' + (course && item.id === course.id ? ' active' : '');
        link.href = courseStartHref(item);
        link.textContent = item.name;
        if (course && item.id === course.id) link.setAttribute('aria-current', 'page');
        switcher.appendChild(link);
      });
    }

    if (course && course.test) {
      var testGroup = document.createElement('section');
      testGroup.className = 'nav-group';

      var testHeading = document.createElement('h2');
      testHeading.className = 'nav-level';
      testHeading.innerHTML = '<span class="badge badge-test">Test</span>';
      testGroup.appendChild(testHeading);

      var testList = document.createElement('ul');
      testList.className = 'nav-list';
      var testItem = document.createElement('li');
      var testLink = document.createElement('a');
      var onTest = document.body.dataset.quiz === course.id;
      testLink.className = 'nav-item' + (onTest ? ' active' : '');
      testLink.href = ROOT + course.base + '/' + course.test.file;
      testLink.textContent = course.test.title;
      if (onTest) testLink.setAttribute('aria-current', 'page');
      testItem.appendChild(testLink);
      testList.appendChild(testItem);
      testGroup.appendChild(testList);
      nav.appendChild(testGroup);
    }

    if (course) {
      course.levels.forEach(function (section) {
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
            link.href = lessonHref(course, section.key, lesson.file);
            link.appendChild(label);
            if (lesson.id === current) link.setAttribute('aria-current', 'page');
            item.appendChild(link);
          } else {
            var soon = document.createElement('span');
            soon.className = 'nav-soon';
            soon.title = 'Planned';
            soon.appendChild(label);
            item.appendChild(soon);
          }

          list.appendChild(item);
        });

        group.appendChild(list);
        nav.appendChild(group);
      });
    }

    if (GUIDES.length) {
      var guideGroup = document.createElement('section');
      guideGroup.className = 'nav-group';

      var guideHeading = document.createElement('h2');
      guideHeading.className = 'nav-level';
      guideHeading.innerHTML = '<span class="badge badge-guide">Guide</span>';
      guideGroup.appendChild(guideHeading);

      var guideList = document.createElement('ul');
      guideList.className = 'nav-list';
      var here = location.pathname.replace(/\\/g, '/');

      GUIDES.forEach(function (guide) {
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
    var course = currentCourse();
    if (!course) return;

    var progress = getProgress(course);

    document.querySelectorAll('.nav-item').forEach(function (link) {
      if (!link.dataset.lesson) return;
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
  }

  function initMarkComplete() {
    var button = document.getElementById('mark-complete');
    var lessonId = document.body.dataset.lesson;
    var course = currentCourse();
    if (!button || !lessonId || !course) return;

    button.addEventListener('click', function () {
      var progress = getProgress(course);
      var index = progress.indexOf(lessonId);

      if (index === -1) {
        progress.push(lessonId);
      } else {
        progress.splice(index, 1);
      }

      setProgress(course, progress);
      refreshProgressUI();
    });
  }

  function rememberLastLesson() {
    var course = currentCourse();
    var lessonId = document.body.dataset.lesson;
    if (course && lessonId) setLast(course, lessonId);
  }

  /* ------------------------------------------------------------------ */
  /* Previous / next links                                              */
  /* ------------------------------------------------------------------ */

  function renderPager() {
    var pager = document.getElementById('pager');
    var lessonId = document.body.dataset.lesson;
    var course = currentCourse();
    if (!pager || !lessonId || !course) return;

    var list = availableLessons(course);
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
      ? '<a class="pager-link prev" href="' + lessonHref(course, prev.sectionKey, prev.file) + '">' +
        '<span class="pager-label">\u2190 Previous</span>' +
        '<span class="pager-title">' + prev.title + '</span></a>'
      : '<span class="pager-spacer"></span>';

    html += next
      ? '<a class="pager-link next" href="' + lessonHref(course, next.sectionKey, next.file) + '">' +
        '<span class="pager-label">Next \u2192</span>' +
        '<span class="pager-title">' + next.title + '</span></a>'
      : '<span class="pager-spacer"></span>';

    pager.innerHTML = html;
  }

  /* ------------------------------------------------------------------ */
  /* Syntax highlighting                                                */
  /* ------------------------------------------------------------------ */

  var JS_KEYWORDS = ('as async await break case catch class const continue debugger default ' +
    'delete do else export extends finally for from function get if import in instanceof let ' +
    'new of return set static super switch this throw try typeof var void while with yield ' +
    'true false null undefined NaN Infinity').split(' ');

  var PY_KEYWORDS = ('False None True and as assert async await break class continue def del ' +
    'elif else except finally for from global if import in is lambda nonlocal not or pass ' +
    'raise return try while with yield').split(' ');

  var PY_BUILTINS = ('abs all any bin bool chr dict enumerate filter float format frozenset getattr ' +
    'hasattr hash help hex id input int isinstance iter len list map max min next object open ord ' +
    'pow print range repr reversed round set setattr slice sorted str sum tuple type zip').split(' ');

  function makeSet(words) {
    var set = {};
    words.forEach(function (word) { set[word] = true; });
    return set;
  }

  var jsKeywordSet = makeSet(JS_KEYWORDS);
  var pyKeywordSet = makeSet(PY_KEYWORDS);
  var pyBuiltinSet = makeSet(PY_BUILTINS);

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
      } else if (jsKeywordSet[token]) {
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

  function highlightPython(source) {
    var pattern = /'''[\s\S]*?'''|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*|@[A-Za-z_]\w*|\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)[jJ]?\b|\b[A-Za-z_]\w*\b/g;

    var out = '';
    var last = 0;
    var match;

    while ((match = pattern.exec(source)) !== null) {
      out += escapeHtml(source.slice(last, match.index));
      var token = match[0];
      var className = '';

      if (token.charAt(0) === '#') {
        className = 'tok-com';
      } else if (token.charAt(0) === '"' || token.charAt(0) === "'") {
        className = 'tok-str';
      } else if (token.charAt(0) === '@') {
        className = 'tok-ann';
      } else if (/^(?:\d|0[xX]|0[bB]|0[oO])/.test(token)) {
        className = 'tok-num';
      } else if (pyKeywordSet[token]) {
        className = 'tok-kw';
      } else if (pyBuiltinSet[token]) {
        className = 'tok-fn';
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

  function highlightCss(source) {
    var pattern = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z-]+|#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|vmin|vmax|s|ms|deg|fr)?\b|[A-Za-z-]+(?=\s*:)/g;

    var out = '';
    var last = 0;
    var match;

    while ((match = pattern.exec(source)) !== null) {
      out += escapeHtml(source.slice(last, match.index));
      var token = match[0];
      var className = '';

      if (token.indexOf('/*') === 0) {
        className = 'tok-com';
      } else if (token.charAt(0) === '"' || token.charAt(0) === "'") {
        className = 'tok-str';
      } else if (token.charAt(0) === '@') {
        className = 'tok-kw';
      } else if (token.charAt(0) === '#' || /^\d/.test(token)) {
        className = 'tok-num';
      } else {
        className = 'tok-fn';
      }

      out += '<span class="' + className + '">' + escapeHtml(token) + '</span>';
      last = match.index + token.length;
    }

    out += escapeHtml(source.slice(last));
    return out;
  }

  function highlightSource(lang, source) {
    if (lang === 'python') return highlightPython(source);
    if (lang === 'html') return highlightHtml(source);
    if (lang === 'css') return highlightCss(source);
    return highlightJavaScript(source);
  }

  function highlightCode() {
    document.querySelectorAll('pre code.language-javascript').forEach(function (code) {
      code.innerHTML = highlightJavaScript(code.textContent);
    });
    document.querySelectorAll('pre code.language-html').forEach(function (code) {
      code.innerHTML = highlightHtml(code.textContent);
    });
    document.querySelectorAll('pre code.language-python').forEach(function (code) {
      code.innerHTML = highlightPython(code.textContent);
    });
    document.querySelectorAll('pre code.language-css').forEach(function (code) {
      code.innerHTML = highlightCss(code.textContent);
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
  /* Editors and playgrounds                                            */
  /* ------------------------------------------------------------------ */

  function createHighlightedEditor(textarea, lang) {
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
      var source = textarea.value;
      var html = highlightSource(lang, source);

      // A textarea shows a final trailing newline as an extra empty line,
      // while a <pre> does not. Mirror it so both layers have the same
      // height and scroll offsets (otherwise the caret looks one line off).
      if (source.slice(-1) === '\n') html += '\n';

      code.innerHTML = html;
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

  /* JS snippets run in a sandboxed iframe; Python runs through Skulpt. */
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

  var skulptPromise = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = function () { reject(new Error('Could not load ' + src)); };
      document.head.appendChild(script);
    });
  }

  function ensureSkulpt() {
    if (window.Sk && window.Sk.builtinFiles) return Promise.resolve();
    if (skulptPromise) return skulptPromise;

    skulptPromise = loadScript(ROOT + 'assets/vendor/skulpt.min.js')
      .then(function () {
        return loadScript(ROOT + 'assets/vendor/skulpt-stdlib.js');
      });

    return skulptPromise;
  }

  function runPython(code, appendOutput) {
    ensureSkulpt().then(function () {
      Sk.configure({
        output: function (text) { appendOutput(text, false); },
        read: function (file) {
          if (!Sk.builtinFiles || !Sk.builtinFiles.files[file]) {
            throw new Error('Missing Python library: ' + file);
          }
          return Sk.builtinFiles.files[file];
        },
        inputfun: function () {
          throw new Error('input() needs a terminal. The page box cannot wait for typing.');
        },
        __future__: Sk.python3
      });

      Sk.importMainWithBody('<stdin>', false, code, true);
    }).catch(function (error) {
      appendOutput(String(error && error.message ? error.message : error), true);
    });
  }

  var CSS_PREVIEW_HTML = '<main class="card">' +
    '<h1>Style me</h1>' +
    '<p class="intro">Edit the CSS, then press Run.</p>' +
    '<ul class="list"><li>First item</li><li>Second item</li></ul>' +
    '<button class="button">Click me</button>' +
    '</main>';

  function buildCssPreview(css, html) {
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
      (css || '') + '</style></head><body>' +
      (html || CSS_PREVIEW_HTML) + '</body></html>';
  }

  function buildHtmlPreview(code) {
    if (/<html[\s>]/i.test(code)) return code;
    return '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>' +
      code + '</body></html>';
  }

  function initPlaygrounds() {
    var course = currentCourse();
    var boxes = document.querySelectorAll('.playground');
    if (!boxes.length) return;

    boxes.forEach(function (box) {
      var editor = box.querySelector('.playground-code');
      var output = box.querySelector('.playground-output');
      var runButton = box.querySelector('.playground-run');
      var resetButton = box.querySelector('.playground-reset');
      if (!editor || !output || !runButton) return;

      // A box can name its language; otherwise the open course decides.
      var lang = box.dataset.lang || (course && course.id);
      if (!lang) return;
      var isPreview = lang === 'html' || lang === 'css';

      var renderEditor = createHighlightedEditor(editor, lang);
      var initial = editor.value;
      var ready = false;
      var pending = null;
      var frame = null;

      function placeholder() {
        output.innerHTML = '';
        output.classList.remove('is-preview');
        output.dataset.placeholder = 'true';
        var line = document.createElement('div');
        line.className = 'playground-line is-muted';
        line.textContent = isPreview ? 'Preview appears here.' : 'Output appears here.';
        output.appendChild(line);
      }

      function showPreview(code) {
        output.dataset.placeholder = 'false';
        output.innerHTML = '';
        output.classList.add('is-preview');

        var preview = document.createElement('iframe');
        preview.className = 'playground-preview';
        preview.setAttribute('sandbox', '');
        preview.setAttribute('title', 'Rendered preview');
        preview.srcdoc = lang === 'css'
          ? buildCssPreview(code, box.dataset.html)
          : buildHtmlPreview(code);
        output.appendChild(preview);
      }

      function appendOutput(text, isError) {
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

      if (lang === 'javascript') {
        frame = document.createElement('iframe');
        frame.className = 'playground-frame';
        frame.setAttribute('sandbox', 'allow-scripts');
        frame.setAttribute('title', 'Sandboxed code runner');
        frame.setAttribute('aria-hidden', 'true');
        frame.srcdoc = RUNNER_HTML;
        box.appendChild(frame);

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
          if (data.type === 'out') appendOutput(data.text, false);
          else if (data.type === 'error') appendOutput(data.text, true);
        });
      }

      function run() {
        if (isPreview) {
          showPreview(editor.value);
          return;
        }

        placeholder();

        if (lang === 'python') {
          if (!(window.Sk && window.Sk.builtinFiles) && output.dataset.placeholder === 'true' && output.firstChild) {
            output.firstChild.textContent = 'Loading Python\u2026';
          }
          runPython(editor.value, appendOutput);
          return;
        }

        if (!ready) {
          pending = editor.value;
          return;
        }

        frame.contentWindow.postMessage({ type: 'jfz-run', code: editor.value }, '*');
      }

      runButton.addEventListener('click', run);

      if (resetButton) {
        resetButton.addEventListener('click', function () {
          editor.value = initial;
          renderEditor();
          placeholder();
          if (box.hasAttribute('data-autorun')) run();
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

      if (box.hasAttribute('data-autorun')) {
        run();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Floating quick-code box (only on a course page)                    */
  /* ------------------------------------------------------------------ */

  var DOCK_DEFAULTS = {
    javascript: '// Quick code box \u2014 runs offline in the page\n' +
      'console.log("Hello from the code box!");\n\n' +
      'const answer = 6 * 7;\n' +
      'console.log(`Six times seven is ${answer}`);\n',
    python: '# Quick Python box \u2014 runs offline in the page\n' +
      'print("Hello from the Python box!")\n\n' +
      'for i in range(3):\n' +
      '    print("Python", i)\n',
    html: '<h1>Hello from the HTML box</h1>\n' +
      '<p>Edit the markup, then press Run.</p>\n\n' +
      '<ul>\n  <li>One</li>\n  <li>Two</li>\n</ul>\n',
    css: 'body {\n  font-family: system-ui, sans-serif;\n  padding: 16px;\n}\n\n' +
      'h1 {\n  color: #4f46e5;\n}\n\n' +
      '.card {\n  padding: 16px;\n  border-radius: 12px;\n  background: #f3f4f6;\n}\n'
  };

  var DOCK_NAMES = {
    javascript: 'JavaScript',
    python: 'Python',
    html: 'HTML',
    css: 'CSS'
  };

  function buildCodeDock() {
    var course = currentCourse();
    if (!course || course.id === 'projects' || course.id === 'cpp') return;
    if (!document.body.dataset.lesson || document.getElementById('code-dock-panel')) return;

    var lang = course.id;
    var title = 'Quick ' + (DOCK_NAMES[lang] || 'Code');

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
          '<span>' + title + '</span>' +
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
    var key = dockKey(lang);
    var saved = null;

    try {
      saved = localStorage.getItem(key);

      // Older versions stored one draft, from the JavaScript-only box.
      if (!saved && lang === 'javascript') {
        var legacy = localStorage.getItem(LEGACY_DOCK);
        if (legacy) {
          localStorage.setItem(key, legacy);
          saved = legacy;
        }
      }
    } catch (e) { /* ignore */ }

    editor.value = saved || DOCK_DEFAULTS[lang] || DOCK_DEFAULTS.javascript;

    var actions = document.querySelector('.topbar-actions');
    if (actions) {
      toggle.classList.add('in-header');
      actions.appendChild(toggle);
    } else {
      toggle.classList.add('is-floating');
      document.body.appendChild(toggle);
    }

    document.body.appendChild(panel);

    editor.addEventListener('input', function () {
      try { localStorage.setItem(key, editor.value); } catch (e) { /* ignore */ }
    });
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
        editor.scrollTop = editor.scrollHeight;
        editor.dispatchEvent(new Event('scroll'));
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
  }

  /* ------------------------------------------------------------------ */
  /* Home page course cards                                             */
  /* ------------------------------------------------------------------ */

  function initHomeCourses() {
    document.querySelectorAll('[data-course-card]').forEach(function (card) {
      var course = findCourse(card.dataset.courseCard);
      if (!course) return;

      var list = availableLessons(course);
      var progress = getProgress(course);
      var done = 0;

      list.forEach(function (lesson) {
        if (progress.indexOf(lesson.id) !== -1) done += 1;
      });

      var bar = card.querySelector('[data-course-bar]');
      var text = card.querySelector('[data-course-text]');
      var start = card.querySelector('[data-course-start]');

      if (bar) {
        bar.style.width = list.length ? Math.round((done / list.length) * 100) + '%' : '0%';
        bar.parentElement.setAttribute('aria-valuenow', String(done));
        bar.parentElement.setAttribute('aria-valuemax', String(list.length));
      }

      if (text) text.textContent = done + ' of ' + list.length + ' lessons completed';

      var chosen = findLesson(course, getLast(course));

      if (!chosen) {
        for (var i = 0; i < list.length; i++) {
          if (progress.indexOf(list[i].id) === -1) {
            chosen = list[i];
            break;
          }
        }
      }

      if (!chosen) chosen = list[list.length - 1];
      if (!start || !chosen) return;

      start.href = lessonHref(course, chosen.sectionKey, chosen.file);
      start.textContent = (done || getLast(course))
        ? 'Continue ' + course.name + ' \u2192'
        : 'Start ' + course.name + ' \u2192';
    });
  }

  /* ------------------------------------------------------------------ */
  /* Course test (quiz)                                                 */
  /* ------------------------------------------------------------------ */

  function initQuiz() {
    var quizId = document.body.dataset.quiz;
    var host = document.getElementById('quiz-questions');
    var bank = window.QUIZZES || {};
    if (!quizId || !host || !bank[quizId]) return;

    var questions = bank[quizId];
    var progressEl = document.getElementById('quiz-progress');
    var scoreEl = document.getElementById('quiz-score');
    var resultEl = document.getElementById('quiz-result');
    var checkBtn = document.getElementById('quiz-check');
    var resetBtn = document.getElementById('quiz-reset');
    var bestKey = 'jfz-quiz-' + quizId;
    var best = 0;

    try { best = Number(localStorage.getItem(bestKey)) || 0; } catch (e) { /* ignore */ }

    if (scoreEl) {
      scoreEl.textContent = best ? 'Best: ' + best + ' / ' + questions.length : 'Best: \u2014';
    }

    var cards = [];

    questions.forEach(function (item, index) {
      var fieldset = document.createElement('fieldset');
      fieldset.className = 'quiz-q';

      var legend = document.createElement('legend');
      legend.textContent = (index + 1) + '. ' + item.q;
      fieldset.appendChild(legend);

      item.options.forEach(function (option, optionIndex) {
        var label = document.createElement('label');
        label.className = 'quiz-option';

        var input = document.createElement('input');
        input.type = 'radio';
        input.name = 'quiz-q-' + index;
        input.value = String(optionIndex);

        var span = document.createElement('span');
        span.textContent = option;

        label.appendChild(input);
        label.appendChild(span);
        fieldset.appendChild(label);
      });

      var explain = document.createElement('p');
      explain.className = 'quiz-explain';
      explain.hidden = true;
      explain.textContent = item.why;
      fieldset.appendChild(explain);

      host.appendChild(fieldset);
      cards.push(fieldset);
    });

    function updateProgress() {
      var answered = 0;
      cards.forEach(function (card) {
        if (card.querySelector('input:checked')) answered += 1;
      });
      if (progressEl) progressEl.textContent = answered + ' of ' + questions.length + ' answered';
      return answered;
    }

    function clearFeedback() {
      cards.forEach(function (card) {
        card.classList.remove('is-correct', 'is-wrong');
        var explain = card.querySelector('.quiz-explain');
        if (explain) explain.hidden = true;
      });
      if (resultEl) {
        resultEl.hidden = true;
        resultEl.textContent = '';
        resultEl.className = 'quiz-result';
      }
    }

    host.addEventListener('change', function () {
      updateProgress();
      clearFeedback();
    });

    if (checkBtn) {
      checkBtn.addEventListener('click', function () {
        var correct = 0;
        var unanswered = 0;

        cards.forEach(function (card, index) {
          card.classList.remove('is-correct', 'is-wrong');

          var chosen = card.querySelector('input:checked');
          var explain = card.querySelector('.quiz-explain');
          if (explain) explain.hidden = false;

          if (!chosen) {
            unanswered += 1;
            card.classList.add('is-wrong');
            return;
          }

          if (Number(chosen.value) === questions[index].answer) {
            correct += 1;
            card.classList.add('is-correct');
          } else {
            card.classList.add('is-wrong');
          }
        });

        var total = questions.length;
        var message = 'You scored ' + correct + ' out of ' + total + '.';

        if (correct === total) {
          message = 'Perfect score: ' + correct + ' out of ' + total + '.';
        } else if (unanswered) {
          message += ' ' + unanswered + ' question' + (unanswered === 1 ? '' : 's') + ' unanswered.';
        } else if (correct >= Math.ceil(total * 0.7)) {
          message += ' Good work — read the explanations for the red ones.';
        } else {
          message += ' Read the explanations and try again.';
        }

        if (resultEl) {
          resultEl.hidden = false;
          resultEl.textContent = message;
          resultEl.className = 'quiz-result' + (correct === total ? ' is-pass' : '');
          resultEl.scrollIntoView({ block: 'nearest' });
        }

        if (correct > best) {
          best = correct;
          try { localStorage.setItem(bestKey, String(best)); } catch (e) { /* ignore */ }
          if (scoreEl) scoreEl.textContent = 'Best: ' + best + ' / ' + total;
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        cards.forEach(function (card) {
          card.querySelectorAll('input').forEach(function (input) { input.checked = false; });
        });
        clearFeedback();
        updateProgress();
      });
    }

    updateProgress();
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
    initHomeCourses();
    initQuiz();

    window.addEventListener('storage', function (event) {
      if (!event.key) return;
      if (event.key.indexOf('jfz-progress') === 0 || event.key.indexOf('jfz-last') === 0) {
        refreshProgressUI();
        initHomeCourses();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
