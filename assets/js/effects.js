/*
 * Code from Zero - playful page effects.
 *
 * 1. A short katakana trail follows the pointer and fades away.
 * 2. The code chips around the home-page specimen can be dragged around.
 *
 * Everything here is decorative. It never blocks clicks, typing, or reading.
 * With reduced motion the trail becomes a quiet stationary fade instead of
 * drifting and rotating, and click bursts are skipped.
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

    var MAX_ACTIVE = 28;
    var SLOW_SPEED = 0.15;       // px/ms, about 150 px per second
    var FAST_SPEED = 1.8;        // px/ms, about 1800 px per second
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
      // the quick-code dock, or the hero specimen.
      if (isCodeArea(event.target)) {
        suppressTrail();
        return;
      }
      resumeTrail();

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

      // Smoothed pointer speed in pixels per millisecond.
      var instantSpeed = distance / dt;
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
