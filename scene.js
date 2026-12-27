(function () {
  var host = document.getElementById('scene');
  if (!host) return;
  var cv = document.getElementById('djcanvas'), stage = cv.parentNode, ctx = cv.getContext('2d');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DJ = { cw: 142, ch: 66, steps: 9, rot: 16 }, img = new Image(), ready = false;
  var W = 0, H = 0, T = 0, words = stage.querySelector('.stext'), dpr = 1, S0 = 1, S1 = 2, queued = false;
  img.onload = function () { ready = true; draw(); };
  img.src = 'djset.png?v=3';
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    T = words ? words.offsetTop + words.offsetHeight : 0; /* the mixer lives under the text */
    S1 = Math.min(W * 0.96 / DJ.cw, (H - T) * 0.9 / DJ.ch);
    S0 = Math.min(S1, Math.max(1.5, Math.min(W * 0.7, 760) / DJ.cw));
    draw();
  }
  function progress() {
    var rc = host.getBoundingClientRect(), range = rc.height - stage.clientHeight;
    return range > 4 ? Math.max(0, Math.min(1, -rc.top / range)) : 0;
  }
  function draw() {
    queued = false;
    if (!ready || !W) return;
    var q = still ? 0 : progress(), e = q * q * (3 - 2 * q), S = S0 + (S1 - S0) * e;
    var step = Math.round(e * (DJ.steps - 1)), rot = Math.floor(q * DJ.rot * 5) % DJ.rot;
    var w = DJ.cw * S, h = DJ.ch * S;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, rot * DJ.cw, step * DJ.ch, DJ.cw, DJ.ch, Math.round((W - w) / 2 * dpr), Math.round((T + (H - T - h) / 2) * dpr), Math.round(w * dpr), Math.round(h * dpr));
  }
  if (!still) host.classList.add('pin');
  layout();
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
  window.addEventListener('scroll', function () { if (!queued) { queued = true; window.requestAnimationFrame(draw); } }, { passive: true });
})();
