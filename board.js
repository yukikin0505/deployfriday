/* Board page: merch concepts float on a pegboard. Drag, throw, tap to flip. */
(function () {
  var board = document.getElementById('board'), name = document.getElementById('bname'), HINT = name.textContent;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, S = 1, small = false, top = 10, held = null, raf = 0, last = 0;
  var its = Array.prototype.map.call(board.querySelectorAll('.it'), function (el, i) {
    var n = function (a) { return el.getAttribute(a).split(',').map(Number); };
    return { el: el, d: n('data-w'), m: n('data-m'), w: el.offsetWidth, h: el.offsetHeight, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, lift: 0, a: i * 2.4, flip: el.querySelector('.fl') };
  });
  function lay() {
    var w = board.clientWidth, h = board.clientHeight - 44, sm = w < 760, first = !W || sm !== small;
    its.forEach(function (o) {
      var p = sm ? o.m : o.d;
      if (first) { o.x = p[0] * w; o.y = p[1] * h; o.r = p[2]; } else { o.x *= w / W; o.y *= h / H; }
    });
    W = w; H = h; small = sm;
    S = sm ? Math.min(0.95, Math.max(0.66, w / 520)) : Math.max(0.6, Math.min(1.3, w / 1400, h / 610));
    draw(0);
  }
  function draw(t) {
    its.forEach(function (o) {
      var b = still || o === held ? 0 : 1, fx = Math.sin(t * 0.45 + o.a) * 5 * b, fy = Math.sin(t * 0.7 + o.a * 1.7) * 7 * b, fr = Math.sin(t * 0.5 + o.a) * 1.6 * b;
      o.el.style.transform = 'translate(' + (o.x + fx - o.w / 2).toFixed(2) + 'px,' + (o.y + fy - o.h / 2).toFixed(2) + 'px) rotate(' + (o.r + fr).toFixed(2) + 'deg) scale(' + (S * (1 + o.lift * 0.06)).toFixed(4) + ')';
    });
  }
  function frame(now) {
    var dt = Math.min(0.04, Math.max(0, (now - last) / 1000)); last = now;
    its.forEach(function (o) {
      o.lift += ((o === held ? 1 : 0) - o.lift) * Math.min(1, dt * 14);
      if (o === held) return;
      var k = Math.exp(-2.1 * dt);
      o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; o.vx *= k; o.vy *= k; o.vr *= k;
      var mx = o.w * S * 0.42, my = o.h * S * 0.42;
      if (o.x < mx) { o.x = mx; o.vx = Math.abs(o.vx) * 0.6; o.vr *= -1; } if (o.x > W - mx) { o.x = W - mx; o.vx = -Math.abs(o.vx) * 0.6; o.vr *= -1; }
      if (o.y < my) { o.y = my; o.vy = Math.abs(o.vy) * 0.6; } if (o.y > H - my) { o.y = H - my; o.vy = -Math.abs(o.vy) * 0.6; }
    });
    draw(now / 1000);
    raf = window.requestAnimationFrame(frame);
  }
  function tap(o) {
    if (o.flip) { o.flip.classList.toggle('on'); return; }
    o.vr += (Math.random() < 0.5 ? -1 : 1) * 260;
    o.el.classList.remove('pop'); void o.el.offsetWidth; o.el.classList.add('pop');
  }
  function raise(o) { o.el.style.zIndex = ++top; name.textContent = o.el.getAttribute('data-n'); }
  its.forEach(function (o) {
    var sx, sy, ox, oy, lx, ly, lt, moved;
    o.el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      held = o; moved = false; sx = lx = e.clientX; sy = ly = e.clientY; ox = o.x; oy = o.y; lt = e.timeStamp; o.vx = o.vy = 0;
      try { o.el.setPointerCapture(e.pointerId); } catch (x) {}
      raise(o); o.el.classList.add('held');
    });
    o.el.addEventListener('pointermove', function (e) {
      if (held !== o) return;
      var dx = e.clientX - sx, dy = e.clientY - sy, dt = Math.max(1, e.timeStamp - lt) / 1000;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      o.x = Math.max(0, Math.min(W, ox + dx)); o.y = Math.max(0, Math.min(H, oy + dy));
      o.vx = o.vx * 0.6 + (e.clientX - lx) / dt * 0.4; o.vy = o.vy * 0.6 + (e.clientY - ly) / dt * 0.4;
      o.r += Math.max(-3, Math.min(3, (e.clientX - lx) * 0.12)); lx = e.clientX; ly = e.clientY; lt = e.timeStamp;
      if (still) draw(0);
    });
    function up(e) {
      if (held !== o) return;
      held = null; o.el.classList.remove('held');
      if (!moved && e.type === 'pointerup') { o.vx = o.vy = 0; tap(o); return; }
      if (e.timeStamp - lt > 90) { o.vx = o.vy = 0; }
      var m = 1700; o.vx = Math.max(-m, Math.min(m, o.vx)); o.vy = Math.max(-m, Math.min(m, o.vy)); o.vr = o.vx * 0.05;
    }
    o.el.addEventListener('pointerup', up); o.el.addEventListener('pointercancel', up);
    o.el.addEventListener('pointerenter', function () { if (!held) name.textContent = o.el.getAttribute('data-n') + (o.flip ? ' (tap to flip)' : ''); });
    o.el.addEventListener('pointerleave', function () { if (!held) name.textContent = HINT; });
    o.el.addEventListener('focus', function () { if (o.el.matches(':focus-visible')) raise(o); });
    o.el.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (k) { o.x = Math.max(0, Math.min(W, o.x + k[0])); o.y = Math.max(0, Math.min(H, o.y + k[1])); draw(0); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') { tap(o); e.preventDefault(); }
    });
  });
  document.getElementById('mix').addEventListener('click', function () {
    its.forEach(function (o) {
      if (still) { o.x = (0.1 + Math.random() * 0.8) * W; o.y = (0.15 + Math.random() * 0.7) * H; return; }
      var a = Math.random() * 6.28, v = 500 + Math.random() * 900; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; o.vr = (Math.random() - 0.5) * 120;
    });
    if (still) draw(0);
  });
  window.addEventListener('resize', lay);
  lay(); board.classList.add('ready');
  if (!still) { last = performance.now(); raf = window.requestAnimationFrame(frame); }
})();
