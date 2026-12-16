/*
 * Code from Zero - playful page effects.
 *
 * 1. A short, speed-aware katakana trail follows fine pointers. A white ring
 *    marks the real cursor, and the trail hides over code surfaces and on
 *    very fast swipes.
 * 2. Clicked links, buttons, and controls get a small ripple wave.
 * 3. Slow katakana rain falls in the side gutters, behind all content.
 * 4. The code chips around the home-page specimen can be dragged around.
 *
 * Everything here is decorative. It never blocks clicks, typing, or reading.
 * With reduced motion the effects become quiet stationary fades instead of
 * drifting, rotating, or expanding, trail click-bursts are skipped, and the
 * side rain runs slower and fainter.
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* Katakana pointer trail                                             */
  /* ------------------------------------------------------------------ */

  if (window.matchMedia) {
    var KATAKANA = [
      'ア', 'イ', 'ウ', 'エ', 'オ', 'カ', 'キ', 'ク', 'ケ', 'コ',
      'サ', 'シ', 'ス', 'セ', 'ソ', 'タ', 'チ', 'ツ', 'テ', 'ト',
      'ナ', 'ニ', 'ヌ', 'ネ', 'ノ', 'ハ', 'ヒ', 'フ', 'ヘ', 'ホ',
      'マ', 'ミ', 'ム', 'メ', 'モ', 'ヤ', 'ユ', 'ヨ', 'ラ', 'リ',
      'ル', 'レ', 'ロ', 'ワ', 'ヲ', 'ン', 'ヴ', 'ヵ', 'ヶ'
    ];

    var LIGHT_COLORS = ['#1d4fd0', '#14724d', '#a1322b', '#7d5608', '#4b2fa8', '#0c6557'];
    var DARK_COLORS = ['#d7f26b', '#9bb4ff', '#ff9271', '#7ad7e8', '#ffd166', '#c4b2ff'];

    var canHover = window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var trailLayer = null;
    var activeCount = 0;
    var lastX = 0;
    var lastY = 0;
    var lastTime = 0;
    var hasLast = false;
    var smoothSpeed = 0.5;       // px per ms, smoothed between events
    var pendingDistance = 0;
    var fastHoldUntil = 0;
    var pointerRing = null;

    var MAX_ACTIVE = 28;
    var SLOW_SPEED = 0.15;       // px/ms, about 150 px per second
    var FAST_SPEED = 1.8;        // px/ms, about 1800 px per second
    var TOO_FAST_SPEED = 2.0;    // px/ms, hide the trail above this speed
    var FAST_HOLD_MS = 150;      // keep it hidden briefly after a fast swipe
    var SLOW_SPACING = 30;       // px between glyphs when moving slowly
    var FAST_SPACING = 7;        // px between glyphs when moving quickly

    function pick(list) {
      return list[Math.floor(Math.random() * list.length)];
    }

    function ensureLayer() {
      if (trailLayer) return trailLayer;
      trailLayer = document.createElement('div');
      trailLayer.className = 'fx-trail';
      trailLayer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(trailLayer);
      return trailLayer;
    }

    function removeGlyph(el) {
      if (!el || el.dataset.removed === '1') return;
      el.dataset.removed = '1';
      activeCount = Math.max(0, activeCount - 1);
      if (el.parentNode) el.parentNode.removeChild(el);
    }

    function isCodeArea(target) {
      if (!target || !target.closest) return false;
      return Boolean(target.closest(
        'pre, textarea, .code-block, .code-wrap, .code-editor, .playground, ' +
        '.output, .hero-specimen, .code-dock-panel'
      ));
    }

    function clearGlyphs() {
      if (!trailLayer) {
        activeCount = 0;
        return;
      }
      var old = trailLayer.querySelectorAll('.fx-kana');
      for (var i = 0; i < old.length; i += 1) {
        old[i].dataset.removed = '1';
        if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
      }
      activeCount = 0;
    }

    function suppressTrail() {
      clearGlyphs();
      if (trailLayer) trailLayer.classList.add('is-suppressed');
      hasLast = false;
      pendingDistance = 0;
      smoothSpeed = 0.5;
    }

    function resumeTrail() {
      if (trailLayer) trailLayer.classList.remove('is-suppressed');
    }

    /* White locator ring that sits around the real cursor */

    function ensurePointerRing() {
      if (pointerRing) return pointerRing;
      pointerRing = document.createElement('div');
      pointerRing.className = 'fx-pointer';
      pointerRing.setAttribute('aria-hidden', 'true');
      document.body.appendChild(pointerRing);
      return pointerRing;
    }

    function movePointerRing(x, y) {
      var ring = ensurePointerRing();
      ring.style.left = x + 'px';
      ring.style.top = y + 'px';
      ring.classList.add('is-visible');
    }

    function hidePointerRing() {
      if (!pointerRing) return;
      pointerRing.classList.remove('is-visible');
      pointerRing.classList.remove('is-pressing');
    }

    function spawnGlyph(x, y, burst, energy, dirX, dirY) {
      if (activeCount >= MAX_ACTIVE) return;
      var layer = ensureLayer();
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      var el = document.createElement('span');

      energy = typeof energy === 'number' ? energy : 0.35;
      dirX = dirX || 0;
      dirY = dirY || 0;

      // Fast pointer = much shorter life and quicker pop; slow pointer = calmer.
      var duration = burst
        ? 560 + Math.random() * 240
        : (720 - energy * 580) + Math.random() * (140 - energy * 80);
      var size = burst
        ? 13 + Math.random() * 11
        : (11.5 + energy * 5.5) + Math.random() * 3.5;

      var driftX;
      var driftY;
      var rotation;

      if (burst) {
        driftX = Math.random() * 36 - 18;
        driftY = Math.random() * 46 - 30;
        rotation = Math.random() * 38 - 19;
      } else {
        // Stay near the pointer: only a small nudge, a little further when fast.
        var drift = 1.5 + energy * 7;
        driftX = dirX * drift + (Math.random() * 6 - 3);
        driftY = dirY * drift - (2 + (1 - energy) * 4) + (Math.random() * 6 - 3);
        rotation = (Math.random() * 24 - 12) * (0.4 + energy * 0.6);
      }

      if (!burst) {
        x += Math.random() * 8 - 4;
        y += Math.random() * 8 - 4;
      }

      el.className = 'fx-kana';
      el.textContent = pick(KATAKANA);
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.fontSize = size.toFixed(1) + 'px';
      el.style.color = pick(dark ? DARK_COLORS : LIGHT_COLORS);
      el.style.setProperty('--dx', driftX.toFixed(1) + 'px');
      el.style.setProperty('--dy', driftY.toFixed(1) + 'px');
      el.style.setProperty('--rot', rotation.toFixed(0) + 'deg');
      el.style.animationDuration = duration.toFixed(0) + 'ms';

      layer.appendChild(el);
      activeCount += 1;

      el.addEventListener('animationend', function () { removeGlyph(el); }, { once: true });
      window.setTimeout(function () { removeGlyph(el); }, duration + 220);
    }

    function isFinePointer(event) {
      return canHover && (event.pointerType === 'mouse' || event.pointerType === 'pen');
    }

    window.addEventListener('pointermove', function (event) {
      if (!isFinePointer(event)) return;

      // No trail while the pointer is over code: blocks, playgrounds, output,
      // the quick-code dock, or the hero specimen. The ring hides too.
      if (isCodeArea(event.target)) {
        suppressTrail();
        hidePointerRing();
        return;
      }

      movePointerRing(event.clientX, event.clientY);

      var now = window.performance && performance.now ? performance.now() : Date.now();
      var x = event.clientX;
      var y = event.clientY;

      if (!hasLast) {
        hasLast = true;
        lastX = x;
        lastY = y;
        lastTime = now;
        pendingDistance = 0;
        smoothSpeed = 0.5;
        return;
      }

      var dx = x - lastX;
      var dy = y - lastY;
      var distance = Math.sqrt(dx * dx + dy * dy);
      var dt = Math.max(8, Math.min(now - lastTime, 120));

      lastX = x;
      lastY = y;
      lastTime = now;

      if (distance < 0.5) return;

      var instantSpeed = distance / dt;

      // Very fast swipes hide the trail entirely. The ring stays visible so
      // the cursor is still easy to find.
      if (instantSpeed > TOO_FAST_SPEED) {
        fastHoldUntil = now + FAST_HOLD_MS;
        suppressTrail();
        return;
      }

      if (now < fastHoldUntil) {
        if (trailLayer) trailLayer.classList.add('is-suppressed');
        return;
      }

      resumeTrail();

      // Smoothed pointer speed in pixels per millisecond.
      smoothSpeed = smoothSpeed * 0.68 + instantSpeed * 0.32;

      var energy = Math.max(0, Math.min(1,
        (smoothSpeed - SLOW_SPEED) / (FAST_SPEED - SLOW_SPEED)));

      // Faster movement = smaller gap between glyphs, so more of them appear.
      var spacing = SLOW_SPACING - (SLOW_SPACING - FAST_SPACING) * energy;
      pendingDistance += distance;

      if (pendingDistance < spacing) return;

      var count = Math.min(3, Math.max(1, Math.floor(pendingDistance / spacing)));
      pendingDistance -= count * spacing;
      if (pendingDistance > spacing) pendingDistance = spacing;

      var len = distance || 1;
      var dirX = dx / len;
      var dirY = dy / len;
      var stepX = dx / (count + 1);
      var stepY = dy / (count + 1);

      for (var i = 1; i <= count; i += 1) {
        spawnGlyph(
          x - dx + stepX * i,
          y - dy + stepY * i,
          false,
          energy,
          dirX,
          dirY
        );
      }
    }, { passive: true });

    window.addEventListener('pointerdown', function (event) {
      if (!isFinePointer(event) || event.button !== 0 || reduceMotion) return;
      if (isCodeArea(event.target)) {
        suppressTrail();
        hidePointerRing();
        return;
      }
      resumeTrail();

      for (var i = 0; i < 4; i += 1) {
        spawnGlyph(
          event.clientX + (Math.random() * 30 - 15),
          event.clientY + (Math.random() * 30 - 15),
          true
        );
      }
    }, { passive: true });

    window.addEventListener('pointerdown', function (event) {
      if (!isFinePointer(event) || event.button !== 0) return;
      if (pointerRing && pointerRing.classList.contains('is-visible')) {
        pointerRing.classList.add('is-pressing');
      }
    }, { passive: true });

    function releasePointerRing() {
      if (pointerRing) pointerRing.classList.remove('is-pressing');
    }

    window.addEventListener('pointerup', releasePointerRing, { passive: true });
    window.addEventListener('pointercancel', releasePointerRing, { passive: true });
    window.addEventListener('blur', hidePointerRing);
    window.addEventListener('scroll', hidePointerRing, { passive: true });
    document.documentElement.addEventListener('mouseleave', hidePointerRing);
  }

  /* ------------------------------------------------------------------ */
  /* Click ripple                                                       */
  /* ------------------------------------------------------------------ */

  var rippleLayer = null;

  function ensureRippleLayer() {
    if (rippleLayer) return rippleLayer;
    rippleLayer = document.createElement('div');
    rippleLayer.className = 'fx-ripple-layer';
    rippleLayer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(rippleLayer);
    return rippleLayer;
  }

  function spawnRipple(x, y, delay) {
    var layer = ensureRippleLayer();
    var duration = delay ? 640 : 520;
    var ring = document.createElement('span');
    ring.className = 'fx-ripple';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    ring.style.animationDuration = duration + 'ms';
    if (delay) ring.style.animationDelay = delay + 'ms';

    layer.appendChild(ring);

    var removed = false;
    function remove() {
      if (removed) return;
      removed = true;
      if (ring.parentNode) ring.parentNode.removeChild(ring);
    }

    ring.addEventListener('animationend', remove, { once: true });
    window.setTimeout(remove, duration + (delay || 0) + 180);
  }

  function clickableControl(target) {
    if (!target || !target.closest) return null;
    return target.closest(
      'a, button, summary, [role="button"], label.quiz-option, .code-toy, ' +
      '.course-tab, .nav-item, .theme-toggle, .menu-btn'
    );
  }

  function rippleFromControl(control, x, y) {
    if (!control || control.disabled || control.getAttribute('aria-disabled') === 'true') return;
    spawnRipple(x, y, 0);
    spawnRipple(x, y, 70);
  }

  window.addEventListener('pointerdown', function (event) {
    if (event.button !== undefined && event.button !== 0) return;
    rippleFromControl(clickableControl(event.target), event.clientX, event.clientY);
  }, { passive: true });

  // Keyboard activation (Enter/Space) has no pointer coordinates.
  window.addEventListener('click', function (event) {
    if (event.detail !== 0) return;
    var control = clickableControl(event.target);
    if (!control) return;
    var rect = control.getBoundingClientRect();
    rippleFromControl(control, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });

  /* ------------------------------------------------------------------ */
  /* Slow katakana rain in the side gutters                             */
  /* ------------------------------------------------------------------ */

  var rainLayer = null;
  var rainResizeTimer = null;
  var MIN_RAIN_GUTTER = 32;

  function pickRainGlyph() {
    return KATAKANA[Math.floor(Math.random() * KATAKANA.length)];
  }

  function rainSides() {
    var inner = document.querySelector('.content-inner') || document.querySelector('.hero-inner');
    if (!inner) return null;

    var rect = inner.getBoundingClientRect();
    if (!rect.width) return null;

    // Keep the rain outside the actual text column, not just outside the
    // container box: the container's horizontal padding is free space too.
    var innerStyle = window.getComputedStyle(inner);
    var padLeft = parseFloat(innerStyle.paddingLeft) || 0;
    var padRight = parseFloat(innerStyle.paddingRight) || 0;
    var safeLeft = rect.left + padLeft;
    var safeRight = rect.right - padRight;

    var vw = document.documentElement.clientWidth || window.innerWidth;
    var leftStart = 0;
    var sidebar = document.querySelector('.sidebar');

    if (sidebar) {
      var sidebarRect = sidebar.getBoundingClientRect();
      var sidebarStyle = window.getComputedStyle(sidebar);
      if (sidebarRect.right > 0 && sidebarStyle.position !== 'fixed') {
        leftStart = Math.max(0, sidebarRect.right);
      } else if (sidebarStyle.position === 'fixed' && sidebarRect.right > 0) {
        leftStart = sidebarRect.right;
      }
    }

    return [
      { start: leftStart, end: safeLeft },
      { start: safeRight, end: vw }
    ];
  }

  function layoutRain() {
    if (!rainLayer) {
      rainLayer = document.createElement('div');
      rainLayer.className = 'fx-rain';
      rainLayer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(rainLayer);
    }

    var isHome = Boolean(document.querySelector('.hero-stage')) &&
      !document.querySelector('.content-inner');

    rainLayer.className = 'fx-rain' + (isHome ? ' fx-rain-home' : '');
    rainLayer.setAttribute('aria-hidden', 'true');

    while (rainLayer.firstChild) rainLayer.removeChild(rainLayer.firstChild);

    var sides = rainSides();
    if (!sides) return;

    // The home page gets a stronger, easier-to-notice rain; lesson pages stay
    // quieter so they never compete with reading.
    var baseDuration = isHome
      ? (reduceMotion ? 14 : 10)
      : (reduceMotion ? 16 : 11);
    var durationRange = isHome
      ? (reduceMotion ? 12 : 10)
      : (reduceMotion ? 14 : 11);
    var baseAlpha = isHome
      ? (reduceMotion ? 0.42 : 0.6)
      : (reduceMotion ? 0.18 : 0.3);
    var minSize = isHome ? 15 : 13;
    var sizeRange = isHome ? 8 : 7;
    var perColumn = isHome ? 3 : 2;
    var density = isHome ? 40 : 44;
    var trailLength = isHome ? 4 : 3;

    sides.forEach(function (side) {
      var width = side.end - side.start;
      if (width < MIN_RAIN_GUTTER) return;

      var columns = Math.max(1, Math.min(5, Math.floor(width / density)));

      for (var c = 0; c < columns; c += 1) {
        var colX = side.start + 10 + ((c + 0.5) / columns) * (width - 20);
        colX = Math.min(Math.max(colX, side.start + 14), side.end - 18);

        // Several glyphs per column, offset in time, keep the fall continuous.
        for (var k = 0; k < perColumn; k += 1) {
          var glyph = document.createElement('span');
          var duration = baseDuration + Math.random() * durationRange;
          var char = pickRainGlyph();

          glyph.className = 'fx-rain-kana r' + (1 + Math.floor(Math.random() * 5));
          glyph.style.left = (colX + Math.random() * 6 - 3).toFixed(1) + 'px';
          glyph.style.fontSize = (minSize + Math.random() * sizeRange).toFixed(1) + 'px';
          glyph.style.animationDuration = duration.toFixed(1) + 's';
          glyph.style.animationDelay = (-Math.random() * duration).toFixed(1) + 's';
          glyph.style.setProperty('--rain-o', (baseAlpha * (0.78 + Math.random() * 0.44)).toFixed(2));

          // Matrix-style trail: fading copies of the same glyph above the head.
          for (var t = trailLength; t >= 1; t -= 1) {
            var tail = document.createElement('span');
            tail.className = 'fx-rain-tail t' + t;
            tail.textContent = char;
            glyph.appendChild(tail);
          }

          var head = document.createElement('span');
          head.className = 'fx-rain-head';
          head.textContent = char;
          glyph.appendChild(head);

          rainLayer.appendChild(glyph);
        }
      }
    });
  }

  layoutRain();
  window.addEventListener('resize', function () {
    window.clearTimeout(rainResizeTimer);
    rainResizeTimer = window.setTimeout(layoutRain, 150);
  });

  /* ------------------------------------------------------------------ */
  /* codifyno wordmark: letters spread right and bounce back on click   */
  /* ------------------------------------------------------------------ */

  var homeLogo = document.getElementById('home-logo');
  if (homeLogo) {
    var logoWord = homeLogo.querySelector('.brand-word');
    var logoHideTimer = null;
    var LOGO_ANIM_MIN_WIDTH = 820;

    var cancelLogoAnimation = function () {
      if (logoHideTimer) {
        window.clearTimeout(logoHideTimer);
        logoHideTimer = null;
      }
      var bar = homeLogo.closest('.topbar');
      if (bar) bar.classList.remove('is-spreading');
      if (!logoWord) return;
      Array.prototype.forEach.call(logoWord.querySelectorAll('.logo-letter'), function (letter) {
        if (letter.getAnimations) {
          letter.getAnimations().forEach(function (animation) { animation.cancel(); });
        }
      });
    };

    homeLogo.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

      // On phones and narrow windows the logo is just a normal home link.
      if (window.innerWidth < LOGO_ANIM_MIN_WIDTH) return;

      event.preventDefault();

      var topbar = homeLogo.closest('.topbar');
      var actions = topbar ? topbar.querySelector('.topbar-actions') : null;
      if (!logoWord || !actions || !window.requestAnimationFrame) return;

      var letters = Array.prototype.slice.call(logoWord.querySelectorAll('.logo-letter'));
      if (!letters.length || typeof letters[0].animate !== 'function') return;

      cancelLogoAnimation();

      // Measure the resting positions after any previous animation is cleared.
      var actionsRect = actions.getBoundingClientRect();
      var rects = letters.map(function (letter) { return letter.getBoundingClientRect(); });
      var startX = rects[0].left;
      var lastWidth = rects[rects.length - 1].width;
      var endX = actionsRect.left - 30;
      var usable = endX - lastWidth - startX;
      if (usable < 72) return;

      topbar.classList.add('is-spreading');

      var n = letters.length;
      var SPREAD_DUR = 430;
      var SPREAD_STAGGER = 14;
      var HOLD = 240;
      var RETURN_DUR = 650;
      var RETURN_STAGGER = 12;
      var total = SPREAD_DUR + SPREAD_STAGGER * (n - 1) + HOLD +
        RETURN_STAGGER * (n - 1) + RETURN_DUR;
      var spreadDone = SPREAD_DUR + SPREAD_STAGGER * (n - 1);

      letters.forEach(function (letter, i) {
        var spreadStart = i * SPREAD_STAGGER;
        var spreadEnd = spreadStart + SPREAD_DUR;
        var returnStart = spreadDone + HOLD + (n - 1 - i) * RETURN_STAGGER;
        var returnEnd = returnStart + RETURN_DUR;
        var targetStart = startX + usable * (i / (n - 1));
        var dx = targetStart - rects[i].left;
        var dy = i % 2 === 0 ? -5 : 5;

        var s0 = spreadStart / total;
        var sMid = (spreadStart + SPREAD_DUR * 0.55) / total;
        var s1 = spreadEnd / total;
        var r0 = returnStart / total;
        var rMid = (returnStart + RETURN_DUR * 0.55) / total;
        var r1 = returnEnd / total;

        var zero = 'translate(0px, 0px) scale(1)';
        var spread = 'translate(' + dx.toFixed(1) + 'px, 0px) scale(1.1)';
        var frames = [];

        if (s0 > 0.0001) {
          frames.push({ offset: 0, transform: zero, easing: 'linear' });
        }
        frames.push({ offset: s0, transform: zero, easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)' });
        frames.push({
          offset: sMid,
          transform: 'translate(' + (dx * 0.62).toFixed(1) + 'px, ' + dy + 'px) scale(1.06)',
          easing: 'cubic-bezier(0.3, 1.1, 0.4, 1)'
        });
        frames.push({ offset: s1, transform: spread, easing: 'linear' });
        frames.push({
          offset: r0,
          transform: spread,
          easing: 'cubic-bezier(0.34, 1.4, 0.5, 1)'
        });
        frames.push({
          offset: Math.min(0.999, rMid),
          transform: 'translate(' + (dx * 0.38).toFixed(1) + 'px, ' + (-dy * 0.8).toFixed(1) + 'px) scale(1.04)',
          easing: 'cubic-bezier(0.3, 0.8, 0.4, 1)'
        });
        frames.push({ offset: Math.min(1, r1), transform: zero, easing: 'linear' });
        if (r1 < 0.9999) {
          frames.push({ offset: 1, transform: zero, easing: 'linear' });
        }

        letter.animate(frames, { duration: total, easing: 'linear', fill: 'none' });
      });

      logoHideTimer = window.setTimeout(function () {
        topbar.classList.remove('is-spreading');
        logoHideTimer = null;
      }, total + 20);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth < LOGO_ANIM_MIN_WIDTH) cancelLogoAnimation();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Hero ruler: ticks rise under the cursor's x position like a flow   */
  /* ------------------------------------------------------------------ */

  var railTicks = document.querySelector('.hero-rail .rail-ticks');
  if (railTicks) {
    var tickData = [];
    var tickFrameId = null;
    var tickPresence = 0;
    var tickPresenceTarget = 0;
    var tickPointer = 0;
    var tickPointerTarget = 0;
    var TICK_SPACING = 12;
    var TICK_RADIUS = 74;

    var buildRailTicks = function () {
      var width = railTicks.clientWidth;
      tickData = [];

      if (width < 20) {
        railTicks.classList.remove('is-live');
        railTicks.innerHTML = '';
        return;
      }

      railTicks.classList.add('is-live');
      railTicks.innerHTML = '';

      var count = Math.floor((width - 1) / TICK_SPACING) + 1;
      for (var i = 0; i < count; i += 1) {
        var major = i % 5 === 0;
        var x = i * TICK_SPACING;
        var tick = document.createElement('span');

        tick.className = 'rail-tick' + (major ? ' is-major' : '');
        tick.style.left = x + 'px';
        tick.style.height = (major ? 10 : 6) + 'px';
        railTicks.appendChild(tick);

        tickData.push({
          el: tick,
          x: x + 0.5,
          base: major ? 10 : 6,
          max: major ? 22 : 16
        });
      }
    };

    var paintRailTicks = function () {
      for (var i = 0; i < tickData.length; i += 1) {
        var tick = tickData[i];
        var distance = Math.abs(tick.x - tickPointer);
        var influence = distance < TICK_RADIUS ? 1 - distance / TICK_RADIUS : 0;
        influence = influence * influence * (3 - 2 * influence);
        var glow = influence * tickPresence;

        tick.el.style.height = (tick.base + (tick.max - tick.base) * glow).toFixed(2) + 'px';
        tick.el.style.setProperty('--glow', glow.toFixed(3));
      }
    };

    var tickFrame = function () {
      tickFrameId = null;

      tickPresence += (tickPresenceTarget - tickPresence) * 0.18;
      tickPointer += (tickPointerTarget - tickPointer) * 0.22;

      if (Math.abs(tickPresence - tickPresenceTarget) < 0.002) tickPresence = tickPresenceTarget;
      if (Math.abs(tickPointer - tickPointerTarget) < 0.2) tickPointer = tickPointerTarget;

      paintRailTicks();

      var stillMoving = tickPresence !== tickPresenceTarget || tickPointer !== tickPointerTarget;
      if (stillMoving && tickPresence > 0.001) {
        tickFrameId = window.requestAnimationFrame(tickFrame);
      } else if (tickPresence === 0) {
        paintRailTicks();
      }
    };

    var startRailFlow = function () {
      if (tickFrameId === null && window.requestAnimationFrame) {
        tickFrameId = window.requestAnimationFrame(tickFrame);
      }
    };

    window.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;

      var rect = railTicks.getBoundingClientRect();
      var offscreen = !rect.width || rect.bottom < 0 || rect.top > window.innerHeight;

      if (offscreen) {
        tickPresenceTarget = 0;
        startRailFlow();
        return;
      }

      var x = event.clientX;
      if (x >= rect.left - 12 && x <= rect.right + 12) {
        tickPointerTarget = Math.max(0, Math.min(rect.width, x - rect.left));
        if (tickPresence < 0.01) tickPointer = tickPointerTarget;
        tickPresenceTarget = 1;
      } else {
        tickPresenceTarget = 0;
      }

      startRailFlow();
    }, { passive: true });

    window.addEventListener('blur', function () {
      tickPresenceTarget = 0;
      startRailFlow();
    });

    var refreshRailTicks = function () {
      buildRailTicks();
      var width = tickData.length ? tickData[tickData.length - 1].x + 4 : 0;
      tickPointerTarget = Math.min(tickPointerTarget, width);
      tickPointer = Math.min(tickPointer, width);
      paintRailTicks();
    };

    if (window.ResizeObserver) {
      var lastTickWidth = -1;
      new ResizeObserver(function () {
        var width = railTicks.clientWidth;
        if (width !== lastTickWidth) {
          lastTickWidth = width;
          refreshRailTicks();
        }
      }).observe(railTicks);
    } else {
      window.addEventListener('resize', refreshRailTicks);
    }

    refreshRailTicks();
  }

  /* Light up the prompt/path letter under the cursor's x position */

  var railChars = Array.prototype.slice.call(document.querySelectorAll('.hero-rail .rail-char'));
  if (railChars.length) {
    var litChar = null;

    var setLitChar = function (next) {
      if (litChar === next) return;
      if (litChar) litChar.classList.remove('is-lit');
      litChar = next;
      if (litChar) litChar.classList.add('is-lit');
    };

    window.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;

      var x = event.clientX;
      var found = null;

      for (var i = 0; i < railChars.length; i += 1) {
        var rect = railChars[i].getBoundingClientRect();
        if (!rect.width || rect.bottom < 0 || rect.top > window.innerHeight) continue;
        if (x >= rect.left && x < rect.right) {
          found = railChars[i];
          break;
        }
      }

      setLitChar(found);
    }, { passive: true });

    window.addEventListener('blur', function () { setLitChar(null); });
    window.addEventListener('scroll', function () { setLitChar(null); }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { setLitChar(null); });
  }

  /* ------------------------------------------------------------------ */
  /* Draggable code chips (home page)                                   */
  /* ------------------------------------------------------------------ */

  var stage = document.querySelector('.hero-stage');
  var toyLayer = document.getElementById('code-toys');
  if (!stage || !toyLayer) return;

  var toys = Array.prototype.slice.call(toyLayer.querySelectorAll('[data-toy]'));
  var resetButton = document.getElementById('toys-reset');
  var STORAGE_KEY = 'jfz-code-toys';
  var saved = {};

  try {
    saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch (e) {
    saved = {};
  }

  function stageRect() {
    return stage.getBoundingClientRect();
  }

  function remember() {
    try {
      if (Object.keys(saved).length) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) { /* ignore */ }
    if (resetButton) resetButton.hidden = Object.keys(saved).length === 0;
  }

  function placeToy(toy, left, top) {
    toy.style.left = left + 'px';
    toy.style.top = top + 'px';
    toy.style.right = 'auto';
    toy.style.bottom = 'auto';
  }

  function clampToStage(left, top, rect) {
    return {
      left: Math.max(-64, Math.min(rect.width + 36, left)),
      top: Math.max(-44, Math.min(rect.height + 16, top))
    };
  }

  toys.forEach(function (toy) {
    var id = toy.dataset.toy;
    var rect = stageRect();

    if (saved[id] && typeof saved[id].left === 'number' && typeof saved[id].top === 'number') {
      var restored = clampToStage(saved[id].left, saved[id].top, rect);
      placeToy(toy, restored.left, restored.top);
    }

    toy.addEventListener('pointerdown', function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();

      var bounds = stageRect();
      var box = toy.getBoundingClientRect();
      var startLeft = box.left - bounds.left;
      var startTop = box.top - bounds.top;
      var startX = event.clientX;
      var startY = event.clientY;
      var moved = false;

      placeToy(toy, startLeft, startTop);
      toy.classList.add('is-dragging');
      toyLayer.classList.add('is-holding');

      try { toy.setPointerCapture(event.pointerId); } catch (e) { /* ignore */ }

      function onMove(moveEvent) {
        var dx = moveEvent.clientX - startX;
        var dy = moveEvent.clientY - startY;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;

        var next = clampToStage(startLeft + dx, startTop + dy, bounds);
        placeToy(toy, next.left, next.top);
      }

      function finish(upEvent) {
        toy.classList.remove('is-dragging');
        toyLayer.classList.remove('is-holding');
        toy.removeEventListener('pointermove', onMove);
        toy.removeEventListener('pointerup', finish);
        toy.removeEventListener('pointercancel', finish);

        try {
          if (upEvent && upEvent.pointerId !== undefined) {
            toy.releasePointerCapture(upEvent.pointerId);
          }
        } catch (e) { /* ignore */ }

        if (moved) {
          saved[id] = {
            left: Math.round(parseFloat(toy.style.left) || 0),
            top: Math.round(parseFloat(toy.style.top) || 0)
          };
          remember();
        }
      }

      toy.addEventListener('pointermove', onMove);
      toy.addEventListener('pointerup', finish);
      toy.addEventListener('pointercancel', finish);
    });
  });

  if (resetButton) {
    resetButton.hidden = Object.keys(saved).length === 0;
    resetButton.addEventListener('click', function () {
      saved = {};
      toys.forEach(function (toy) {
        toy.classList.remove('is-dragging');
        toy.style.left = '';
        toy.style.top = '';
        toy.style.right = '';
        toy.style.bottom = '';
      });
      toyLayer.classList.remove('is-holding');
      remember();
    });
  }
})();
