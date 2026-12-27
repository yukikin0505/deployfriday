/* Shop page: merch on a pegboard. Drag, throw, tap to flip. Stickers stick where you leave them, the badge hangs from a strap. */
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

  /* the strap: a loop of small links over two pegs, both ends in the badge's clip */
  var cv = document.getElementById('strap'), ctx = cv.getContext('2d'), tex = new Image(), dpr = 1;
  var N = 54, SIDE = 232, CLIP = 7, MASS = 116, GAP = 64, P = [], C = null, B = null, seg = 1, i1 = 0, i2 = 0, A = { x: 0, y: 0, tx: 0, ty: 0 }, acc = 0, grip = { u: 1, v: 0, x: 0, y: 0 }, hand = { x: 0, y: 0, v: 0, a: 0, w: 0 }, mouse = null;
  tex.onload = function () { drawStrap(); };
  tex.src = 'strap.webp';
  function gap() { return small ? 32 : GAP; }
  function hole(v, size) { var o = size / 2 - 96 + 15.7; return o + Math.round((v - o) / 32) * 32; }
  function hangY() { var s = SIDE * S, g = gap() / 2; return Math.sqrt(Math.max(1, s * s * 0.945 - g * g)); }
  function pegTo(x, y, now) {
    A.tx = clamp(hole(x - gap() / 2, W), 12, W - gap() - 12); A.ty = clamp(hole(y, H), 14, Math.max(14, H - 60));
    if (now) { A.x = A.tx; A.y = A.ty; }
  }
  function buildStrap() {
    var g = gap(), s = SIDE * S, t = g * 1.05, L = s * 2 + t; seg = L / (N - 1); i1 = Math.round(s / seg); i2 = N - 1 - i1; P = [];
    var cx = A.x + g / 2, cy = A.y + hangY();
    C = { x: cx, y: cy, ox: cx, oy: cy, w: 0.05 }; B = { x: cx, y: cy + MASS * S, ox: cx, oy: cy + MASS * S, w: 0.025 };
    for (var i = 0; i < N; i++) {
      var x, y, k;
      if (i <= i1) { k = i / i1; x = cx + (A.x - cx) * k; y = cy + (A.y - cy) * k; } else if (i < i2) { x = A.x + g * (i - i1) / (i2 - i1); y = A.y; } else { k = (i - i2) / (N - 1 - i2); x = A.x + g + (cx - A.x - g) * k; y = A.y + (cy - A.y) * k; }
      P.push({ x: x, y: y, ox: x, oy: y, w: 1 });
    }
  }
  function link(a, b, d, k, only) {
    var x = b.x - a.x, y = b.y - a.y, l = Math.sqrt(x * x + y * y) || 0.001;
    if (only === 1 && l < d) return; if (only === -1 && l > d) return;
    var f = (l - d) / l * k / (a.w + b.w); a.x += x * f * a.w; a.y += y * f * a.w; b.x -= x * f * b.w; b.y -= y * f * b.w;
  }
  function pins() {
    var q = P[i1], e = P[i2]; q.x = A.x; q.y = A.y; e.x = A.x + gap(); e.y = A.y;
    var x = B.x - C.x, y = B.y - C.y, l = Math.sqrt(x * x + y * y) || 1, k = 4 * S; x /= l; y /= l;
    P[0].x = C.x - y * -k; P[0].y = C.y + x * -k; P[N - 1].x = C.x - y * k; P[N - 1].y = C.y + x * k;
  }
  function tick(h) {
    var g = 2600 * S, i, n, all = P.concat([C, B]);
    A.x += (A.tx - A.x) * Math.min(1, h * 16); A.y += (A.ty - A.y) * Math.min(1, h * 16);
    all.forEach(function (p, j) {
      var heavy = j >= N, damp = heavy ? 0.9965 : 0.987, vx = (p.x - p.ox) * damp, vy = (p.y - p.oy) * damp;
      var wind = still ? 0 : (Math.sin(clock * 1.3 + p.y * 0.012) + Math.sin(clock * 2.9 + j * 0.35) * 0.6) * (heavy ? 34 : 900) * S;
      p.ox = p.x; p.oy = p.y; p.x += vx + wind * h * h; p.y += vy + g * h * h;
    });
    if (held === badge) { /* in the hand it sways behind the pointer, the right way up */
      var fx = hand.x + (grip.x - hand.x) * Math.min(1, h * 45), fy = hand.y + (grip.y - hand.y) * Math.min(1, h * 45), nv = (fx - hand.x) / h;
      hand.w += (-130 * hand.a - 8 * hand.w) * h - (nv - hand.v) * 0.0042; hand.a = clamp(hand.a + hand.w * h, -0.8, 0.8); hand.x = fx; hand.y = fy; hand.v = nv;
      var sa = Math.sin(hand.a), ca = Math.cos(hand.a), len = MASS * S;
      C.x = fx - sa * grip.u * len + ca * grip.v; C.y = fy - ca * grip.u * len - sa * grip.v; B.x = C.x + sa * len; B.y = C.y + ca * len;
    }
    if (held === badge) { /* the strap comes along when it is pulled tight */
      var s = SIDE * S * 0.99, mx = A.x + gap() / 2, dx = C.x - mx, dy = C.y - A.y, l = Math.sqrt(dx * dx + dy * dy);
      if (l > s) { A.x += dx * (1 - s / l); A.y += dy * (1 - s / l); A.tx = A.x; A.ty = A.y; }
    }
    for (n = 0; n < 26; n++) {
      if (held !== badge) link(C, B, MASS * S, 1, 0);
      pins();
      for (i = 0; i < N - 1; i++) { var a = P[i], b = P[i + 1], wa = a.w, wb = b.w; if (i === i1 || i === i2) a.w = 0; if (i + 1 === i1 || i + 1 === i2) b.w = 0; if (i === 0) a.w = 0; if (i + 1 === N - 1) b.w = 0; link(a, b, seg, 1, 1); a.w = wa; b.w = wb; }
      if (n % 5 === 0) for (i = 0; i < N - 2; i++) link(P[i], P[i + 2], seg * 1.55, 0.12, -1);
      /* the badge hangs from both sides of the loop */
      if (held !== badge) [[A.x, A.y], [A.x + gap(), A.y]].forEach(function (p) {
        var x = C.x - p[0], y = C.y - p[1], l = Math.sqrt(x * x + y * y) || 1, m = seg * i1 * 0.972; if (l > m) { C.x -= x * (1 - m / l) * 0.9; C.y -= y * (1 - m / l) * 0.9; }
      });
    }
    pins();
  }
  function drawStrap() {
    if (!P.length) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var w = 21.3 * S, pts = [], i, k;
    for (i = 0; i < N - 1; i++) { /* smooth the links */
      var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(N - 1, i + 2)];
      if (i === i1 || i === i2) a = b; if (i + 1 === i1 || i + 1 === i2) d = c;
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
      var ph = Math.sin(i * 0.115 - clock * 1.7) * 0.5 + Math.sin(i * 0.05 + clock * 0.9) * 0.4, ed = Math.min(1, Math.min(i, pts.length - 2 - i) / 14); ph *= ed;
      var ww = w * (0.8 + 0.2 * Math.cos(ph * 1.8)), sx = u % tw, sw = Math.min(step, tw - sx);
      ctx.setTransform(dpr * dx, dpr * dy, -dpr * dy, dpr * dx, dpr * p[0], dpr * p[1]);
      ctx.drawImage(tex, sx, 0, Math.max(1, sw), th, -0.4, -ww / 2, l + 1.3, ww);
      ctx.fillStyle = ph > 0 ? 'rgba(170,185,255,' + (ph * 0.17).toFixed(3) + ')' : 'rgba(4,8,50,' + (-ph * 0.36).toFixed(3) + ')';
      ctx.fillRect(-0.4, -ww / 2, l + 0.8, ww);
      u += step;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    [P[i1], P[i2]].forEach(function (p) { /* the pegs */
      var r = Math.max(4, 6.5 * S), gr = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.1, p.x, p.y, r);
      gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.55, '#C9CBD2'); gr.addColorStop(1, '#7E818C');
      ctx.save(); ctx.shadowColor = 'rgba(11,11,18,0.45)'; ctx.shadowBlur = 4 * dpr; ctx.shadowOffsetY = 3 * dpr; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.restore();
    });
  }
  function run(n) { for (var i = 0; i < n; i++) tick(1 / 120); }

  function lay() {
    var w = board.clientWidth, h = board.clientHeight, sm = w < 760, first = !W || sm !== small, ow = W, oh = H;
    small = sm; W = w; H = h;
    S = sm ? clamp(w / 720, 0.46, 1) : clamp(Math.min(w / 1400, h / 600), 0.5, 1.35);
    its.forEach(function (o) {
      if (o.hang) return;
      var p = sm ? o.m : o.d;
      if (first) { o.x = p[0] * w; o.y = p[1] * h; o.r = p[2]; o.on = null; } else { o.x *= w / ow; o.y *= h / oh; }
    });
    dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var bp = sm ? badge.m : badge.d;
    if (first) pegTo(bp[0] * w, bp[1] * h, true); else pegTo((A.tx + gap() / 2) * w / ow, A.ty * h / oh, true);
    buildStrap(); run(still ? 400 : 60);
    draw(clock);
  }
  function draw(t) {
    its.forEach(function (o) {
      if (o.stk) return;
      if (o.hang) {
        o.pr = Math.atan2(B.y - C.y, B.x - C.x) * 180 / Math.PI - 90; var a = o.pr * Math.PI / 180, d = (o.h / 2 - CLIP) * S;
        o.px = C.x - Math.sin(a) * d; o.py = C.y + Math.cos(a) * d;
      } else {
        var b = still || o === held ? 0 : 1;
        o.px = o.x + Math.sin(t * 0.45 + o.a) * 3 * b; o.py = o.y + Math.sin(t * 0.7 + o.a * 1.7) * 5 * b; o.pr = o.r + Math.sin(t * 0.5 + o.a) * 0.7 * b;
      }
      put(o, S * (1 + (o.hang ? 0 : o.lift * 0.06)));
    });
    its.forEach(function (o) {
      if (!o.stk) return;
      if (o.on && o !== held) {
        var q = o.on, a = q.pr * Math.PI / 180, k = S * (1 + (q.hang ? 0 : q.lift * 0.06));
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
      if (o === held || o.stk || o.hang) return;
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
    o.r += (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 10); stick(o);
  }
  its.forEach(function (o) {
    var sx, sy, ox, oy, lx, ly, lt, moved;
    o.el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      held = o; moved = false; sx = lx = e.clientX; sy = ly = e.clientY; lt = e.timeStamp; o.vx = o.vy = 0;
      if (o.stk) { o.x = o.px; o.y = o.py; o.r = o.pr; o.on = null; }
      if (o.hang) {
        var b = board.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, a = o.pr * Math.PI / 180, dx = x - C.x, dy = y - C.y;
        grip = { u: (-dx * Math.sin(a) + dy * Math.cos(a)) / (MASS * S), v: -(dx * Math.cos(a) + dy * Math.sin(a)), x: x, y: y }; hand = { x: x, y: y, v: 0, a: Math.atan2(B.x - C.x, B.y - C.y), w: 0 };
      }
      ox = o.x; oy = o.y;
      try { o.el.setPointerCapture(e.pointerId); } catch (x2) {}
      raise(o); o.el.classList.add('held');
    });
    o.el.addEventListener('pointermove', function (e) {
      if (held !== o) return;
      var dx = e.clientX - sx, dy = e.clientY - sy, dt = Math.max(1, e.timeStamp - lt) / 1000;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (o.hang) { var b = board.getBoundingClientRect(); grip.x = clamp(e.clientX - b.left, 0, W); grip.y = clamp(e.clientY - b.top, 0, H); if (still) { run(20); draw(0); } return; }
      o.x = clamp(ox + dx, 0, W); o.y = clamp(oy + dy, o.stk ? -bar.offsetHeight : 0, H);
      o.vx = o.vx * 0.6 + (e.clientX - lx) / dt * 0.4; o.vy = o.vy * 0.6 + (e.clientY - ly) / dt * 0.4;
      if (!o.stk) o.r += clamp((e.clientX - lx) * 0.12, -3, 3);
      lx = e.clientX; ly = e.clientY; lt = e.timeStamp;
      if (still) draw(0);
    });
    function up(e) {
      if (held !== o) return;
      held = null; o.el.classList.remove('held');
      var click = !moved && e.type === 'pointerup';
      if (o.stk) { if (click) tap(o); else stick(o); if (still) draw(0); return; }
      if (o.hang) { if (click) tap(o); else { pegTo(C.x, C.y - hangY()); [C, B].forEach(function (p) { p.ox = p.x - clamp(p.x - p.ox, -7, 7); p.oy = p.y - clamp(p.y - p.oy, -5, 7); }); } if (still) { run(500); draw(0); } return; }
      if (click) { o.vx = o.vy = 0; tap(o); return; }
      if (e.timeStamp - lt > 90) { o.vx = o.vy = 0; }
      o.vx = clamp(o.vx, -1700, 1700); o.vy = clamp(o.vy, -1700, 1700); o.vr = o.vx * 0.05;
    }
    o.el.addEventListener('pointerup', up); o.el.addEventListener('pointercancel', up);
    o.el.addEventListener('focus', function () { if (o.el.matches(':focus-visible')) raise(o); });
    o.el.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (k) {
        if (o.hang) { pegTo(A.tx + gap() / 2 + k[0] * 32, A.ty + k[1] * 32); if (still) run(500); }
        else { o.x = clamp(o.px + k[0] * 24, 0, W); o.y = clamp(o.py + k[1] * 24, 0, H); if (o.stk) { o.r = o.pr; stick(o); } }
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
