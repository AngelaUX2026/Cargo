/* Photography that breathes - one clip plays at a time, and it loops while it plays.
   Desktop (hover + fine pointer): hovering or focusing a card plays its clip on a loop;
   leaving resets it to the still.
   Touch / no hover: while a set is in view its clips play one after the other and cycle
   round; tapping a card jumps to it. Scrolling away pauses the set.
   Reduced motion: nothing starts on its own; hover, focus and tap still play on request.
   A set is the nearest [data-breathe-group], .grid-2/3/4 or .dad around the clips. */
(function () {
  const vids = [...document.querySelectorAll('video.breathe')];
  if (!vids.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  let current = null;

  const wrapOf = v => v.parentElement;
  const stop = v => {
    v.pause(); v.currentTime = 0; v.loop = false;
    wrapOf(v).classList.remove('is-playing');
    if (current === v) current = null;
  };
  const play = (v, loop) => {
    if (current && current !== v) stop(current);
    current = v; v.loop = loop;
    wrapOf(v).classList.add('is-playing');
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  };

  // Wrap each clip so the badge and progress line sit on the video itself
  vids.forEach(v => {
    const cs = getComputedStyle(v);
    const wrap = document.createElement('span');
    wrap.className = 'breathe-wrap';
    wrap.style.borderRadius = cs.borderRadius;
    if (cs.boxShadow && cs.boxShadow !== 'none') { wrap.style.boxShadow = cs.boxShadow; v.style.boxShadow = 'none'; }
    v.parentNode.insertBefore(wrap, v); wrap.appendChild(v);
    wrap.insertAdjacentHTML('beforeend',
      '<span class="breathe-badge" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3.5 2.2l6 3.8-6 3.8z" fill="currentColor"/></svg></span>' +
      '<span class="breathe-bar" aria-hidden="true"><i></i></span>');
    const bar = wrap.querySelector('.breathe-bar i');
    v.muted = true; v.playsInline = true; v.loop = false;
    v.addEventListener('timeupdate', () => { bar.style.transform = 'scaleX(' + (v.duration ? v.currentTime / v.duration : 0) + ')'; });
  });

  // Group clips into sets
  const groups = new Map();
  vids.forEach(v => {
    const g = v.closest('[data-breathe-group]') || v.closest('.grid-4, .grid-3, .grid-2') || v.closest('.dad') || wrapOf(v);
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(v);
  });

  groups.forEach((list, g) => {
    let idx = 0, inView = false;

    list.forEach((v, i) => {
      const target = v.closest('.photo-card') || wrapOf(v);   // the whole card is the hit area
      target.classList.add('breathe-target');
      if (!target.hasAttribute('tabindex')) target.tabIndex = 0;

      // Desktop: hover or keyboard focus plays and loops
      target.addEventListener('mouseenter', () => { if (hoverMQ.matches) play(v, true); });
      target.addEventListener('mouseleave', () => { if (hoverMQ.matches && current === v) stop(v); });
      target.addEventListener('focus', () => { if (hoverMQ.matches) play(v, true); });
      target.addEventListener('blur', () => { if (hoverMQ.matches && current === v) stop(v); });

      // Touch: tap jumps to this clip within the sequence
      target.addEventListener('click', () => {
        if (hoverMQ.matches) return;
        idx = i; play(v, list.length === 1);
      });

      // Touch: when one ends, the next in the set starts (and the set cycles round)
      v.addEventListener('ended', () => {
        if (hoverMQ.matches) return;
        stop(v);
        idx = (i + 1) % list.length;
        if (inView && !reduce) play(list[idx], list.length === 1);
      });
    });

    // Touch: run the sequence only while the set is on screen
    new IntersectionObserver(es => es.forEach(e => {
      inView = e.isIntersecting;
      if (hoverMQ.matches || reduce) return;
      if (inView) play(list[idx], list.length === 1);
      else if (list.includes(current)) stop(current);
    }), { threshold: 0.5 }).observe(g);
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden && current) current.pause(); });
})();
