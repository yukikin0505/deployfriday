/* Homepage: a bug in the code. It chases the cursor (or wanders on a phone) and eats the
   background code, which bg.js then types back in. Click or tap it to fix it. */
(function () {
  var host = document.querySelector('#intro header');
  if (!host || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var BODY = ['....#....#....', '.....#..#.....', '.....####.....', '.....o##o.....', '....######....', '...###..###...', '...#o#..#o#...', '...###..###...', '...#o#..#o#...', '...###..###...', '....######....', '.....####.....'];
  var LEGS = [[[2, 5], [1, 4], [0, 4], [2, 7], [1, 7], [0, 8], [2, 9], [1, 10], [1, 11]], [[2, 5], [1, 5], [0, 5], [2, 7], [1, 7], [0, 6], [2, 9], [1, 9], [0, 10]]];
  var S = 3, FONT = "600 13px ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
  var share = window.deployBug = { x: -999, y: -999, crumb: crumb };
  function sprite(f) { /* black with white spots: white text stays readable on top of it */
    var c = document.createElement('canvas'); c.width = c.height = 14; var g = c.getContext('2d');
    BODY.forEach(function (r, y) { r.split('').forEach(function (ch, x) { if (ch !== '.') { g.fillStyle = ch === 'o' ? '#FFFFFF' : '#0B0B12'; g.fillRect(x, y + 1, 1, 1); } }); });
    g.fillStyle = '#0B0B12';
    LEGS[f].forEach(function (p) { g.fillRect(p[0], p[1] + 1, 1, 1); g.fillRect(13 - p[0], LEGS[1 - f][LEGS[f].indexOf(p)][1] + 1, 1, 1); });
    return c;
  }
  var FR = [sprite(0), sprite(1)];
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:1;pointer-events:none';
  host.insertBefore(cv, host.querySelector('.c2'));
  var W = 0, H = 0, dpr = 1, last = 0, bits = [], note = null, fixed = 0;
  var x = -40, y = 0, vx = 0, vy = 0, dir = 0, walk = 0, dead = 0.6, goal = null, goalT = 0, mouse = null, still = 99;
  function size() { dpr = Math.min(2, window.devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  function bit(px, py, v) {
    if (bits.length > 160) bits.shift();
    var a = Math.random() * 6.283, k = v * (0.4 + Math.random());
    bits.push({ x: px, y: py, vx: Math.cos(a) * k, vy: Math.sin(a) * k - v * 0.4, t: 0, life: 0.5 + Math.random() * 0.7, s: Math.random() < 0.4 ? 4 : 2 });
  }
  function crumb(px, py) { bit(px, py, 60); bit(px, py, 60); }
  function spawn() { var left = Math.random() < 0.5; x = left ? -30 : W + 30; y = H * (0.25 + Math.random() * 0.5); vx = vy = 0; goalT = 0; }
  function frame(now) {
    window.requestAnimationFrame(frame);
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (dead > 0) { dead -= dt; if (dead <= 0) spawn(); }
    else {
      still += dt; goalT -= dt;
      var tx, ty;
      if (mouse && still < 2.5) { tx = mouse[0]; ty = mouse[1]; goalT = 0; }
      else { if (goalT <= 0 || !goal) { goal = [30 + Math.random() * (W - 60), 90 + Math.random() * Math.max(60, H - 220)]; goalT = 2.5 + Math.random() * 3; } tx = goal[0]; ty = goal[1]; }
      var dx = tx - x, dy = ty - y, d = Math.sqrt(dx * dx + dy * dy) || 1, chase = mouse && still < 2.5;
      var want = d < (chase ? 34 : 8) ? 0 : chase ? Math.min(330, 90 + d * 1.1) : 85, e = 1 - Math.exp(-7 * dt);
      vx += (dx / d * want - vx) * e; vy += (dy / d * want - vy) * e;
      x += vx * dt; y += vy * dt;
      var sp = Math.sqrt(vx * vx + vy * vy); walk += sp * dt;
      if (sp > 12) dir = Math.round((Math.atan2(vy, vx) + Math.PI / 2) / (Math.PI / 2)) * Math.PI / 2;
      share.x = x; share.y = y;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#FFFFFF';
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; }
      b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      ctx.globalAlpha = Math.min(1, 2 * (1 - b.t / b.life)); ctx.fillRect(Math.round(b.x / 2) * 2, Math.round(b.y / 2) * 2, b.s, b.s);
    }
    ctx.globalAlpha = 1;
    if (dead <= 0) {
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(dir);
      ctx.drawImage(FR[Math.floor(walk / 9) % 2], -7 * S, -7 * S, 14 * S, 14 * S); ctx.restore();
    }
    if (note) {
      note.t += dt; if (note.t > 1.8) note = null;
      else { ctx.globalAlpha = Math.min(1, (1.8 - note.t) * 2); ctx.font = FONT; ctx.textAlign = 'center'; ctx.fillText(note.text, Math.max(70, Math.min(W - 70, note.x)), note.y - 14 - note.t * 14); ctx.globalAlpha = 1; }
    }
  }
  host.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var r = host.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; still = 0;
  });
  host.addEventListener('pointerleave', function () { mouse = null; });
  host.addEventListener('pointerdown', function (e) {
    if (dead > 0) return;
    var r = host.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    if (Math.sqrt((px - x) * (px - x) + (py - y) * (py - y)) > 52) return;
    for (var i = 0; i < 36; i++) bit(x, y, 190);
    fixed++; note = { x: x, y: y, t: 0, text: fixed === 1 ? 'bug fixed' : fixed + ' bugs fixed' };
    dead = 2.6; share.x = share.y = -999;
  });
  window.addEventListener('resize', size);
  size(); last = performance.now(); window.requestAnimationFrame(frame);
})();
