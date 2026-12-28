/* The border under the top bar on the blue pages: a pixel line that breaks up now and then, like an error. */
(function () {
  var nav = document.querySelector('.c3'); if (!nav) return;
  var P = 2, H = 25, MID = 6, cv = document.createElement('canvas'), ctx = cv.getContext('2d'), w = 0, dpr = 1, bits = [], still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  cv.className = 'errline'; cv.setAttribute('aria-hidden', 'true'); nav.appendChild(cv);
  function R(n) { return Math.floor(Math.random() * n); }
  function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); w = Math.ceil(window.innerWidth / P); cv.width = w * P * dpr; cv.height = H * dpr; cv.style.width = w * P + 'px'; cv.style.height = H + 'px'; draw(); }
  function add(life, big) { /* a piece of the line slips out of place */
    var len = big ? 14 + R(Math.min(70, w / 7 | 0)) : 3 + R(16);
    bits.push({ x: R(Math.max(1, w - len)), n: len, dy: (R(2) ? 1 : -1) * (1 + R(big ? 5 : 2)), life: life, kind: R(4) });
  }
  function px(x, y, n) { ctx.fillRect(x * P, y * P, n * P, P); }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w * P, H); ctx.fillStyle = '#FFFFFF';
    px(0, MID, w);
    bits.forEach(function (b) { ctx.clearRect(b.x * P, MID * P, b.n * P, P); });
    bits.forEach(function (b) {
      var y = Math.max(MID - 2, Math.min(11, MID + b.dy)), i;
      if (b.kind === 0) for (i = 0; i < b.n; i += 3) px(b.x + i, y, 2); /* dashes */
      else if (b.kind === 1) { px(b.x, y, b.n); px(b.x + 4, Math.max(MID - 2, Math.min(11, MID - b.dy)), Math.max(1, b.n >> 1)); } /* doubled */
      else px(b.x, y, b.n);
    });
  }
  function calm() { bits = []; for (var i = 0; i < 4; i++) add(1, false); draw(); }
  function burst(left) {
    if (left <= 0) { calm(); window.setTimeout(function () { burst(4 + R(6)); }, 1100 + Math.random() * 2600); return; }
    bits = bits.filter(function () { return Math.random() < 0.55; });
    for (var i = w < 300 ? 1 + R(3) : 2 + R(5); i > 0; i--) add(1, true);
    draw(); window.setTimeout(function () { burst(left - 1); }, 55 + Math.random() * 50);
  }
  size(); calm(); window.addEventListener('resize', size);
  if (!still) window.setTimeout(function () { burst(7); }, 900);
})();
