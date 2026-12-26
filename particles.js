/* Homepage: moving the cursor shakes loose pixels, dots and semicolons. Click for a burst. */
(function () {
  var host = document.querySelector('#intro header');
  if (!host || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var SEMI = ['..####..', '.######.', '########', '###..###', '###..###', '########', '.######.', '..####..', '........', '........',
    '.######.', '.######.', '.######.', '.######.', '...####.', '...###..', '.####...', '.##.....'];
  var DISC = SEMI.slice(0, 8);
  var COL = ['#FFFFFF', '#FFFFFF', '#C9D0F5', '#8FA0FF'];
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:1;pointer-events:none';
  host.insertBefore(cv, host.querySelector('.c2'));
  var W = 0, H = 0, dpr = 1, parts = [], raf = 0, last = 0, px = null, py = 0, carry = 0;
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  function add(x, y, vx, vy) {
    if (parts.length > 260) parts.shift();
    var r = Math.random();
    parts.push({ x: x, y: y, vx: vx, vy: vy, t: 0, life: 0.9 + Math.random() * 1.1,
      kind: r < 0.1 ? SEMI : r < 0.22 ? DISC : null, s: r < 0.22 ? (Math.random() < 0.3 ? 2 : 1) : 2 + Math.floor(Math.random() * 3) * 2,
      c: COL[Math.floor(Math.random() * COL.length)] });
  }
  function frame(now) {
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.t += dt;
      if (p.t >= p.life || p.y > H + 40) { parts.splice(i, 1); continue; }
      var drag = Math.exp(-2.2 * dt);
      p.vx *= drag; p.vy = p.vy * drag + 150 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      var left = 1 - p.t / p.life;
      ctx.globalAlpha = Math.min(1, left * 2.2); ctx.fillStyle = p.c;
      var x = Math.round(p.x / 2) * 2, y = Math.round(p.y / 2) * 2;
      if (!p.kind) { ctx.fillRect(x, y, p.s, p.s); continue; }
      for (var r = 0; r < p.kind.length; r++) for (var c = 0; c < 8; c++) if (p.kind[r].charAt(c) === '#') ctx.fillRect(x + (c - 4) * p.s, y + (r - 4) * p.s, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    raf = parts.length ? window.requestAnimationFrame(frame) : 0;
  }
  function wake() { if (!raf) { last = performance.now(); raf = window.requestAnimationFrame(frame); } }
  function at(e) { var b = host.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  host.addEventListener('pointermove', function (e) {
    var q = at(e);
    if (px === null) { px = q[0]; py = q[1]; return; }
    var dx = q[0] - px, dy = q[1] - py, d = Math.sqrt(dx * dx + dy * dy);
    carry += d;
    var n = Math.min(8, Math.floor(carry / 13)); if (n) carry = 0;
    for (var i = 0; i < n; i++) {
      var k = (i + 1) / n, a = Math.random() * 6.283, v = 30 + Math.random() * 90;
      add(px + dx * k, py + dy * k, Math.cos(a) * v + dx * 2.2, Math.sin(a) * v + dy * 2.2 - 30);
    }
    px = q[0]; py = q[1]; if (n) wake();
  });
  host.addEventListener('pointerleave', function () { px = null; });
  host.addEventListener('pointerdown', function (e) {
    var q = at(e);
    for (var i = 0; i < 34; i++) { var a = Math.random() * 6.283, v = 90 + Math.random() * 300; add(q[0], q[1], Math.cos(a) * v, Math.sin(a) * v - 60); }
    wake();
  });
  window.addEventListener('resize', size);
  size();
})();
