/* About page: the friday log prints line by line, once. */
(function () {
  var t = document.querySelector('.term');
  if (!t || !window.IntersectionObserver || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var li = t.querySelectorAll('li');
  t.classList.add('wait');
  var io = new IntersectionObserver(function (e) {
    if (!e[0].isIntersecting) return;
    io.disconnect();
    li.forEach(function (l, i) { window.setTimeout(function () { l.classList.add('on'); }, 200 + i * 420); });
  }, { threshold: 0.35 });
  io.observe(t);
})();
