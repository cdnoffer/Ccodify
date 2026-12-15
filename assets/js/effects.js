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
    var lastSpawn = 0;
    var lastX = 0;
    var lastY = 0;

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

    function spawnGlyph(x, y, burst) {
      if (activeCount >= 36) return;
      var layer = ensureLayer();
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      var el = document.createElement('span');
      var duration = burst
        ? 650 + Math.random() * 300
        : 760 + Math.random() * 360;

      el.className = 'fx-kana';
      el.textContent = pick(KATAKANA);
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.fontSize = (burst ? 13 + Math.random() * 11 : 12 + Math.random() * 12).toFixed(1) + 'px';
      el.style.color = pick(dark ? DARK_COLORS : LIGHT_COLORS);
      el.style.setProperty('--dx', (Math.random() * 36 - 18).toFixed(1) + 'px');
      el.style.setProperty('--dy', (burst
        ? Math.random() * 46 - 30
        : -12 - Math.random() * 22).toFixed(1) + 'px');
      el.style.setProperty('--rot', (Math.random() * 38 - 19).toFixed(0) + 'deg');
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

      var now = window.performance && performance.now ? performance.now() : Date.now();
      var movedX = event.clientX - lastX;
      var movedY = event.clientY - lastY;

      if (now - lastSpawn < (reduceMotion ? 85 : 55)) return;
      if (movedX * movedX + movedY * movedY < 25) return;

      lastSpawn = now;
      lastX = event.clientX;
      lastY = event.clientY;
      spawnGlyph(event.clientX, event.clientY, false);
    }, { passive: true });

    window.addEventListener('pointerdown', function (event) {
      if (!isFinePointer(event) || event.button !== 0 || reduceMotion) return;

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
