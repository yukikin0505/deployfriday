(function () {
  var el = document.querySelector('h1');
  if (!el) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var text = el.textContent, spans = [];
  el.setAttribute('aria-label', text);
  el.textContent = '';
  text.split(' ').forEach(function (word, wi, words) {
    var w = document.createElement('span');
    w.style.whiteSpace = 'nowrap';
    w.setAttribute('aria-hidden', 'true');
    word.split('').forEach(function (ch) {
      var s = document.createElement('span');
      s.className = 'tc'; s.textContent = ch; s.style.visibility = 'hidden';
      w.appendChild(s); spans.push(s);
    });
    el.appendChild(w);
    if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
  var run = 0, started = false;
  function type(i, id) {
    if (id !== run || i >= spans.length) return;
    if (i > 0) spans[i - 1].classList.remove('cur');
    spans[i].style.visibility = 'visible'; spans[i].classList.add('cur');
    window.setTimeout(function () { type(i + 1, id); }, 40 + Math.random() * 60);
  }
  function begin() { started = true; run++; var id = run; window.setTimeout(function () { type(0, id); }, 350); }
  function reset() { run++; started = false; spans.forEach(function (s) { s.style.visibility = 'hidden'; s.classList.remove('cur'); }); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var r = es[es.length - 1].intersectionRatio;
      if (r <= 0) { if (started) reset(); } else if (!started && r >= 0.6) begin();
    }, { threshold: [0, 0.6] }).observe(el);
  } else { begin(); }
})();
