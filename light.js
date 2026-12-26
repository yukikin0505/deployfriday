/* Homepage: the cursor is a flashlight. Code is hidden in the blue; it shows around the cursor and fades out. */
(function () {
  var host = document.querySelector('#intro header');
  if (!host) return;
  var CODE = ['git push origin friday   ', 'if (day === "friday") deploy();   ', 'const set = await dj.play();   ', 'while (friday) dance();   ',
    'close(laptop);   ', 'deploy --target real-employees   ', 'await weekend.start();   ', '// never deploy on a friday   ', 'return music;   '];
  var FONT = "13px ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
  var ROW = 22, R = 95, cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none';
  host.insertBefore(cv, host.firstChild);
  var W = 0, H = 0, cw = 8, cols = 0, rows = 0, heat, raf = 0, last = 0, px = 0, py = 0, on = false, dpr = 1;
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.font = FONT; ctx.textBaseline = 'top'; ctx.fillStyle = '#FFFFFF';
    cw = ctx.measureText('M').width; cols = Math.ceil(W / cw); rows = Math.ceil(H / ROW); heat = new Float32Array(cols * rows);
  }
  function light(x, y) {
    var c0 = Math.max(0, Math.floor((x - R) / cw)), c1 = Math.min(cols - 1, Math.ceil((x + R) / cw));
    var r0 = Math.max(0, Math.floor((y - R) / ROW)), r1 = Math.min(rows - 1, Math.ceil((y + R) / ROW));
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
      var dx = (c + 0.5) * cw - x, dy = r * ROW + 8 - y, f = 1 - Math.sqrt(dx * dx + dy * dy) / R, k = r * cols + c;
      if (f > 0 && heat[k] < f) heat[k] = f;
    }
  }
  function frame(now) {
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000)), live = false; last = now;
    ctx.clearRect(0, 0, W, H);
    if (on) light(px, py);
    for (var r = 0; r < rows; r++) {
      var line = CODE[r * 5 % CODE.length], off = r * 11;
      for (var c = 0; c < cols; c++) {
        var k = r * cols + c, h = heat[k];
        if (h <= 0) continue;
        var ch = line.charAt((c + off) % line.length);
        if (ch !== ' ') { ctx.globalAlpha = Math.min(0.6, h * 0.8); ctx.fillText(ch, c * cw, r * ROW + 2); }
        heat[k] = h - dt * 1.1; live = true;
      }
    }
    ctx.globalAlpha = 1;
    raf = live ? window.requestAnimationFrame(frame) : 0;
  }
  function at(e) {
    var b = host.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; light(px, py);
    if (!raf) { last = performance.now(); raf = window.requestAnimationFrame(frame); }
  }
  host.addEventListener('pointermove', function (e) { on = e.pointerType !== 'touch'; at(e); });
  host.addEventListener('pointerdown', at);
  host.addEventListener('pointerleave', function () { on = false; });
  window.addEventListener('resize', size);
  size();
})();
