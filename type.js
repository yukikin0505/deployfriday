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
  var i = 0;
  function type() {
    if (i >= spans.length) return;
    if (i > 0) spans[i - 1].classList.remove('cur');
    spans[i].style.visibility = 'visible'; spans[i].classList.add('cur'); i++;
    window.setTimeout(type, 40 + Math.random() * 60);
  }
  window.setTimeout(type, 350);
})();
