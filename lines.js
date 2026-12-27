/* Breaks every paragraph into even lines, with at least four words on each line wherever the column can hold four. */
(function () {
  var ctx = document.createElement('canvas').getContext('2d'), NB = '\u00a0', list = [];
  document.querySelectorAll('p').forEach(function (p) {
    if (p.childNodes.length === 1 && p.firstChild.nodeType === 3 && p.textContent.trim().split(/\s+/).length > 4) list.push({ p: p, n: p.firstChild, w: p.textContent.trim().split(/\s+/) });
  });
  function room(p) { var b = p; while (b && !b.clientWidth) b = b.parentElement; return b ? b.clientWidth : 0; }
  function fit() {
    list.forEach(function (o) {
      o.n.data = o.w.join(' '); /* measure the column with plain text */
    });
    list.map(function (o) { return room(o.p); }).forEach(function (W, k) {
      var o = list[k], w = o.w, n = w.length, best = [0], from = [0], i, j;
      ctx.font = getComputedStyle(o.p).font; W -= 2;
      var sp = ctx.measureText(NB).width, len = w.map(function (x) { return ctx.measureText(x).width; });
      for (j = 1; j <= n; j++) {
        best[j] = Infinity;
        for (i = j - 1, W0 = -sp; i >= 0; i--) {
          var W0; W0 += len[i] + sp;
          if (W0 > W && i < j - 1) break;
          var s = Math.max(0, W - W0) / W, short = Math.max(0, 4 - (j - i));
          var c = best[i] + (j === n ? s * s * 0.5 : s * s) + short * short * 3 + 0.02;
          if (c < best[j]) { best[j] = c; from[j] = i; }
        }
      }
      var out = []; for (j = n; j > 0; j = from[j]) out.unshift(w.slice(from[j], j).join(NB));
      o.n.data = out.join(' ');
    });
  }
  var t; fit(); window.addEventListener('load', fit); window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 60); });
})();
