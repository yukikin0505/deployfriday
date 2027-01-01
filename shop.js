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
  var cv = document.getElementById('strap'), gl = cv.getContext('webgl', { antialias: true, premultipliedAlpha: true }), tex = new Image(), dpr = 1;
  var N = 84, LEN = 1080, CLIP = 7, P = [], C = null, seg = 1, turn = 1, acc = 0, mouse = null;
  var flat = null, skins = []; /* plain 2d drawing for browsers without WebGL */
  if (!gl) flat = cv.getContext('2d');
  tex.onload = function () { gpu(); skin(); drawStrap(); };
  tex.src = 'strap.webp?v=2';
  function clip() { /* where the strap meets the badge */
    var a = badge.pr * Math.PI / 180, d = (badge.h / 2 - CLIP) * S;
    C = { x: badge.px + Math.sin(a) * d, y: badge.py - Math.cos(a) * d, ux: Math.sin(a), uy: -Math.cos(a) };
  }
  function buildStrap() {
    var i, L = LEN * S, R = L / 7.4; seg = L / (N - 1); P = []; clip();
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
    area /= 2; var push = clamp(0.34 - area * turn / full, -0.2, 0.6) * 2000 * S * turn; /* keeps the loop open, and undoes it when it folds over itself */
    P.forEach(function (p, j) {
      var a = P[Math.max(0, j - 1)], b = P[Math.min(N - 1, j + 1)], tx = b.x - a.x, ty = b.y - a.y, l = Math.sqrt(tx * tx + ty * ty) || 1, vx = (p.x - p.ox) * 0.90, vy = (p.y - p.oy) * 0.90;
      var fx = (Math.sin(p.y / S * 0.013 + t * 0.26) + Math.sin(p.x / S * 0.009 - t * 0.17 + 2)) * 42 * S * f + ty / l * push + C.ux * 26 * S, fy = (Math.sin(p.x / S * 0.012 - t * 0.22 + 1) + Math.sin(p.y / S * 0.010 + t * 0.15)) * 42 * S * f - tx / l * push + C.uy * 26 * S;
      if (p.x < 14) fx += (14 - p.x) * 60; if (p.x > W - 14) fx -= (p.x - W + 14) * 60; if (p.y < 10) fy += (10 - p.y) * 40; if (p.y > H - 14) fy -= (p.y - H + 14) * 60;
      p.ox = p.x; p.oy = p.y; p.x += vx + fx * h * h; p.y += vy + fy * h * h;
    });
    P[0].w = P[N - 1].w = 0;
    for (n = 0; n < 2; n++) { /* a strap bends in wide curves, not crinkles */
      var m = P.map(function (p, j) { var a = P[Math.max(0, j - 1)], b = P[Math.min(N - 1, j + 1)], c = P[Math.max(0, j - 3)], d = P[Math.min(N - 1, j + 3)]; return j < 3 || j > N - 4 ? [0, 0] : [((a.x + b.x) / 2 - p.x) * 0.3 + ((a.x + b.x) * 0.625 - (c.x + d.x) * 0.125 - p.x) * 0.3, ((a.y + b.y) / 2 - p.y) * 0.3 + ((a.y + b.y) * 0.625 - (c.y + d.y) * 0.125 - p.y) * 0.3]; });
      P.forEach(function (p, j) { p.x += m[j][0]; p.y += m[j][1]; p.ox += m[j][0]; p.oy += m[j][1]; });
    }
    for (n = 0; n < 56; n++) {
      pins();
      for (i = 1; i < 5; i++) { var k = 0.2 / i; [P[i], P[N - 1 - i]].forEach(function (p) { p.x += (C.x + C.ux * seg * i - p.x) * k; p.y += (C.y + C.uy * seg * i - p.y) * k; }); } /* leaves the clip straight */
      if (n % 2) for (i = N - 2; i >= 0; i--) link(P[i], P[i + 1], seg, 1, 0); else for (i = 0; i < N - 1; i++) link(P[i], P[i + 1], seg, 1, 0);
      if (n % 4 === 0) { for (i = 0; i < N - 2; i++) link(P[i], P[i + 2], seg * 1.93, 0.3, -1); for (i = 0; i < N - 5; i++) link(P[i], P[i + 5], seg * 4.5, 0.3, -1); for (i = 0; i < N - 11; i++) link(P[i], P[i + 11], seg * 7, 0.22, -1); }
    }
    pins();
  }
  /* the strap is one smooth textured ribbon */
  var pr = null, vb = null, loc = {}, VS = 'attribute vec2 p;attribute vec3 q;uniform vec2 r;varying vec3 v;void main(){v=q;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}',
    FS = 'precision highp float;varying vec3 v;uniform sampler2D s;uniform float sh;void main(){float e=abs(v.y);if(sh>.5){float a=(1.-smoothstep(.15,1.,e))*.34;gl_FragColor=vec4(.043*a,.043*a,.07*a,a);return;}vec3 c=texture2D(s,vec2(v.x,v.y*.5+.5)).rgb;float l=.90+v.z*.24-.22*smoothstep(.7,1.,e)+.05*(1.-e*e);c=c*l;gl_FragColor=vec4(clamp(c,0.,1.),1.);}';
  function gpu() {
    if (!gl || gl.isContextLost()) return;
    pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (d) { var h = gl.createShader(d[0]); gl.shaderSource(h, d[1]); gl.compileShader(h); gl.attachShader(pr, h); });
    gl.linkProgram(pr); gl.useProgram(pr);
    loc = { p: gl.getAttribLocation(pr, 'p'), q: gl.getAttribLocation(pr, 'q'), r: gl.getUniformLocation(pr, 'r'), sh: gl.getUniformLocation(pr, 'sh') };
    vb = gl.createBuffer(); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tex); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  cv.addEventListener('webglcontextlost', function () { /* the graphics card gave up: carry on with the plain drawing */
    var c = cv.cloneNode(false); cv.parentNode.replaceChild(c, cv); cv = c; gl = pr = null; flat = cv.getContext('2d'); skin(); drawStrap();
  });
  function skin() { /* the strap's pattern at its drawn size, in a few shades from turned away to facing the light */
    if (!flat || !tex.width) return;
    var h = Math.max(4, Math.round(21.3 * S * dpr)), w = h * 8; skins = [];
    for (var i = 0; i < 9; i++) {
      var c = document.createElement('canvas'), x = c.getContext('2d'), l = 0.9 + (i / 4 - 1) * 0.24; c.width = w * 2; c.height = h;
      x.imageSmoothingQuality = 'high'; x.drawImage(tex, 0, 0, w, h); x.drawImage(tex, w, 0, w, h);
      x.fillStyle = l < 1 ? 'rgba(0,0,0,' + (1 - l) + ')' : 'rgba(255,255,255,' + (l - 1) + ')'; x.fillRect(0, 0, w * 2, h);
      var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(0.15, 'rgba(0,0,0,0)'); g.addColorStop(0.85, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = g; x.fillRect(0, 0, w * 2, h);
      skins.push(c);
    }
  }
  function drawFlat(pts) {
    if (!skins.length) return;
    var x = flat, i, h = skins[0].height, w = h * 8, v = strip(pts, 1, 0), n = pts.length;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.lineJoin = x.lineCap = 'round'; x.beginPath(); pts.forEach(function (p, j) { x.lineTo(p[0], p[1] + 8 * S); });
    [26, 21, 16, 11].forEach(function (q) { x.lineWidth = q * S; x.strokeStyle = 'rgba(11,11,18,.075)'; x.stroke(); });
    for (i = 0; i < n - 1; i++) {
      var o = i * 10, ax = (v[o] + v[o + 5]) / 2, ay = (v[o + 1] + v[o + 6]) / 2, q = o + 10, bx = (v[q] + v[q + 5]) / 2, by = (v[q + 1] + v[q + 6]) / 2, dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy);
      if (len < 0.01) continue;
      var ht = Math.sqrt(Math.pow(v[o + 5] - v[o], 2) + Math.pow(v[o + 6] - v[o + 1], 2)), tx = dx / len, ty = dy / len, more = 0.9, u = (v[o + 2] % 1) * w, k = w / (21.3 * S * 8), c = skins[Math.round((v[o + 4] + 1) * 4)];
      x.setTransform(tx * dpr, ty * dpr, -ty * dpr, tx * dpr, ax * dpr, ay * dpr);
      x.drawImage(c, u, 0, (len + more) * k, h, 0, -ht / 2, len + more, ht);
    }
  }
  function strip(pts, half, dy) {
    var out = [], w = 21.3 * S, rep = w * 8, n = pts.length, u = 0;
    for (var i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], p = pts[i], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.sqrt(tx * tx + ty * ty) || 1; tx /= l; ty /= l;
      if (i) { var dx = p[0] - pts[i - 1][0], d2 = p[1] - pts[i - 1][1]; u += Math.sqrt(dx * dx + d2 * d2); }
      var ed = Math.min(1, Math.min(i, n - 1 - i) / (n / 19)), ph = (Math.sin(u / S * 0.0125 - clock * 0.16) * 0.75 + Math.sin(u / S * 0.0068 + clock * 0.10 + 1) * 0.5) * ed;
      var h = half * w / 2 * (half > 1 ? 1 : 0.42 + 0.58 * Math.cos(ph)), nx = -ty, ny = tx, z = Math.sin(ph);
      out.push(p[0] - nx * h, p[1] - ny * h + dy, u / rep, -1, z, p[0] + nx * h, p[1] + ny * h + dy, u / rep, 1, z);
    }
    return new Float32Array(out);
  }
  function drawStrap() {
    if (!P.length || !(pr || flat)) return;
    var pts = [], i, k, K = 6;
    for (i = 0; i < N - 1; i++) { /* a smooth curve through the links */
      var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(N - 1, i + 2)];
      for (k = 0; k < K; k++) { var t = k / K, t2 = t * t, t3 = t2 * t; pts.push([0.5 * (2 * b.x + (c.x - a.x) * t + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * t2 + (3 * b.x - a.x - 3 * c.x + d.x) * t3), 0.5 * (2 * b.y + (c.y - a.y) * t + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * t2 + (3 * b.y - a.y - 3 * c.y + d.y) * t3)]); }
    }
    pts.push([P[N - 1].x, P[N - 1].y]);
    if (flat) { drawFlat(pts); return; }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(loc.r, W, H); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    [[strip(pts.filter(function (q, j) { return j % 5 === 0 || j === pts.length - 1; }), 1.45, 8 * S), 1], [strip(pts, 1, 0), 0]].forEach(function (m) {
      gl.bufferData(gl.ARRAY_BUFFER, m[0], gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(loc.p); gl.enableVertexAttribArray(loc.q);
      gl.vertexAttribPointer(loc.p, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(loc.q, 3, gl.FLOAT, false, 20, 8);
      gl.uniform1f(loc.sh, m[1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, m[0].length / 5);
    });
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
    dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); skin();
    draw(clock); if (first || !P.length) { buildStrap(); run(still ? 500 : 420); } else { buildStrap(); run(120); }
    draw(clock);
  }
  function draw(t) {
    its.forEach(function (o) {
      if (o.stk) return;
      var b = still || o === held ? 0 : 1;
      o.px = o.x + Math.sin(t * 0.45 + o.a) * 3 * b; o.py = o.y + Math.sin(t * 0.7 + o.a * 1.7) * 5 * b; o.pr = o.r + Math.sin(t * 0.5 + o.a) * 0.7 * b;
      put(o, S * (1 + o.lift * 0.025));
    });
    its.forEach(function (o) {
      if (!o.stk) return;
      if (o.on && o !== held) {
        var q = o.on, a = q.pr * Math.PI / 180, k = S * (1 + q.lift * 0.025);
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
      var k = Math.exp(-6.5 * dt);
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
      if (!o.stk) o.r = clamp(o.r + clamp((e.clientX - lx) * 0.025, -0.6, 0.6), -14, 14);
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
      o.vx = clamp(o.vx, -520, 520); o.vy = clamp(o.vy, -520, 520); o.vr = o.vx * 0.02;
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
    if (mouse) { var dx = clamp(x - mouse[0], -30, 30), dy = clamp(y - mouse[1], -30, 30); P.forEach(function (p) { var d = Math.abs(p.x - x) + Math.abs(p.y - y); if (d < 46) { var f = (1 - d / 46) * 0.10; p.ox -= dx * f; p.oy -= dy * f; } }); }
    mouse = [x, y];
  });
  window.addEventListener('resize', lay);
  its.forEach(function (o) { if (o.hang) cv.style.zIndex = ++top; setZ(o, ++top); });
  lay(); board.classList.add('ready');
  if (!still) { last = performance.now(); window.requestAnimationFrame(frame); }
})();
