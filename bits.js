/* Loose pixels in the empty space: code marks that twitch, and step out of the cursor's way. */
(function () {
  var G = {
    semi: ['.##.', '#..#', '#..#', '.##.', '....', '.##.', '.##.', '.#..', '#...'],
    prompt: ['#...', '.#..', '..#.', '.#..', '#..###'],
    slash: ['..#..#', '..#..#', '.#..#.', '.#..#.', '#..#..'],
    note: ['..##', '..#.#', '..#', '###', '##.'],
    brace: ['.##...##.', '.#.....#.', '#...#...#', '.#.....#.', '.##...##.'],
    trail: ['#.#', '.#.#', '#.#', '....#', '.....#']
  };
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, all = [];
  document.querySelectorAll('[data-bits]').forEach(function (sec) {
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    sec.getAttribute('data-bits').split(' ').forEach(function (b) {
      var q = b.split(':'), el = document.createElement('i'), px = [];
      el.className = 'bit' + (q[3] ? ' ' + q[3] : ''); el.setAttribute('aria-hidden', 'true'); el.style.left = q[1] + '%'; el.style.top = q[2] + 'px';
      G[q[0]].forEach(function (row, y) { row.split('').forEach(function (c, x) {
        if (c !== '#') return;
        var p = document.createElement('b'); p.style.left = x + 'em'; p.style.top = y + 'em'; el.appendChild(p); px.push(p);
      }); });
      sec.appendChild(el); all.push({ el: el, px: px, dx: 0, dy: 0 });
    });
  });
  if (still || !all.length) return;
  window.setInterval(function () {
    var o = all[Math.floor(Math.random() * all.length)], p = o.px[Math.floor(Math.random() * o.px.length)], d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)];
    p.style.transform = 'translate(' + d[0] + 'em,' + d[1] + 'em)';
    window.setTimeout(function () { p.style.transform = ''; }, 420);
  }, 260);
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    all.forEach(function (o) {
      var r = o.el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
      var x = r.left - o.dx + 20 - e.clientX, y = r.top - o.dy + 20 - e.clientY, d = Math.sqrt(x * x + y * y) || 1, f = Math.max(0, 1 - d / 130);
      var nx = Math.round(x / d * f * 8) * 7, ny = Math.round(y / d * f * 8) * 7;
      if (nx !== o.dx || ny !== o.dy) { o.dx = nx; o.dy = ny; o.el.style.transform = 'translate(' + nx + 'px,' + ny + 'px)'; }
    });
  }, { passive: true });
})();
