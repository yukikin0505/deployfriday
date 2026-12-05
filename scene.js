(function () {
  var host = document.getElementById('scene');
  if (!host) return;
  var cv = host.querySelector('canvas'), stage = cv.parentNode;
  var ctx = cv.getContext('2d');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LW = 0, LH = 0, floorY = 0, K = 2, S0 = 2, S1 = 4, notes = [], visible = true, last = 0, spawnT = 0, crowd = [], q = 0;
  var SKIN = ['#F2C9A1', '#D9A066', '#8D5524', '#FFDBB5', '#C68642', '#6B4226'], HAIR = ['#1B1B22', '#4A2C17', '#C9A227', '#7A3B1D', '#2B2B33', '#B5B5BD'];
  var SUIT = ['#1F2233', '#2E3350', '#3A3A44', '#15151C', '#4B4F6B', '#26303B'], TIE = ['#E63946', '#FFD23F', '#3DDC97', '#4CC9F0', '#FF8A3D', '#B388FF'];
  var INK = '#0B0B12', CREAM = '#EDE6C8', BLUE = '#0B24C4', TW = 84, TH = 22;
  var NOTE_COL = ['#FF5FA2', '#FFD23F', '#3DDC97', '#4CC9F0', '#FF8A3D', '#B388FF'];
  var SCREEN = ['#0B24C4', '#16209A', '#3DDC97', '#0B24C4', '#4CC9F0'];
  function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function line(x0, y0, x1, y1, c, th) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); th = th || 1;
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy;
    ctx.fillStyle = c;
    for (;;) { ctx.fillRect(x0, y0, th, th); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
  }
  function rnd(seed) { var x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }
  function layout() {
    var W = stage.clientWidth, H = stage.clientHeight;
    var s = Math.max(2, Math.round(Math.min(W / 240, H / 240)));
    LW = Math.ceil(W / s); LH = Math.ceil(H / s);
    cv.width = LW; cv.height = LH;
    floorY = Math.round(LH * 0.42);
    K = LW >= 190 ? 2 : 1; S1 = LW * 0.98 / TW; S0 = Math.min(2, S1 * 0.55);
    notes = [];
    var cx = LW / 2, setTop = LH - 2 - 16 * S1, spots = [], i, row = 0, deep = LH - floorY > 200 ? 2 : 1;
    for (var y = setTop - 4; y >= floorY + 16 && spots.length < 18; row++) {
      var k = row < deep && K === 2 ? 2 : 1, cnt = Math.max(2, Math.floor((LW - 16) / (k === 2 ? 46 : 34)));
      for (i = 0; i < cnt && spots.length < 18; i++) {
        var fx = 8 + (i + 0.5 + (row % 2) * 0.35) / cnt * (LW - 16 - 12 * k) - 6 * k + 6;
        spots.push({ x: Math.round(fx + (rnd(i + row * 7) - 0.5) * 6), y: y + Math.round(rnd(i * 3 + row) * 5), k: k, front: false });
      }
      y -= k === 2 ? 40 : 24;
    }
    spots.sort(function (a, b) { return Math.abs(a.x - cx) - Math.abs(b.x - cx) + (rnd(a.x + a.y) - 0.5) * 40; });
    crowd = spots.map(function (sp, n) {
      return { x: sp.x, y: sp.y, k: sp.k, front: sp.front, from: sp.x < cx ? -20 * sp.k : LW + 6, order: n,
        skin: SKIN[n % 6], hair: HAIR[(n * 5 + 1) % 6], suit: SUIT[(n * 3) % 6], tie: TIE[(n * 7 + 2) % 6], ph: rnd(n + 23), style: n % 3, long: n % 4 === 1 };
    });
    draw(0.6);
  }
  function person(p, t) {
    var a = (p.order + 0.3) / crowd.length * 0.86, u = still ? 1 : Math.max(0, Math.min(1, (q - a) / 0.12));
    if (u <= 0) return;
    var walking = u < 1, px = p.from + (p.x - p.from) * u;
    var beat = Math.floor(t * 2 + p.ph * 2), up = walking ? Math.floor(t * 6) % 2 : beat % 2, b = up ? 1 : 0;
    ctx.save(); ctx.translate(Math.round(px), p.y); ctx.scale(p.k, p.k);
    var x = 0, y = -b;
    R(x + 1, -1, 10, 2, 'rgba(0,0,0,0.25)');
    R(x + 2, y - 11, 3, walking && up ? 9 : 10, p.suit); R(x + 7, y - 11, 3, walking && !up ? 9 : 10, p.suit);
    R(x + 1, -2 - (walking && up ? 1 : 0), 4, 2, INK); R(x + 7, -2 - (walking && !up ? 1 : 0), 4, 2, INK);
    R(x + 1, y - 23, 10, 13, p.suit); R(x + 5, y - 23, 2, 8, '#FFFFFF'); R(x + 5, y - 22, 2, 6, p.tie);
    var mode = walking ? 3 : (beat + p.style) % 4;
    if (mode === 0) { R(x - 2, y - 33, 3, 11, p.suit); R(x - 2, y - 35, 3, 2, p.skin); R(x + 11, y - 23, 3, 10, p.suit); R(x + 11, y - 13, 3, 2, p.skin); }
    else if (mode === 2) { R(x + 11, y - 33, 3, 11, p.suit); R(x + 11, y - 35, 3, 2, p.skin); R(x - 2, y - 23, 3, 10, p.suit); R(x - 2, y - 13, 3, 2, p.skin); }
    else if (mode === 1) { R(x - 2, y - 33, 3, 11, p.suit); R(x - 2, y - 35, 3, 2, p.skin); R(x + 11, y - 33, 3, 11, p.suit); R(x + 11, y - 35, 3, 2, p.skin); }
    else { R(x - 2, y - 23, 3, 10, p.suit); R(x - 2, y - 13, 3, 2, p.skin); R(x + 11, y - 23, 3, 10, p.suit); R(x + 11, y - 13, 3, 2, p.skin); }
    R(x + 2, y - 32, 8, 9, p.skin); R(x + 2, y - 33, 8, 3, p.hair); R(x + 1, y - 32, 1, 3, p.hair); R(x + 10, y - 32, 1, 3, p.hair);
    if (p.long) { R(x + 1, y - 32, 1, 8, p.hair); R(x + 10, y - 32, 1, 8, p.hair); }
    R(x + 4, y - 28, 1, 1, INK); R(x + 7, y - 28, 1, 1, INK); R(x + 4, y - 25, 4, 1, !walking && up ? '#7A1F2B' : INK);
    ctx.restore();
  }
  function desk(x, y, i, t) {
    R(x + 1, y - 1, 30, 2, 'rgba(0,0,0,0.18)');
    R(x, y - 14, 32, 3, '#B9A27A'); R(x + 2, y - 11, 2, 11, '#8C7A58'); R(x + 28, y - 11, 2, 11, '#8C7A58'); R(x + 4, y - 11, 24, 5, '#A38F6A');
    R(x + 4, y - 26, 15, 10, INK); R(x + 5, y - 25, 13, 8, SCREEN[i % SCREEN.length]);
    for (var k = 0; k < 3; k++) R(x + 6, y - 24 + k * 2, 3 + Math.floor(rnd(i * 9 + k + Math.floor(t * 1.5)) * 8), 1, '#FFFFFF');
    R(x + 10, y - 16, 3, 2, INK); R(x + 6, y - 15, 9, 1, '#55555F');
    if (i % 2) { R(x + 23, y - 19, 4, 5, '#FFFFFF'); R(x + 27, y - 18, 1, 3, '#FFFFFF'); } else { R(x + 22, y - 20, 7, 6, '#FFD23F'); R(x + 23, y - 19, 5, 1, '#FF8A3D'); }
    R(x + 11, y - 9, 10, 2, '#2A2A33'); R(x + 12, y - 18, 8, 9, '#3A3A44'); R(x + 15, y - 7, 2, 5, '#1B1B22'); R(x + 11, y - 2, 10, 1, '#1B1B22');
  }
  function plant(x, y) { R(x, y - 8, 8, 8, '#B5651D'); R(x + 3, y - 20, 2, 12, '#2E8B57'); R(x, y - 16, 3, 6, '#3DDC97'); R(x + 5, y - 19, 3, 7, '#3DDC97'); R(x + 2, y - 24, 4, 5, '#2E8B57'); }
  function cooler(x, y) { R(x, y - 16, 9, 16, '#FFFFFF'); R(x + 1, y - 26, 7, 10, '#4CC9F0'); R(x + 2, y - 28, 5, 2, '#9BE3FA'); R(x + 2, y - 11, 2, 2, '#E63946'); R(x + 5, y - 11, 2, 2, BLUE); }
  function conveyor(x, y, w, t) {
    R(x, y - 9, w, 4, '#2A2A33'); R(x, y - 10, w, 1, '#55555F');
    for (var k = 2; k < w - 2; k += 6) R(x + k, y - 8, 2, 2, (Math.floor(t * 6) + k) % 12 < 6 ? '#8A8A96' : '#55555F');
    R(x + 2, y - 5, 2, 5, '#55555F'); R(x + w - 4, y - 5, 2, 5, '#55555F');
    for (var b = 0; b < 3; b++) {
      var bx = (t * 10 + b * (w / 3)) % (w - 8);
      R(x + bx, y - 18, 8, 8, b % 2 ? '#C68642' : '#D9A066'); R(x + bx, y - 15, 8, 1, '#8D5524'); R(x + bx + 3, y - 18, 2, 8, '#8D5524');
    }
  }
  function robot(x, y, i, t) {
    var wob = Math.round(Math.sin(t * 0.9 + i * 2.1) * 5), hop = Math.floor(t * 3 + i) % 2;
    x += wob; y -= hop;
    R(x + 1, y + hop - 1, 12, 2, 'rgba(0,0,0,0.2)');
    R(x + 2, y - 4, 4, 4, '#55555F'); R(x + 8, y - 4, 4, 4, '#55555F');
    R(x + 1, y - 16, 12, 12, i % 2 ? '#8FA3BF' : '#B8C4D6'); R(x + 4, y - 13, 6, 4, '#2A2A33'); R(x + 5, y - 12, 1, 2, NOTE_COL[(i + Math.floor(t * 4)) % 6]); R(x + 8, y - 12, 1, 2, NOTE_COL[(i + 3 + Math.floor(t * 4)) % 6]);
    R(x - 1, y - 15, 2, 8, '#6E7F99'); R(x + 13, y - 15, 2, 8, '#6E7F99');
    R(x + 3, y - 24, 8, 8, '#D7DEEA'); R(x + 3, y - 17, 8, 1, '#6E7F99');
    var blink = Math.floor(t * 2 + i) % 7 === 0;
    R(x + 4, y - 22, 2, blink ? 1 : 2, '#4CC9F0'); R(x + 8, y - 22, 2, blink ? 1 : 2, '#4CC9F0'); R(x + 5, y - 19, 4, 1, '#2A2A33');
    R(x + 6, y - 28, 1, 4, '#6E7F99'); R(x + 5, y - 30, 3, 2, Math.floor(t * 2) % 2 ? '#FF2D2D' : '#7A1F2B');
  }
  function arm(x, y, i, t) {
    R(x, y - 5, 14, 5, '#55555F'); R(x + 3, y - 9, 8, 4, '#3A3A44');
    var a1 = -1.2 + Math.sin(t * 0.8 + i) * 0.45, a2 = a1 + 1.3 + Math.sin(t * 1.3 + i) * 0.5;
    var x1 = x + 7 + Math.cos(a1) * 16, y1 = y - 9 + Math.sin(a1) * 16, x2 = x1 + Math.cos(a2) * 13, y2 = y1 + Math.sin(a2) * 13;
    line(x + 6, y - 10, x1 - 1, y1 - 1, '#FF8A3D', 3); line(x1 - 1, y1 - 1, x2 - 1, y2 - 1, '#FFB347', 3);
    R(x1 - 2, y1 - 2, 4, 4, '#2A2A33'); R(x + 5, y - 11, 4, 4, '#2A2A33');
    R(x2 - 2, y2, 1, 4, '#2A2A33'); R(x2 + 2, y2, 1, 4, '#2A2A33'); R(x2 - 2, y2 - 1, 5, 2, '#2A2A33');
  }
  function crates(x, y, i) { R(x, y - 9, 10, 9, '#C68642'); R(x, y - 5, 10, 1, '#8D5524'); R(x + 9, y - 9, 10, 9, '#D9A066'); R(x + 9, y - 5, 10, 1, '#8D5524'); R(x + 4, y - 18, 10, 9, i % 2 ? '#D9A066' : '#C68642'); R(x + 4, y - 14, 10, 1, '#8D5524'); }
  function rocket(x, y, t) {
    R(x - 6, y - 4, 40, 4, '#55555F'); R(x - 6, y - 5, 40, 1, '#8A8A96');
    for (var k = 0; k < 40; k += 8) { R(x - 6 + k, y - 4, 4, 2, '#FFD23F'); }
    var gx = x + 22, top = y - 62;
    R(gx, top, 2, 58, '#FFB347'); R(gx + 8, top, 2, 58, '#FFB347');
    for (var g = 0; g < 56; g += 8) { R(gx, top + g, 10, 1, '#FF8A3D'); line(gx + 1, top + g + 1, gx + 8, top + g + 7, '#FF8A3D'); }
    R(gx - 6, y - 40, 6, 2, '#FFB347');
    var rx = x + 4, rb = y - 6;
    R(rx, rb - 44, 12, 44, '#F4F4F0'); R(rx + 9, rb - 44, 3, 44, '#D5D5CF');
    R(rx + 1, rb - 48, 10, 4, '#E63946'); R(rx + 3, rb - 52, 6, 4, '#E63946'); R(rx + 5, rb - 55, 2, 3, '#E63946');
    R(rx, rb - 30, 12, 3, BLUE); R(rx, rb - 14, 12, 2, BLUE);
    R(rx + 3, rb - 40, 6, 6, '#2A2A33'); R(rx + 4, rb - 39, 4, 4, '#4CC9F0');
    R(rx - 4, rb - 10, 4, 10, '#E63946'); R(rx + 12, rb - 10, 4, 10, '#E63946'); R(rx - 2, rb - 14, 2, 4, '#E63946'); R(rx + 12, rb - 14, 2, 4, '#E63946');
    R(rx + 3, rb, 6, 2, '#3A3A44');
    for (var p = 0; p < 4; p++) { var ph = (t * 0.7 + p * 0.25) % 1; R(rx - 8 + p * 7 + Math.sin(t + p) * 2, rb - 2 - ph * 10, 5 - Math.floor(ph * 3), 4 - Math.floor(ph * 2), ph < 0.5 ? '#FFFFFF' : '#D5D5CF'); }
  }
  function gear(x, y, r, t, c) {
    var f = Math.floor(t * 4) % 2;
    R(x - r, y - r, r * 2, r * 2, c); R(x - r + 2, y - r + 2, r * 2 - 4, r * 2 - 4, '#C9CCD4'); R(x - 2, y - 2, 4, 4, c);
    if (f) { R(x - 1, y - r - 2, 2, 2, c); R(x - 1, y + r, 2, 2, c); R(x - r - 2, y - 1, 2, 2, c); R(x + r, y - 1, 2, 2, c); }
    else { R(x - r - 1, y - r - 1, 2, 2, c); R(x + r - 1, y - r - 1, 2, 2, c); R(x - r - 1, y + r - 1, 2, 2, c); R(x + r - 1, y + r - 1, 2, 2, c); }
  }
  function note(n) {
    ctx.fillStyle = n.c; var x = Math.round(n.x), y = Math.round(n.y), k = K;
    function p(a, b, w, h) { ctx.fillRect(x + a * k, y + b * k, w * k, h * k); }
    if (n.k === 1) { p(1, 0, 6, 1); p(1, 1, 1, 4); p(6, 1, 1, 4); p(0, 4, 2, 2); p(5, 4, 2, 2); }
    else if (n.k === 2) { p(1, 0, 1, 1); p(3, 0, 1, 1); p(0, 1, 5, 2); p(1, 3, 3, 1); p(2, 4, 1, 1); }
    else { p(2, 0, 1, 6); p(3, 0, 1, 1); p(4, 1, 1, 1); p(0, 4, 3, 2); }
  }
  function background(t) {
    var cx = Math.round(LW / 2), i;
    R(0, 0, cx, floorY, '#E4E2D6'); R(cx, 0, LW - cx, floorY, '#C9CCD4');
    R(0, 0, LW, 7, '#2A2A33');
    for (i = 0; i < 4; i++) R(Math.round(LW * (0.12 + i * 0.25)) - 9, 5, 18, 2, '#FFFBE0');
    var wy = 14, wh = Math.max(26, Math.round((floorY - 14) * 0.48)), nw = Math.max(1, Math.floor(cx / 62)), gap = 7, ww = Math.floor((cx - gap * (nw + 1)) / nw);
    for (i = 0; i < nw; i++) {
      var wx = gap + i * (ww + gap);
      R(wx - 1, wy - 1, ww + 2, wh + 2, '#FFFFFF');
      R(wx, wy, ww, wh, '#16209A'); R(wx, wy, ww, Math.round(wh * 0.4), '#0B24C4'); R(wx, wy + Math.round(wh * 0.78), ww, Math.ceil(wh * 0.22), '#3A2A7A');
      for (var b = 0; b < Math.floor(ww / 9); b++) {
        var bh = 6 + Math.round(rnd(i * 31 + b) * (wh * 0.55)), bx = wx + 1 + b * 9;
        R(bx, wy + wh - bh, 8, bh, INK);
        for (var q = 0; q < bh - 4; q += 4) { if (rnd(i * 7 + b * 13 + q) > 0.45) R(bx + 2, wy + wh - bh + 2 + q, 1, 2, '#FFD23F'); if (rnd(i * 17 + b * 5 + q) > 0.55) R(bx + 5, wy + wh - bh + 2 + q, 1, 2, '#FFD23F'); }
      }
      R(wx + Math.floor(ww / 2), wy, 1, wh, '#FFFFFF');
    }
    var by = wy + wh + 6, bh2 = floorY - by - 8;
    if (bh2 >= 14) {
      var bw = Math.min(40, cx - 40);
      R(8, by, bw, bh2, '#8A8A96'); R(9, by + 1, bw - 2, bh2 - 2, '#FFFFFF');
      var sc = ['#FFD23F', '#FF5FA2', '#3DDC97', '#4CC9F0', '#FF8A3D'];
      for (i = 0; i < 5; i++) R(12 + (i % 3) * 7, by + 3 + Math.floor(i / 3) * 6, 5, 4, sc[i]);
      line(12 + 20, by + bh2 - 4, 12 + 26, by + bh2 - 9, BLUE); line(12 + 26, by + bh2 - 9, bw + 2, by + 4, BLUE);
      if (bw + 30 < cx - 4) { R(bw + 18, by + 2, 10, 10, INK); R(bw + 19, by + 3, 8, 8, '#FFFFFF'); R(bw + 23, by + 4, 1, 4, INK); R(bw + 23, by + 7, 3, 1, INK); }
    }
    gear(cx + 22, 28, 9, t, '#6E7F99');
    if (LW - cx > 110) { var sx2 = cx + 62; R(sx2, 16, 30, 20, INK); R(sx2 + 1, 17, 28, 18, '#10261B'); for (i = 0; i < 7; i++) { var hh = 2 + Math.floor(rnd(i + Math.floor(t * 2)) * 12); R(sx2 + 3 + i * 4, 33 - hh, 3, hh, '#3DDC97'); } }
    var hx = cx + 30 + (Math.sin(t * 0.4) * 0.5 + 0.5) * Math.max(10, LW - cx - 80);
    R(cx, 9, LW - cx, 2, '#55555F'); R(hx - 5, 8, 10, 5, '#FFB347'); R(hx, 13, 1, 12 + Math.sin(t) * 3, '#3A3A44'); R(hx - 2, 25 + Math.sin(t) * 3, 5, 2, '#3A3A44');
    R(0, floorY - 3, cx, 3, '#C9C7BA'); R(cx, floorY - 3, LW - cx, 3, '#8A8A96');
    R(0, floorY, cx, LH - floorY, '#3B3E52'); R(cx, floorY, LW - cx, LH - floorY, '#6A6D78');
    for (i = 0; i < LH - floorY; i += 6) { R(0, floorY + i, cx, 1, '#353849'); }
    for (i = 0; i < LH - floorY; i += 18) R(cx, floorY + i, LW - cx, 1, '#5E616C');
    for (i = floorY; i < LH; i += 8) { R(cx - 2, i, 4, 4, '#FFD23F'); R(cx - 2, i + 4, 4, 4, INK); }
    for (i = cx + 2; i < LW; i += 8) { R(i, floorY, 4, 2, '#FFD23F'); R(i + 4, floorY, 4, 2, INK); }
  }
  function rows(t) {
    var cx = Math.round(LW / 2), djTop = LH, half = 0, r = 0, n = 0;
    for (var y = floorY + 12; r < 1; y += 26, r++) {
      var blocked = y > djTop - 2;
      var lmax = blocked ? cx - half : cx - 6, x = 4 + (r % 2) * 10;
      if (r === 0 && lmax - x > 60) { cooler(x, y); x += 14; }
      while (x + 32 <= lmax) { desk(x, y, n++, t); x += 38; }
      if (r % 2 === 1 && x + 9 <= lmax) plant(x, y);
      var rmin = blocked ? cx + half : cx + 8, rx = LW - 4, j = 0;
      if (r === 0 && rx - rmin > 44) { rocket(rx - 38, y, t); rx -= 50; }
      var xx = rmin + (r % 2) * 6;
      while (xx < rx - 14) {
        var kind = (r * 2 + j) % 4, w;
        if (kind === 0 && rx - xx >= 50) { w = Math.min(64, rx - xx - 2); conveyor(xx, y, w, t + r); xx += w + 8; }
        else if (kind === 1 || kind === 0) { robot(xx + 5, y, r * 3 + j, t); xx += 28; }
        else if (kind === 2 && rx - xx >= 32) { arm(xx + 8, y, r + j, t); xx += 40; }
        else { crates(xx, y, r + j); xx += 26; }
        j++;
      }
    }
  }
  function dj(t) {
    var cx = Math.round(LW / 2), beat = Math.floor(t * 2) % 2, i;
    var e = q * q * (3 - 2 * q), S = S0 + (S1 - S0) * e;
    ctx.save(); ctx.translate(cx, Math.round(LH + (TH * S - 2) * e)); ctx.scale(S, S);
    var tx = -TW / 2, ty = -TH;
    R(tx - 2, ty - 2, TW + 4, 4, '#1B1B22'); R(tx, ty + 2, TW, TH - 2, INK); R(tx, ty + 2, TW, 1, '#2A2A33');
    for (i = 0; i < TW; i += 4) R(tx + i, -3, 3, 1, NOTE_COL[(Math.floor(i / 4) + Math.floor(t * 4)) % 6]);
    var dW = 22, dl = -8 - dW - 2, dr = 10, ang = Math.floor(t * 8) % 4;
    [dl, dr].forEach(function (d0, j) {
      R(d0, ty - 8, dW, 6, '#1B1B22'); R(d0 + 1, ty - 9, dW - 2, 1, '#2A2A33');
      R(d0 + 5, ty - 14, 12, 6, '#2A2A33'); R(d0 + 6, ty - 15, 10, 1, '#2A2A33'); R(d0 + 7, ty - 13, 8, 4, '#55555F');
      var m = [[0, 0], [5, 0], [5, 2], [0, 2]][(ang + j * 2) % 4]; R(d0 + 8 + m[0], ty - 13 + m[1], 2, 2, '#FFFFFF');
      R(d0 + 1, ty - 6, 2, 2, j ? '#3DDC97' : '#FF8A3D'); R(d0 + dW - 3, ty - 6, 2, 2, '#4CC9F0'); R(d0 + 5, ty - 5, 12, 1, '#3A3A44');
    });
    R(-8, ty - 10, 16, 8, '#2A2A33'); R(-7, ty - 11, 14, 1, '#3A3A44');
    for (i = 0; i < 4; i++) { var lv = 1 + Math.floor(rnd(i + Math.floor(t * 6)) * 5); R(-6 + i * 3, ty - 3 - lv, 2, lv, NOTE_COL[(i + 2) % 6]); }
    var hx = tx + TW - 17;
    R(hx + 1, ty - 11, 10, 2, INK); R(hx + 1, ty - 10, 1, 3, INK); R(hx + 10, ty - 10, 1, 3, INK); R(hx, ty - 8, 3, 6, '#E63946'); R(hx + 9, ty - 8, 3, 6, '#E63946'); R(hx, ty - 7, 1, 3, '#FF8A8A');
    R(tx + 2, ty - 13, 15, 11, CREAM); R(tx + 2, ty - 13, 15, 1, '#D6CDAA'); R(tx + 8, ty - 9, 3, 3, BLUE); R(tx + 1, ty - 3, 17, 2, '#D6CDAA');
    ctx.restore();
  }
  function camera(t) {
    ctx.save(); ctx.translate(LW - 16 * K, LH - 3 * K); ctx.scale(K, K);
    var ka = -36;
    line(0, ka + 6, -9, 0, INK); line(0, ka + 6, 8, 0, INK); line(0, ka + 6, -1, -3, INK); R(-1, ka, 2, 8, INK);
    R(-8, ka - 9, 15, 10, INK); R(-13, ka - 7, 5, 6, '#2A2A33'); R(-14, ka - 6, 1, 4, '#4CC9F0'); R(-5, ka - 12, 6, 3, '#2A2A33'); R(-6, ka - 7, 6, 5, '#1B1B22');
    if (Math.floor(t * 1.5) % 2 === 0) R(3, ka - 7, 2, 2, '#FF2D2D');
    ctx.restore();
  }
  function draw(t) {
    var i, back = crowd.filter(function (p) { return !p.front; }).sort(function (a, b) { return a.y - b.y; });
    background(t); rows(t); camera(t);
    for (i = 0; i < back.length; i++) person(back[i], t);
    dj(t);
    for (i = 0; i < notes.length; i++) note(notes[i]);
  }
  function spawn() {
    var side = Math.random() < 0.5 ? -1 : 1, cx = LW / 2, e = q * q * (3 - 2 * q), S = S0 + (S1 - S0) * e, top = LH + (TH * S - 2) * e - (TH + 12) * S;
    notes.push({ x: cx + side * (6 + Math.random() * 30) * S, y: top - 6, vx: side * (2 + Math.random() * 12), vy: 14 + Math.random() * 12, ph: Math.random() * 6, c: NOTE_COL[Math.floor(Math.random() * 6)], k: Math.floor(Math.random() * 3) });
  }
  function step(now) {
    window.requestAnimationFrame(step);
    if (!visible || now - last < 80) return;
    var dt = Math.min(0.2, (now - last) / 1000); last = now;
    var t = now / 1000;
    var rc = host.getBoundingClientRect(), range = rc.height - stage.clientHeight;
    q = range > 4 ? Math.max(0, Math.min(1, -rc.top / range)) : 1;
    spawnT -= dt;
    if (spawnT <= 0) { spawnT = (0.22 + Math.random() * 0.28) * (1 - q * 0.45); spawn(); }
    for (var i = notes.length - 1; i >= 0; i--) {
      var n = notes[i]; n.y -= n.vy * dt; n.x += (n.vx + Math.sin(t * 2.5 + n.ph) * 8) * dt;
      if (n.y < 8 || n.x < -16 || n.x > LW + 8) notes.splice(i, 1);
    }
    draw(t);
  }
  if (!still) host.classList.add('pin');
  layout();
  window.addEventListener('resize', layout);
  if (!still) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(host);
    window.requestAnimationFrame(step);
  } else {
    for (var k = 0; k < 12; k++) notes.push({ x: LW / 2 + (rnd(k) - 0.5) * 160, y: 12 + rnd(k + 40) * (LH * 0.5), c: NOTE_COL[k % 6], k: k % 3 });
    draw(0.6);
  }
})();
