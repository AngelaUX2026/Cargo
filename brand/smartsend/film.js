/* Film player for .film figures (brand.css): a muted, looping preview while at least half in view
   (never with prefers-reduced-motion); the button restarts it from the start with sound and controls,
   and comes back as "Watch again" when it ends. Pauses whenever it leaves the view. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('figure.film').forEach(function (fig) {
    var v = fig.querySelector('video'), btn = fig.querySelector('.film-play'), lbl = btn && btn.querySelector('.lbl');
    if (!v || !btn) return;
    var watching = false;
    if (reduce && lbl) lbl.textContent = 'Play the film';
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var on = en[0].isIntersecting;
        if (watching) { if (!on) v.pause(); return; }
        if (reduce) return;
        if (on) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
      }, { threshold: 0.5 }).observe(fig);
    }
    btn.addEventListener('click', function () {
      document.querySelectorAll('figure.film video').forEach(function (o) { if (o !== v) o.pause(); });   // one film with sound at a time
      watching = true; fig.classList.add('is-watching');
      v.loop = false; v.muted = false; v.currentTime = 0; v.controls = true;
      var p = v.play();
      if (p) p.catch(function () { v.muted = true; var q = v.play(); if (q) q.catch(function () {}); });   // sound blocked: play muted, the controls unmute it
      v.focus();
    });
    v.addEventListener('ended', function () {
      watching = false; fig.classList.remove('is-watching'); v.controls = false; v.muted = true; v.loop = true;
      if (lbl) lbl.textContent = 'Watch again';
    });
  });
})();
