(function () {
  var host = document.getElementById('scene');
  if (!host) return;
  var cv = host.querySelector('canvas');
  var ctx = cv.getContext('2d');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LW = 0, LH = 0, floorY = 0, people = [], notes = [], visible = true, last = 0, spawnT = 0;
  var INK = '#0B0B12', CREAM = '#EDE6C8', BLUE = '#0B24C4';
  var NOTE_COL = ['#FF5FA2', '#FFD23F', '#3DDC97', '#4CC9F0', '#FF8A3D', '#B388FF'];
  var SKIN = ['#F2C9A1', '#D9A066', '#8D5524', '#FFDBB5', '#C68642', '#6B4226'];
  var HAIR = ['#1B1B22', '#4A2C17', '#C9A227', '#7A3B1D', '#2B2B33', '#B5B5BD'];
  var SUIT = ['#1F2233', '#2E3350', '#3A3A44', '#15151C', '#4B4F6B', '#26303B'];
  var TIE = ['#E63946', '#FFD23F', '#3DDC97', '#4CC9F0', '#FF8A3D', '#B388FF'];
  var FONT = { D: '110101101101110', E: '111100110100111', P: '110101110100100', L: '100100100100111', O: '010101101101010', Y: '101101010010010', F: '111100110100100', R: '110101110101101', I: '111010010010111', A: '010101111101101', ' ': '000000000000000' };
  function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy;
    ctx.fillStyle = c;
    for (;;) { ctx.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
  }
  function text(str, x, y, c) {
    ctx.fillStyle = c;
    for (var i = 0; i < str.length; i++) {
      var g = FONT[str.charAt(i)]; if (!g) continue;
      for (var r = 0; r < 5; r++) for (var k = 0; k < 3; k++) if (g.charAt(r * 3 + k) === '1') ctx.fillRect(x + i * 4 + k, y + r, 1, 1);
    }
  }
  function rnd(seed) { var x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }
  function layout() {
    var W = host.clientWidth, H = host.clientHeight;
    var s = Math.max(2, Math.round(Math.min(W / 170, H / 190)));
    LW = Math.ceil(W / s); LH = Math.ceil(H / s);
    cv.width = LW; cv.height = LH;
    floorY = Math.round(LH * (LH > LW ? 0.56 : 0.6));
    var n = LW < 230 ? 6 : LW < 320 ? 8 : 10;
    people = [];
    for (var i = 0; i < n; i++) {
      var left = i % 2 === 0, k = Math.floor(i / 2), per = Math.ceil(n / 2);
      var span = LW / 2 - 46, fx = 6 + (k + 0.5) / per * (span - 10) + (rnd(i + 3) - 0.5) * 6;
      var depth = 0.25 + rnd(i + 11) * 0.7;
      people.push({
        x: Math.round(left ? fx : LW - fx - 22), y: Math.round(floorY + 10 + depth * (LH - floorY - 14)),
        skin: SKIN[i % SKIN.length], hair: HAIR[(i * 5 + 1) % HAIR.length], suit: SUIT[(i * 3) % SUIT.length], tie: TIE[(i * 7 + 2) % TIE.length],
        ph: rnd(i + 23), style: i % 3, long: i % 4 === 1
      });
    }
    people.sort(function (a, b) { return a.y - b.y; });
    notes = [];
    draw(0);
  }
  function person(p, t) {
    var beat = Math.floor(t * 2 + p.ph * 2), up = beat % 2, b = up ? 1 : 0, x = p.x, y = p.y - b;
    R(x + 1, p.y - 1, 10, 2, 'rgba(0,0,0,0.25)');
    R(x + 2, y - 11, 3, 10, p.suit); R(x + 7, y - 11, 3, 10, p.suit);
    R(x + 1, p.y - 2, 4, 2, INK); R(x + 7, p.y - 2, 4, 2, INK);
    R(x + 1, y - 23, 10, 13, p.suit);
    R(x + 5, y - 23, 2, 8, '#FFFFFF'); R(x + 5, y - 22, 2, 6, p.tie);
    var mode = (beat + p.style) % 4;
    if (mode === 0) { R(x - 2, y - 33, 3, 11, p.suit); R(x - 2, y - 35, 3, 2, p.skin); R(x + 11, y - 23, 3, 10, p.suit); R(x + 11, y - 13, 3, 2, p.skin); }
    else if (mode === 2) { R(x + 11, y - 33, 3, 11, p.suit); R(x + 11, y - 35, 3, 2, p.skin); R(x - 2, y - 23, 3, 10, p.suit); R(x - 2, y - 13, 3, 2, p.skin); }
    else if (mode === 1) { R(x - 2, y - 23, 3, 7, p.suit); R(x - 3, y - 17, 3, 2, p.skin); R(x + 11, y - 23, 3, 7, p.suit); R(x + 12, y - 17, 3, 2, p.skin); }
    else { R(x - 2, y - 23, 3, 10, p.suit); R(x - 2, y - 13, 3, 2, p.skin); R(x + 11, y - 23, 3, 10, p.suit); R(x + 11, y - 13, 3, 2, p.skin); }
    R(x + 2, y - 32, 8, 9, p.skin);
    R(x + 2, y - 33, 8, 3, p.hair); R(x + 1, y - 32, 1, 3, p.hair); R(x + 10, y - 32, 1, 3, p.hair);
    if (p.long) { R(x + 1, y - 32, 1, 8, p.hair); R(x + 10, y - 32, 1, 8, p.hair); }
    R(x + 4, y - 28, 1, 1, INK); R(x + 7, y - 28, 1, 1, INK);
    R(x + 4, y - 25, 4, 1, up ? '#7A1F2B' : INK);
  }
  function note(n) {
    ctx.fillStyle = n.c; var x = Math.round(n.x), y = Math.round(n.y);
    if (n.k) { ctx.fillRect(x + 1, y, 6, 1); ctx.fillRect(x + 1, y + 1, 1, 4); ctx.fillRect(x + 6, y + 1, 1, 4); ctx.fillRect(x, y + 4, 2, 2); ctx.fillRect(x + 5, y + 4, 2, 2); }
    else { ctx.fillRect(x + 2, y, 1, 6); ctx.fillRect(x + 3, y, 1, 1); ctx.fillRect(x + 4, y + 1, 1, 1); ctx.fillRect(x, y + 4, 3, 2); }
  }
  function draw(t) {
    var cx = Math.round(LW / 2), beat = Math.floor(t * 2) % 2, i;
    R(0, 0, LW, floorY, '#E4E2D6');
    R(0, 0, LW, 7, '#2A2A33');
    for (i = 0; i < 4; i++) R(Math.round(LW * (0.14 + i * 0.24)) - 9, 5, 18, 2, '#FFFBE0');
    var wy = 16, wh = Math.max(34, floorY - 16 - 44), nw = Math.max(2, Math.floor(LW / 70)), gap = 8, ww = Math.floor((LW - gap * (nw + 1)) / nw);
    for (i = 0; i < nw; i++) {
      var wx = gap + i * (ww + gap);
      R(wx - 1, wy - 1, ww + 2, wh + 2, '#FFFFFF');
      R(wx, wy, ww, wh, '#16209A'); R(wx, wy, ww, Math.round(wh * 0.4), '#0B24C4'); R(wx, wy + Math.round(wh * 0.78), ww, Math.ceil(wh * 0.22), '#3A2A7A');
      for (var b = 0; b < Math.floor(ww / 9); b++) {
        var bh = 8 + Math.round(rnd(i * 31 + b) * (wh * 0.5)), bx = wx + 1 + b * 9;
        R(bx, wy + wh - bh, 8, bh, '#0B0B12');
        for (var q = 0; q < bh - 4; q += 4) { if (rnd(i * 7 + b * 13 + q) > 0.45) R(bx + 2, wy + wh - bh + 2 + q, 1, 2, '#FFD23F'); if (rnd(i * 17 + b * 5 + q) > 0.55) R(bx + 5, wy + wh - bh + 2 + q, 1, 2, '#FFD23F'); }
      }
      R(wx + Math.floor(ww / 2), wy, 1, wh, '#FFFFFF');
    }
    R(0, floorY - 3, LW, 3, '#C9C7BA');
    R(0, floorY, LW, LH - floorY, '#3B3E52');
    for (i = 0; i < LH - floorY; i += 6) R(0, floorY + i, LW, 1, '#353849');
    var dk = floorY - 2;
    R(8, dk - 15, 40, 3, '#B9A27A'); R(10, dk - 12, 2, 12, '#8C7A58'); R(44, dk - 12, 2, 12, '#8C7A58');
    R(14, dk - 28, 16, 11, INK); R(15, dk - 27, 14, 9, BLUE); R(21, dk - 17, 2, 2, INK);
    R(34, dk - 20, 6, 5, '#FFFFFF'); R(35, dk - 22, 4, 2, '#C9C7BA');
    R(LW - 48, dk - 15, 40, 3, '#B9A27A'); R(LW - 46, dk - 12, 2, 12, '#8C7A58'); R(LW - 12, dk - 12, 2, 12, '#8C7A58');
    R(LW - 32, dk - 28, 16, 11, INK); R(LW - 31, dk - 27, 14, 9, '#16209A'); R(LW - 25, dk - 17, 2, 2, INK);
    R(LW - 60, dk - 9, 8, 9, '#B5651D'); R(LW - 59, dk - 20, 2, 11, '#2E8B57'); R(LW - 62, dk - 17, 3, 6, '#3DDC97'); R(LW - 56, dk - 19, 3, 7, '#3DDC97'); R(LW - 60, dk - 23, 4, 5, '#2E8B57');
    var tw = Math.min(84, LW - 70), tx = cx - Math.round(tw / 2), ty = floorY + 6, th = 22;
    var sp = [tx - 20, tx + tw + 6];
    for (i = 0; i < 2; i++) {
      R(sp[i] + 6, ty - 6, 2, th + 6, '#1B1B22'); R(sp[i] + 2, ty + th - 1, 10, 2, '#1B1B22');
      R(sp[i], ty - 34, 14, 28, INK); R(sp[i] + 1, ty - 33, 12, 26, '#1B1B22');
      var c1 = beat ? 5 : 4; R(sp[i] + 7 - c1, ty - 20 - c1 + 5, c1 * 2, c1 * 2, '#3A3A44'); R(sp[i] + 5, ty - 17, 4, 4, beat ? '#6B6B78' : '#55555F');
      R(sp[i] + 5, ty - 30, 4, 4, '#3A3A44'); R(sp[i] + 6, ty - 29, 2, 2, '#6B6B78');
    }
    var db = beat ? 1 : 0, dx = cx - 6, dy = ty - 2 - db;
    R(dx + 1, dy - 22, 10, 22, '#15151C');
    R(dx + 2, dy - 31, 8, 9, SKIN[4]); R(dx + 2, dy - 32, 8, 3, '#1B1B22');
    R(dx + 1, dy - 34, 10, 2, INK); R(dx, dy - 32, 2, 6, '#E63946'); R(dx + 10, dy - 32, 2, 6, '#E63946');
    R(dx + 4, dy - 27, 1, 1, INK); R(dx + 7, dy - 27, 1, 1, INK); R(dx + 4, dy - 24, 4, 1, beat ? '#7A1F2B' : INK);
    if (Math.floor(t) % 4 === 3) { R(dx + 11, dy - 34, 3, 12, '#15151C'); R(dx + 11, dy - 36, 3, 2, SKIN[4]); }
    else { R(dx + 11, dy - 22, 3, 6, '#15151C'); R(dx + 12, dy - 17, 6, 3, '#15151C'); R(dx + 18, dy - 17, 2, 3, SKIN[4]); }
    R(dx - 2, dy - 22, 3, 6, '#15151C'); R(dx - 7, dy - 17, 6, 3, '#15151C'); R(dx - 9, dy - 17, 2, 3, SKIN[4]);
    R(tx - 2, ty - 2, tw + 4, 4, '#1B1B22'); R(tx, ty + 2, tw, th - 2, INK);
    text('DEPLOY FRIDAY', cx - 26, ty + 9, '#FFFFFF');
    var dW = 20, dl = cx - 7 - dW - 2, dr = cx + 9;
    var ang = Math.floor(t * 8) % 4, mk = [[0, -2], [2, 0], [0, 2], [-2, 0]][ang];
    [dl, dr].forEach(function (d0, j) {
      R(d0, ty - 8, dW, 6, '#1B1B22'); R(d0 + 1, ty - 9, dW - 2, 1, '#2A2A33');
      R(d0 + 5, ty - 13, 10, 5, '#2A2A33'); R(d0 + 6, ty - 14, 8, 1, '#2A2A33'); R(d0 + 7, ty - 12, 6, 3, '#55555F');
      var m = j ? [[0, -1], [-2, 0], [0, 1], [2, 0]][ang] : mk; R(d0 + 9 + m[0], ty - 11 + Math.sign(m[1]), 2, 1, '#FFFFFF');
      R(d0 + 1, ty - 6, 2, 2, j ? '#3DDC97' : '#FF8A3D'); R(d0 + dW - 3, ty - 6, 2, 2, '#4CC9F0');
    });
    R(cx - 7, ty - 9, 14, 7, '#2A2A33');
    for (i = 0; i < 4; i++) { var lv = 1 + Math.floor(rnd(i + Math.floor(t * 6)) * 4); R(cx - 5 + i * 3, ty - 3 - lv, 2, lv, NOTE_COL[(i + 2) % 6]); }
    R(tx + 3, ty - 12, 14, 10, CREAM); R(tx + 3, ty - 12, 14, 1, '#D6CDAA'); R(tx + 9, ty - 8, 2, 2, BLUE); R(tx + 2, ty - 3, 16, 2, '#D6CDAA');
    for (i = 0; i < people.length; i++) person(people[i], t);
    var kx = LW - 18, ky = LH - 6, ka = ky - 36;
    line(kx, ka + 6, kx - 9, ky, INK); line(kx, ka + 6, kx + 8, ky, INK); line(kx, ka + 6, kx - 1, ky - 3, INK); R(kx - 1, ka, 2, 8, INK);
    R(kx - 8, ka - 9, 15, 10, INK); R(kx - 13, ka - 7, 5, 6, '#2A2A33'); R(kx - 14, ka - 6, 1, 4, '#4CC9F0'); R(kx - 5, ka - 12, 6, 3, '#2A2A33');
    if (Math.floor(t * 1.5) % 2 === 0) R(kx + 3, ka - 7, 2, 2, '#FF2D2D');
    for (i = 0; i < notes.length; i++) note(notes[i]);
  }
  function step(now) {
    window.requestAnimationFrame(step);
    if (!visible || now - last < 80) return;
    var dt = Math.min(0.2, (now - last) / 1000); last = now;
    var t = now / 1000, cx = LW / 2;
    spawnT -= dt;
    if (spawnT <= 0) {
      spawnT = 0.18 + Math.random() * 0.22;
      var side = Math.random() < 0.5 ? -1 : 1;
      notes.push({ x: cx + side * (10 + Math.random() * 16), y: floorY - 8, vx: side * (3 + Math.random() * 9), vy: 13 + Math.random() * 10, ph: Math.random() * 6, c: NOTE_COL[Math.floor(Math.random() * 6)], k: Math.random() < 0.4 ? 1 : 0 });
    }
    for (var i = notes.length - 1; i >= 0; i--) {
      var n = notes[i]; n.y -= n.vy * dt; n.x += (n.vx + Math.sin(t * 2.5 + n.ph) * 8) * dt;
      if (n.y < 8 || n.x < -8 || n.x > LW + 8) notes.splice(i, 1);
    }
    draw(t);
  }
  layout();
  window.addEventListener('resize', layout);
  if (!still) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(host);
    window.requestAnimationFrame(step);
  } else {
    for (var k = 0; k < 14; k++) notes.push({ x: LW / 2 + (rnd(k) - 0.5) * 120, y: 14 + rnd(k + 40) * (floorY - 50), c: NOTE_COL[k % 6], k: k % 2 });
    draw(0.6);
  }
})();
