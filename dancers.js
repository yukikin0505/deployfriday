/* Homepage: now and then somebody made of code punctuation dances in the background.
   Moving the pointer over them knocks some of the symbols out; they come back after a moment. */
(function () {
  var host = document.querySelector('#intro header');
  if (!host || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var FONT = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
  var UP = '|{}[]!|', RIGHT = '//</;/', LEFT = '\\\\>\\;\\', FLAT = '=-~=_+', BODY = '{}#&%$;()', HEAD = '@&%#$&', ANY = '#$%&*/<>{}[]=+;!?_~^';
  /* a pose: hip shift, lean, then absolute angles (0 = down, 90 = right, 180 = up): right arm, right forearm, left arm, left forearm, right thigh, right shin, left thigh, left shin */
  var MOVES = [
    [[-0.03, -4, 128, 176, -128, -176, 16, 4, -20, 2], [0, 0, 104, 158, -104, -158, 24, -14, -24, 14], [0.03, 4, 128, 176, -128, -176, 20, -2, -16, -4], [0, 0, 104, 158, -104, -158, 24, -14, -24, 14]], /* hands up, bounce */
    [[0.04, 8, 142, 146, -34, 38, 26, 4, -14, 2], [0, 0, 62, 132, -42, 56, 22, -10, -22, 10], [-0.04, -8, 34, -38, -142, -146, 14, -2, -26, -4], [0, 0, 42, -56, -62, -132, 22, -10, -22, 10]], /* point left, point right */
    [[-0.04, 6, 78, 100, -100, -72, 12, 0, -30, 6], [0, 0, 100, 72, -78, -100, 20, -8, -20, 8], [0.04, -6, 78, 112, -96, -66, 30, -6, -12, 0], [0, 0, 104, 66, -78, -112, 20, -8, -20, 8]], /* the wave */
    [[0.02, -6, 40, 128, -36, -122, 52, -12, -12, 0], [0, 4, 24, 96, -52, -140, 18, -6, -18, 6], [-0.02, 6, 36, 122, -40, -128, 12, 0, -52, 12], [0, -4, 52, 140, -24, -96, 18, -6, -18, 6]] /* knees up */
  ];
  var LOOKS = [{ phones: 1, leg: 1.25, arm: 1 }, { hair: 1, leg: 1, arm: 0.92 }, { cap: 1, leg: 1.35, arm: 1.15 }];
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), w = 0, h = 0, who = null, off = {}, wait = 2200, mouse = null, last = 0, lastMove = -1, lastLook = -1;
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none';
  host.insertBefore(cv, host.firstChild);
  window.dancerBox = null; /* the drifting code keeps out of here */

  function size() {
    var d = Math.min(2, window.devicePixelRatio || 1);
    w = host.clientWidth; h = host.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (who) { who = null; window.dancerBox = null; wait = 1500; }
  }
  function hash(n) { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function other(n, prev) { var k; do { k = Math.floor(Math.random() * n); } while (k === prev); return k; }

  /* a free spot: clear of the laptop, the mixer, the logo, the window, the menu and the lines at the bottom */
  function spot() {
    var o = host.getBoundingClientRect(), no = [];
    [['.pxlap', 0.3, 14], ['.wordmark', 0, 26], ['.post', 0, 26], ['.hint', -0.36, 12]].forEach(function (q) {
      var e = host.querySelector(q[0]) || document.querySelector('#intro ' + q[0]); if (!e) return;
      var r = e.getBoundingClientRect(), more = r.width * q[1] + (q[1] < 0 ? 0 : q[2]);
      if (r.width) no.push([r.left - o.left - more, r.top - o.top - q[2], r.right - o.left + more, r.bottom - o.top + q[2]]);
    });
    var lo = h - 24, bars = document.querySelectorAll('#intro .corner'), nav = document.querySelector('nav');
    for (var i = 0; i < bars.length; i++) lo = Math.min(lo, bars[i].getBoundingClientRect().top - o.top - 12);
    var hi = (nav ? nav.getBoundingClientRect().height : 70) + 14;
    for (var s = 1; s > 0.34; s -= 0.08) {
      var H = Math.max(96, Math.min(280, h * 0.36) * s), W = H * 0.86;
      for (var t = 0; t < 40; t++) {
        var x = 12 + Math.random() * (w - W - 24), y = hi + Math.random() * (lo - H - hi);
        if (lo - H < hi) break;
        if (no.every(function (r) { return x > r[2] || x + W < r[0] || y > r[3] || y + H < r[1]; })) return { x: x, y: y, W: W, H: H };
      }
    }
    return null;
  }
  function enter() {
    var s = spot();
    if (!s) { wait = 4000; return; }
    lastMove = other(MOVES.length, lastMove); lastLook = other(LOOKS.length, lastLook); off = {};
    s.cw = Math.max(3.9, s.H / 42); s.ch = s.cw * 1.6; s.cols = Math.ceil(s.W / s.cw); s.rows = Math.ceil(s.H / s.ch);
    s.move = MOVES[lastMove]; s.look = LOOKS[lastLook]; s.t = 0; s.stay = 9 + Math.random() * 4;
    who = s; window.dancerBox = [s.x - 6, s.y - 10, s.x + s.W + 6, s.y + s.H];
  }

  function bones(s) {
    var b = s.t / 0.47, i = Math.floor(b), f = b - i, A = s.move[i % 4], B = s.move[(i + 1) % 4], p = [];
    f = f * f * (3 - 2 * f);
    for (var k = 0; k < A.length; k++) p.push(A[k] + (B[k] - A[k]) * f);
    var H = s.H, D = Math.PI / 180, L = s.look;
    function go(a, ang, len) { return [a[0] + Math.sin(ang * D) * len * H, a[1] + Math.cos(ang * D) * len * H]; }
    var hip = [s.W / 2 + p[0] * H, 0], chest = go(hip, 180 - p[1], 0.27), neck = go(chest, 180 - p[1], 0.05), head = go(neck, 180 - p[1] * 1.6, 0.075);
    var hr = [hip[0] + 0.045 * H, 0], hl = [hip[0] - 0.045 * H, 0], kr = go(hr, p[6], 0.23), kl = go(hl, p[8], 0.23), fr = go(kr, p[7], 0.22), fl = go(kl, p[9], 0.22);
    var sr = [chest[0] + 0.085 * H, chest[1] + 0.02 * H], sl = [chest[0] - 0.085 * H, chest[1] + 0.02 * H], er = go(sr, p[2], 0.15), el = go(sl, p[4], 0.15), wr = go(er, p[3], 0.16), wl = go(el, p[5], 0.16);
    var out = [], a = 0.032 * L.arm, l = 0.04 * L.leg;
    function add(q, r, ra, rb, kind) { out.push([q[0], q[1], r[0], r[1], ra * H, rb * H, kind]); }
    add(head, head, 0.066, 0.066, 2); add(chest, neck, 0.03, 0.03, 1);
    add([chest[0] - 0.05 * H, chest[1] + 0.03 * H], [hip[0] - 0.025 * H, hip[1]], 0.055, 0.05, 1); add([chest[0] + 0.05 * H, chest[1] + 0.03 * H], [hip[0] + 0.025 * H, hip[1]], 0.055, 0.05, 1);
    add(sr, er, a * 1.1, a, 0); add(er, wr, a, a * 0.85, 0); add(sl, el, a * 1.1, a, 0); add(el, wl, a, a * 0.85, 0);
    add(hr, kr, l * 1.15, l, 0); add(kr, fr, l, l * 0.9, 0); add(hl, kl, l * 1.15, l, 0); add(kl, fl, l, l * 0.9, 0);
    add([fr[0], fr[1] + 0.015 * H], [fr[0] + 0.05 * H, fr[1] + 0.02 * H], 0.024, 0.02, 3); add([fl[0], fl[1] + 0.015 * H], [fl[0] - 0.05 * H, fl[1] + 0.02 * H], 0.024, 0.02, 3);
    if (L.phones) { add([head[0] - 0.074 * H, head[1]], [head[0] - 0.074 * H, head[1] + 0.012 * H], 0.026, 0.026, 3); add([head[0] + 0.074 * H, head[1]], [head[0] + 0.074 * H, head[1] + 0.012 * H], 0.026, 0.026, 3); }
    if (L.hair) { add([head[0] - 0.05 * H, head[1] - 0.01 * H], [head[0] - 0.075 * H - p[0] * H, head[1] + 0.13 * H], 0.034, 0.026, 3); add([head[0] + 0.05 * H, head[1] - 0.01 * H], [head[0] + 0.075 * H - p[0] * H, head[1] + 0.13 * H], 0.034, 0.026, 3); }
    if (L.cap) add([head[0], head[1] - 0.045 * H], [head[0] + 0.11 * H, head[1] - 0.035 * H], 0.036, 0.016, 3);
    var low = Math.max(fr[1], fl[1]) + 0.045 * H; /* the lower foot stays on the floor */
    out.forEach(function (q) { q[1] += H - low; q[3] += H - low; });
    return out;
  }
  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    var s = who; if (!s) return;
    var B = bones(s), here = Math.min(1, s.t / 1.1, Math.max(0, (s.stay - s.t) / 1.1)), R = Math.max(26, s.H * 0.17);
    ctx.font = '700 ' + (s.cw / 0.6).toFixed(2) + 'px ' + FONT;
    for (var r = 0; r < s.rows; r++) for (var c = 0; c < s.cols; c++) {
      var x = (c + 0.5) * s.cw, y = (r + 0.5) * s.ch, id = r * 97 + c + 1, best = 1, hit = null;
      for (var k = 0; k < B.length; k++) {
        var b = B[k], dx = b[2] - b[0], dy = b[3] - b[1], n = dx * dx + dy * dy, u = n ? Math.max(0, Math.min(1, ((x - b[0]) * dx + (y - b[1]) * dy) / n)) : 0;
        var ex = x - b[0] - dx * u, ey = y - b[1] - dy * u, d = Math.sqrt(ex * ex + ey * ey) / (b[4] + (b[5] - b[4]) * u);
        if (b[6] === 3 && d < 1) d *= 0.4; /* shoes, hair, cap and headphones sit on top */
        if (d < best) { best = d; hit = b; }
      }
      if (!hit) continue;
      var nz = hash(id * 31), X = s.x + x, Y = s.y + y;
      if (nz > here) continue;
      if (mouse) { var mx = X - mouse[0], my = Y - mouse[1]; if (mx * mx + my * my < R * R * (0.45 + 0.55 * hash(id * 5)) && hash(id * 13 + Math.floor(now / 900)) < 0.86) off[id] = now + 500 + hash(id * 3 + 1) * 1500; }
      var gap = (off[id] || 0) - now; if (gap > 0 && gap < 1e4) { if (gap > 130) continue; }
      var set = hit[6] === 2 ? HEAD : hit[6] ? BODY : null, z = hash(id * 7 + 2);
      if (!set) { var g = Math.atan2(hit[3] - hit[1], hit[2] - hit[0]) * 180 / Math.PI; g = (g + 180) % 180; set = g > 62 && g < 118 ? UP : g >= 118 && g < 160 ? RIGHT : g > 20 && g <= 62 ? LEFT : FLAT; } /* arms and legs are drawn with symbols that lean the same way */
      var ch = gap > 0 || Math.abs(nz - here) < 0.07 && here < 1 ? ANY.charAt(Math.floor(Math.random() * ANY.length)) : set.charAt(Math.floor(z * set.length));
      ctx.fillStyle = 'rgba(255,255,255,' + (hit[6] === 3 ? 0.8 : best > 0.72 ? 0.36 : 0.54) + ')';
      ctx.fillText(ch, X, Y);
    }
  }
  function tick() {
    var now = performance.now(), dt = Math.min(200, now - last); last = now;
    if (document.hidden) return;
    if (!who) { wait -= dt; if (wait <= 0) enter(); return; }
    who.t += dt / 1000;
    if (who.t >= who.stay) { who = null; window.dancerBox = null; wait = 5000 + Math.random() * 5000; ctx.clearRect(0, 0, w, h); return; }
    draw(now);
  }
  function move(e) { var o = host.getBoundingClientRect(); mouse = [e.clientX - o.left, e.clientY - o.top]; }
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', move, { passive: true });
  window.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') window.setTimeout(function () { mouse = null; }, 250); }, { passive: true });
  document.addEventListener('pointerleave', function () { mouse = null; });
  window.addEventListener('resize', function () { if (host.clientWidth !== w || Math.abs(host.clientHeight - h) > 120) size(); });
  size(); last = performance.now(); window.setInterval(tick, 50);
})();
