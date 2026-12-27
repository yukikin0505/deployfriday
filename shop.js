/* Shop page: merch on a pegboard. Drag, throw, tap to flip. Stickers stick where you leave them, the badge trails a strap that floats on its own. */
(function () {
  var board = document.getElementById('board'), bar = document.querySelector('.bar');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, S = 1, small = false, top = 10, held = null, last = 0, clock = 0;
  function nums(el, a) { var v = el.getAttribute(a); return v ? v.split(',').map(Number) : null; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var its = Array.prototype.map.call(board.querySelectorAll('.it'), function (el, i) {
    return { el: el, d: nums(el, 'data-w'), m: nums(el, 'data-m'), hit: nums(el, 'data-hit'), w: el.offsetWidth, h: el.offsetHeight, x: 0, y: 0, r: 0, px: 0, py: 0, pr: 0, vx: 0, vy: 0, vr: 0, lift: 0, a: i * 2.4, z: 0,
      flip: el.querySelector('.fl'), stk: el.classList.contains('stk'), hang: el.classList.contains('hang'), on: null };
  });
  var badge = its.filter(function (o) { return o.hang; })[0];

  /* the strap: a loose loop of small links, both ends in the badge's clip, drifting as if there were no gravity */
  var cv = document.getElementById('strap'), ctx = cv.getContext('2d'), tex = new Image(), dpr = 1;
  var N = 52, LEN = 470, CLIP = 7, P = [], C = null, seg = 1, turn = 1, acc = 0, mouse = null;
  tex.onload = function () { drawStrap(); };
  tex.src = 'strap.webp';
  function clip() { /* where the strap meets the badge */
    var a = badge.pr * Math.PI / 180, d = (badge.h / 2 - CLIP) * S;
    C = { x: badge.px + Math.sin(a) * d, y: badge.py - Math.cos(a) * d, ux: Math.sin(a), uy: -Math.cos(a) };
  }
  function buildStrap() {
    var i, L = LEN * S, R = L / 6.6; seg = L / (N - 1); P = []; clip();
    for (i = 0; i < N; i++) { var t = i / (N - 1) * Math.PI * 2, x = C.x + C.ux * R * (1 - Math.cos(t)) * 1.15 + C.uy * R * Math.sin(t) * 0.7, y = C.y + C.uy * R * (1 - Math.cos(t)) * 1.15 - C.ux * R * Math.sin(t) * 0.7; P.push({ x: x, y: y, ox: x, oy: y, w: 1 }); }
    var A = 0; for (i = 0; i < N; i++) { var q = P[(i + 1) % N]; A += P[i].x * q.y - q.x * P[i].y; } turn = A < 0 ? -1 : 1;
  }
  function link(a, b, d, k, only) {
    var x = b.x - a.x, y = b.y - a.y, l = Math.sqrt(x * x + y * y) || 0.001;
    if (only === 1 && l < d) return; if (only === -1 && l > d) return;
    var f = (l - d) / l * k / (a.w + b.w); a.x += x * f * a.w; a.y += y * f * a.w; b.x -= x * f * b.w; b.y -= y * f * b.w;
  }
  function pins() {
    var k = 4 * S, a = P[0], b = P[N - 1]; a.x = C.x + C.uy * k; a.y = C.y - C.ux * k; b.x = C.x - C.uy * k; b.y = C.y + C.ux * k;
  }
  function tick(h) {
    var i, n, area = 0, full = LEN * S * LEN * S / 12.57, t = clock, f = still ? 0 : 1; clip();
    for (i = 0; i < N; i++) { var q = P[(i + 1) % N]; area += P[i].x * q.y - q.x * P[i].y; }
    area /= 2; var push = clamp(0.55 - area * turn / full, -0.2, 0.9) * 2400 * S * turn; /* keeps the loop open, and undoes it when it folds over itself */
    P.forEach(function (p, j) {
      var a = P[Math.max(0, j - 1)], b = P[Math.min(N - 1, j + 1)], tx = b.x - a.x, ty = b.y - a.y, l = Math.sqrt(tx * tx + ty * ty) || 1, vx = (p.x - p.ox) * 0.984, vy = (p.y - p.oy) * 0.984;
      var fx = (Math.sin(p.y / S * 0.013 + t * 0.62) + Math.sin(p.x / S * 0.009 - t * 0.41 + 2)) * 150 * S * f + ty / l * push + C.ux * 60 * S, fy = (Math.sin(p.x / S * 0.012 - t * 0.53 + 1) + Math.sin(p.y / S * 0.010 + t * 0.37)) * 150 * S * f - tx / l * push + C.uy * 60 * S;
      if (p.x < 14) fx += (14 - p.x) * 60; if (p.x > W - 14) fx -= (p.x - W + 14) * 60; if (p.y < -40) fy += (-40 - p.y) * 40; if (p.y > H - 14) fy -= (p.y - H + 14) * 60;
      p.ox = p.x; p.oy = p.y; p.x += vx + fx * h * h; p.y += vy + fy * h * h;
    });
    P[0].w = P[N - 1].w = 0;
    for (n = 0; n < 22; n++) {
      pins();
      for (i = 1; i < 5; i++) { var k = 0.2 / i; [P[i], P[N - 1 - i]].forEach(function (p) { p.x += (C.x + C.ux * seg * i - p.x) * k; p.y += (C.y + C.uy * seg * i - p.y) * k; }); } /* leaves the clip straight */
      for (i = 0; i < N - 1; i++) link(P[i], P[i + 1], seg, 1, 0);
      if (n % 4 === 0) { for (i = 0; i < N - 2; i++) link(P[i], P[i + 2], seg * 1.93, 0.3, -1); for (i = 0; i < N - 5; i++) link(P[i], P[i + 5], seg * 4.5, 0.3, -1); for (i = 0; i < N - 11; i++) link(P[i], P[i + 11], seg * 7, 0.22, -1); }
    }
    pins();
  }
  function drawStrap() {
    if (!P.length) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var w = 21.3 * S, pts = [], i, k;
    for (i = 0; i < N - 1; i++) { /* smooth the links */
      var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(N - 1, i + 2)];
      for (k = 0; k < 3; k++) { var t = k / 3, t2 = t * t, t3 = t2 * t; pts.push([0.5 * (2 * b.x + (c.x - a.x) * t + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * t2 + (3 * b.x - a.x - 3 * c.x + d.x) * t3), 0.5 * (2 * b.y + (c.y - a.y) * t + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * t2 + (3 * b.y - a.y - 3 * c.y + d.y) * t3)]); }
    }
    pts.push([P[N - 1].x, P[N - 1].y]);
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.lineWidth = w * 0.84; ctx.strokeStyle = '#0B1E8C'; ctx.shadowColor = 'rgba(11,11,18,0.36)'; ctx.shadowBlur = 9 * dpr; ctx.shadowOffsetY = 9 * dpr;
    ctx.beginPath(); pts.forEach(function (p, j) { if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.restore();
    if (!tex.naturalWidth) return;
    var th = tex.naturalHeight, tw = tex.naturalWidth, sc = th / w, step = seg / 3 * sc, u = 0;
    for (i = 0; i < pts.length - 1; i++) {
      var p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.sqrt(dx * dx + dy * dy);
      if (l < 0.05) { u += step; continue; }
      dx /= l; dy /= l;
      var ph = Math.sin(i * 0.085 - clock * 0.9) * 0.62 + Math.sin(i * 0.043 + clock * 0.55) * 0.5, ed = Math.min(1, Math.min(i, pts.length - 2 - i) / 14); ph *= ed;
      var ww = w * (0.72 + 0.28 * Math.cos(ph * 2)), sx = u % tw, sw = Math.min(step, tw - sx);
      ctx.setTransform(dpr * dx, dpr * dy, -dpr * dy, dpr * dx, dpr * p[0], dpr * p[1]);
      ctx.drawImage(tex, sx, 0, Math.max(1, sw), th, -0.4, -ww / 2, l + 1.3, ww);
      ctx.fillStyle = ph > 0 ? 'rgba(170,185,255,' + (ph * 0.17).toFixed(3) + ')' : 'rgba(4,8,50,' + (-ph * 0.36).toFixed(3) + ')';
      ctx.fillRect(-0.4, -ww / 2, l + 0.8, ww);
      u += step;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function run(n) { for (var i = 0; i < n; i++) tick(1 / 120); }

  function lay() {
    var w = board.clientWidth, h = board.clientHeight, sm = w < 760, first = !W || sm !== small, ow = W, oh = H;
    small = sm; W = w; H = h;
    S = sm ? clamp(w / 720, 0.46, 1) : clamp(Math.min(w / 1400, h / 600), 0.5, 1.35);
    its.forEach(function (o) {
      var p = sm ? o.m : o.d;
      if (first) { o.x = p[0] * w; o.y = p[1] * h; o.r = p[2]; o.on = null; } else { o.x *= w / ow; o.y *= h / oh; }
    });
    dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    draw(clock); if (first || !P.length) { buildStrap(); run(still ? 500 : 160); } else { buildStrap(); run(120); }
    draw(clock);
  }
  function draw(t) {
    its.forEach(function (o) {
      if (o.stk) return;
      var b = still || o === held ? 0 : 1;
      o.px = o.x + Math.sin(t * 0.45 + o.a) * 3 * b; o.py = o.y + Math.sin(t * 0.7 + o.a * 1.7) * 5 * b; o.pr = o.r + Math.sin(t * 0.5 + o.a) * 0.7 * b;
      put(o, S * (1 + o.lift * 0.06));
    });
    its.forEach(function (o) {
      if (!o.stk) return;
      if (o.on && o !== held) {
        var q = o.on, a = q.pr * Math.PI / 180, k = S * (1 + q.lift * 0.06);
        o.px = q.px + (o.lx * Math.cos(a) - o.ly * Math.sin(a)) * k; o.py = q.py + (o.lx * Math.sin(a) + o.ly * Math.cos(a)) * k; o.pr = q.pr + o.lr;
        o.x = o.px; o.y = o.py; o.r = o.pr; o.el.classList.toggle('hid', q.flip.classList.contains('on') !== o.back);
        put(o, k);
      } else { o.px = o.x; o.py = o.y; o.pr = o.r; put(o, S * (1 + o.lift * 0.09)); }
    });
    drawStrap();
  }
  function put(o, s) { o.el.style.transform = 'translate(' + (o.px - o.w / 2).toFixed(2) + 'px,' + (o.py - o.h / 2).toFixed(2) + 'px) rotate(' + o.pr.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')'; }
  function frame(now) {
    var dt = Math.min(0.04, Math.max(0, (now - last) / 1000)); last = now; clock += dt;
    its.forEach(function (o) {
      o.lift += ((o === held ? 1 : 0) - o.lift) * Math.min(1, dt * 14);
      if (o === held || o.stk) return;
      var k = Math.exp(-2.1 * dt);
      o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; o.vx *= k; o.vy *= k; o.vr *= k;
      var mx = o.w * S * 0.42, my = o.h * S * 0.42;
      if (o.x < mx) { o.x = mx; o.vx = Math.abs(o.vx) * 0.6; o.vr *= -1; } if (o.x > W - mx) { o.x = W - mx; o.vx = -Math.abs(o.vx) * 0.6; o.vr *= -1; }
      if (o.y < my) { o.y = my; o.vy = Math.abs(o.vy) * 0.6; } if (o.y > H - my) { o.y = H - my; o.vy = -Math.abs(o.vy) * 0.6; }
    });
    acc = Math.min(0.05, acc + dt); while (acc >= 1 / 120) { tick(1 / 120); acc -= 1 / 120; }
    draw(clock);
    window.requestAnimationFrame(frame);
  }
  function setZ(o, z) { o.z = z; o.el.style.zIndex = z; }
  function raise(o) {
    if (o.hang) cv.style.zIndex = ++top;
    setZ(o, ++top + (o.stk && o === held ? 200000 : 0));
    if (!o.stk) its.filter(function (s) { return s.on === o; }).sort(function (a, b) { return a.z - b.z; }).forEach(function (s) { setZ(s, ++top); });
  }
  function stick(o) { /* onto whatever is underneath: the merch, the wall or the menu bar */
    o.on = null;
    if (o.y < 0) { setZ(o, 200000 + ++top); }
    else {
      its.filter(function (q) { return q.hit; }).sort(function (a, b) { return b.z - a.z; }).some(function (q) {
        var a = -q.pr * Math.PI / 180, dx = (o.x - q.px) / S, dy = (o.y - q.py) / S, x = dx * Math.cos(a) - dy * Math.sin(a), y = dx * Math.sin(a) + dy * Math.cos(a), fx = x / q.w + 0.5, fy = y / q.h + 0.5;
        if (fx < q.hit[0] || fx > q.hit[2] || fy < q.hit[1] || fy > q.hit[3]) return false;
        o.on = q; o.lx = x; o.ly = y; o.lr = o.r - q.pr; o.back = q.flip.classList.contains('on'); return true;
      });
      setZ(o, ++top);
    }
    o.el.classList.remove('set'); void o.el.offsetWidth; o.el.classList.add('set');
  }
  function tap(o) {
    if (o.flip) { o.flip.classList.toggle('on'); return; }
    o.r += 15; stick(o);
  }
  its.forEach(function (o) {
    var sx, sy, ox, oy, lx, ly, lt, moved;
    o.el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      held = o; moved = false; sx = lx = e.clientX; sy = ly = e.clientY; lt = e.timeStamp; o.vx = o.vy = 0;
      if (o.stk) { o.x = o.px; o.y = o.py; o.r = o.pr; o.on = null; }
      ox = o.x; oy = o.y;
      try { o.el.setPointerCapture(e.pointerId); } catch (x2) {}
      raise(o); o.el.classList.add('held');
    });
    o.el.addEventListener('pointermove', function (e) {
      if (held !== o) return;
      var dx = e.clientX - sx, dy = e.clientY - sy, dt = Math.max(1, e.timeStamp - lt) / 1000;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      o.x = clamp(ox + dx, 0, W); o.y = clamp(oy + dy, o.stk ? -bar.offsetHeight : 0, H);
      o.vx = o.vx * 0.6 + (e.clientX - lx) / dt * 0.4; o.vy = o.vy * 0.6 + (e.clientY - ly) / dt * 0.4;
      if (!o.stk) o.r += clamp((e.clientX - lx) * 0.12, -3, 3);
      lx = e.clientX; ly = e.clientY; lt = e.timeStamp;
      if (still) { draw(0); if (o.hang) { run(12); drawStrap(); } }
    });
    function up(e) {
      if (held !== o) return;
      held = null; o.el.classList.remove('held');
      var click = !moved && e.type === 'pointerup';
      if (o.stk) { if (click) tap(o); else stick(o); if (still) draw(0); return; }
      if (click) { o.vx = o.vy = 0; tap(o); return; }
      if (e.timeStamp - lt > 90) { o.vx = o.vy = 0; }
      o.vx = clamp(o.vx, -1700, 1700); o.vy = clamp(o.vy, -1700, 1700); o.vr = o.vx * 0.05;
    }
    o.el.addEventListener('pointerup', up); o.el.addEventListener('pointercancel', up);
    o.el.addEventListener('focus', function () { if (o.el.matches(':focus-visible')) raise(o); });
    o.el.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (k) {
        o.x = clamp(o.px + k[0] * 24, 0, W); o.y = clamp(o.py + k[1] * 24, 0, H); if (o.stk) { o.r = o.pr; stick(o); }
        draw(clock); e.preventDefault();
      } else if (e.key === 'Enter' || e.key === ' ') { tap(o); if (still) draw(0); e.preventDefault(); }
    });
  });
  board.addEventListener('pointermove', function (e) { /* brushing past the strap pushes it */
    if (held || still) return;
    var b = board.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (mouse) { var dx = clamp(x - mouse[0], -30, 30), dy = clamp(y - mouse[1], -30, 30); P.forEach(function (p) { var d = Math.abs(p.x - x) + Math.abs(p.y - y); if (d < 46) { var f = (1 - d / 46) * 0.22; p.ox -= dx * f; p.oy -= dy * f; } }); }
    mouse = [x, y];
  });
  window.addEventListener('resize', lay);
  its.forEach(function (o) { if (o.hang) cv.style.zIndex = ++top; setZ(o, ++top); });
  lay(); board.classList.add('ready');
  if (!still) { last = performance.now(); window.requestAnimationFrame(frame); }
})();
