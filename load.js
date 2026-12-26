/* Deploys page: a pixel loading bar that gets to 99% and waits for friday. */
(function () {
  var bar = document.getElementById('lb'), label = document.getElementById('lt'), pc = document.getElementById('lp');
  if (!bar) return;
  var N = 0, cells = [], at = 0, no = 1;
  function build() {
    var n = Math.max(12, Math.floor((bar.clientWidth + 4) / 18));
    if (n === N) return;
    N = n; bar.textContent = ''; cells = [];
    for (var i = 0; i < N; i++) { var c = document.createElement('i'); bar.appendChild(c); cells.push(c); }
    paint();
  }
  function paint() {
    var on = Math.floor(at / 100 * N);
    cells.forEach(function (c, i) { c.className = i < on ? 'on' : i === on ? 'next' : ''; });
    pc.textContent = at + '%';
  }
  window.addEventListener('resize', build);
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { at = 60; build(); return; }
  build();
  (function step() {
    var wait = 90 + Math.random() * 260;
    if (at >= 99) {
      label.textContent = 'waiting for friday'; wait = 4200;
      window.setTimeout(function () { at = 0; no = no % 6 + 1; label.textContent = 'loading deploy_00' + no; paint(); step(); }, wait);
      return;
    }
    at = Math.min(99, at + 1 + Math.floor(Math.random() * 7)); paint();
    window.setTimeout(step, Math.random() < 0.1 ? 900 : wait);
  })();
})();
