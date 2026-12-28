/* Background for the blue sections: lines of code type themselves in,
   drift upward, and now and then rewrite themselves into music. */
(function () {
  var CODE = [
    'git push origin friday',
    'if (day === "friday") deploy();',
    'const set = await dj.play();',
    'npm run deploy',
    '> code freeze: on',
    'while (friday) dance();',
    'ssh office.local',
    'SELECT * FROM desks;',
    'return music;',
    'export default friday;',
    'merge --no-ff weekend',
    '// TODO: close the laptop',
    'deploy --target real-employees',
    'status: live',
    'for (const desk of office) desk.clear();',
    'await weekend.start();'
  ];
  var MUSIC = [
    'bpm: 128',
    'kick, snare, hat, clap',
    'drop in 3, 2, 1',
    'fade in: bass',
    'side a, track 01',
    'now playing: friday',
    'mix.next(track);',
    'cue the next record',
    'play it one more time',
    'volume: up'
  ];
  var GLITCH = '01<>/=;{}';
  var FONT = "13px ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
  var ROW = 24;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function Field(host) {
    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none';
    host.insertBefore(canvas, host.firstChild);
    var ctx = canvas.getContext('2d');
    var corner = !!host.querySelector('.corner'); /* keep the code clear of the contact lines */
    var light = host.classList.contains('hero'), INK = light ? 'rgba(11,36,196,' : 'rgba(255,255,255,', dim = light ? 0.75 : 1; /* blue code on the light pages */
    var w = 0, h = 0, cw = 8, lines = [], keep = [], running = false, raf = 0, last = 0, onScreen = true;

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = FONT; ctx.textBaseline = 'top';
      cw = ctx.measureText('M').width;
      /* real text and form fields: the code passes behind them, never through them */
      var hr = host.getBoundingClientRect(), els = host.querySelectorAll('h1, p, .say > span, .cta, .chips, form, .pxlap, .post');
      keep = [];
      var lap = host.querySelector('.pxlap'), wm = host.querySelector('.wordmark'), hn = host.querySelector('.hint');
      if (lap && wm && hn) { var A = lap.getBoundingClientRect(), W = wm.getBoundingClientRect(), Z = hn.getBoundingClientRect(); keep.push([W.left - hr.left - 60, A.top - hr.top - 30, W.right - hr.left + 60, Math.max(Z.bottom, W.bottom) - hr.top + 20]); } /* homepage: one quiet area around the laptop and the wordmark */
      for (var i = 0; i < els.length; i++) {
        var e = els[i].getBoundingClientRect();
        if (e.width && e.height) keep.push([e.left - hr.left - 14, e.top - hr.top - 20, e.right - hr.left + 14, e.bottom - hr.top + 6]);
        
      }
    }
    function covered(x, y) {
      var d = window.dancerBox; if (d && x > d[0] && x < d[2] && y > d[1] && y < d[3]) return true; /* somebody is dancing here */
      for (var i = 0; i < keep.length; i++) if (x > keep[i][0] && x < keep[i][2] && y > keep[i][1] && y < keep[i][3]) return true;
      return false;
    }

    function target() { return Math.max(5, Math.min(26, Math.floor((w * h) / 42000))); }

    function spawn(settled) {
      var code = pick(CODE), music = pick(MUSIC);
      var len = Math.max(code.length, music.length);
      var x = 0, y = 0, clear = false;
      for (var tries = 0; tries < 10 && !clear; tries++) {
        x = Math.round((Math.random() * Math.max(40, w - len * cw - 24) + 12) / cw) * cw;
        y = Math.round((Math.random() * (h + 40)) / ROW) * ROW;
        clear = true;
        for (var k = 0; k < lines.length; k++) {
          var o = lines[k];
          if (Math.abs(o.y - y) < ROW * 1.5 && x < o.x + (o.len + 5) * cw && o.x < x + (len + 5) * cw) { clear = false; break; }
        }
      }
      if (!clear) return;
      var line = {
        code: code, music: music, len: len,
        x: x,
        y: y,
        morphs: Math.random() < 0.45,
        phase: 'type', t: 0, typed: 0, morphed: 0, alpha: 1,
        hold: 2 + Math.random() * 2.5
      };
      if (settled) {
        line.typed = code.length;
        if (line.morphs && Math.random() < 0.6) { line.morphed = len; line.phase = 'play'; }
        else { line.phase = 'hold'; }
        line.t = Math.random() * line.hold;
      }
      lines.push(line);
    }

    function step(dt) {
      for (var i = lines.length - 1; i >= 0; i--) {
        var l = lines[i];
        l.y -= 5.5 * dt;
        l.t += dt;
        if (l.phase === 'type') {
          l.typed = Math.min(l.code.length, l.typed + 5 * dt);
          if (l.typed >= l.code.length) { l.phase = 'hold'; l.t = 0; }
        } else if (l.phase === 'hold') {
          if (l.t > l.hold) { l.phase = l.morphs ? 'morph' : 'fade'; l.t = 0; }
        } else if (l.phase === 'morph') {
          l.morphed = Math.min(l.len, l.morphed + 5.5 * dt);
          if (l.morphed >= l.len) { l.phase = 'play'; l.t = 0; }
        } else if (l.phase === 'play') {
          if (l.t > 4.5) { l.phase = 'fade'; l.t = 0; }
        } else if (l.phase === 'fade') {
          l.alpha = Math.max(0, 1 - l.t / 1.2);
          if (l.alpha <= 0) { lines.splice(i, 1); continue; }
        }
        if (l.y < -ROW) lines.splice(i, 1);
      }
      if (lines.length < target() && Math.random() < dt * 2.2) spawn(false);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < lines.length; i++) {
        var l = lines[i];
        var m = Math.floor(l.morphed), typed = Math.floor(l.typed);
        var edge = Math.max(0, Math.min(1, light ? l.y / 30 : (l.y - 64) / 70));
        if (corner) edge *= Math.max(0, Math.min(1, (h - 110 - l.y) / 60));
        if (light) edge *= Math.max(0, Math.min(1, (h - 20 - l.y) / 30));
        if (edge <= 0) continue;
        for (var c = 0; c < l.len; c++) {
          var ch, a;
          if (c < m) { ch = l.music.charAt(c); a = 0.36; }
          else if (c === m && l.phase === 'morph') { ch = GLITCH.charAt(Math.floor(Math.random() * GLITCH.length)); a = 0.6; }
          else if (c < typed) { ch = l.code.charAt(c); a = 0.2; }
          else { continue; }
          if (!ch || ch === ' ' || covered(l.x + c * cw, l.y)) continue;
          ctx.fillStyle = INK + (dim * a * l.alpha * edge).toFixed(3) + ')';
          ctx.fillText(ch, l.x + c * cw, l.y);
        }
        if (l.phase === 'type' && !covered(l.x + typed * cw, l.y)) {
          ctx.fillStyle = INK + (dim * 0.35 * edge).toFixed(3) + ')';
          ctx.fillText('_', l.x + typed * cw, l.y);
        }
      }
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      step(dt); draw();
      raf = window.requestAnimationFrame(frame);
    }
    function start() { if (running || reduce) return; running = true; last = performance.now(); window.cancelAnimationFrame(raf); raf = window.requestAnimationFrame(frame); }
    function stop() { running = false; window.cancelAnimationFrame(raf); }
    function sync() { if (onScreen && !document.hidden) start(); else stop(); }

    size();
    var n = target();
    for (var i = 0; i < n; i++) spawn(true);
    draw();

    window.addEventListener('resize', function () { size(); draw(); });
    window.addEventListener('load', function () { size(); draw(); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; sync(); }).observe(host);
    }
    sync();
  }

  function init() {
    var hosts = document.querySelectorAll('.c1:not(.bar), .hero:not(.btop)');
    for (var i = 0; i < hosts.length; i++) Field(hosts[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
