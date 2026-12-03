/* ============================================================
   Smart Send brand guide 2026 - shared motion
   Functional, data-led, easy to switch off. Everything here is skipped
   under prefers-reduced-motion (the page is already complete without it).
   1. Grid pulses   - [data-grid-pulse="n"] : short light segments travel the 40px lines
   2. Count up once - .count[data-to]       : figures count up the first time they're seen
   3. Floating UI   - .fui-stage.fui-anim    : the image lands, then its cards
   ============================================================ */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.SSMotion = { reduce: reduce };
  if (reduce) return;

  /* ---------- 1. Grid pulses (the Smart Send brand device) ----------
     Like packets moving: a few segments run along the grid lines and fade.
     Mostly white at ~35%, the odd one green. Max 6 at once (n on the attribute).
     Pauses when the host is offscreen or the tab is hidden. */
  var GRID = 40;
  function gridPulse(host) {
    var max = Math.max(1, Math.min(6, parseInt(host.getAttribute('data-grid-pulse'), 10) || 6));
    var cv = document.createElement('canvas');
    cv.className = 'gp-canvas';
    cv.setAttribute('aria-hidden', 'true');
    host.insertBefore(cv, host.firstChild);
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, pulses = [], raf = null, last = 0, nextSpawn = 0, visible = false;

    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = host.clientWidth; H = host.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // Vertical lines match the ground's background-position: one runs down the centre.
    function vLines() { var o = (W / 2) % GRID, a = []; for (var x = o; x <= W; x += GRID) a.push(Math.round(x)); return a; }
    function hLines() { var a = []; for (var y = GRID; y <= H - 1; y += GRID) a.push(y); return a; }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

    function spawn() {
      var small = W < 640, cap = small ? Math.min(3, max) : max;
      if (pulses.length >= cap) return;
      var vert = Math.random() < 0.45, lines = vert ? vLines() : hLines();
      if (!lines.length) return;
      var span = vert ? H : W, dir = Math.random() < 0.5 ? 1 : -1;
      var travel = GRID * (3 + Math.floor(Math.random() * 6));           // 3-8 modules
      var start = GRID * Math.floor(Math.random() * Math.max(1, (span - travel) / GRID)) + (dir < 0 ? travel : 0);
      pulses.push({
        vert: vert, line: pick(lines) + 0.5, pos: start, dir: dir,
        len: 44 + Math.random() * 56, speed: 46 + Math.random() * 44,     // px, px/s
        travel: travel, done: 0,
        green: Math.random() < 0.14
      });
    }

    function draw(p) {
      var k = p.done / p.travel;
      var env = k < 0.2 ? k / 0.2 : (k > 0.65 ? Math.max(0, (1 - k) / 0.35) : 1);
      var a = (p.green ? 0.55 : 0.35) * env;
      if (a <= 0.003) return;
      var head = p.pos, tail = p.pos - p.dir * p.len;
      var x1, y1, x2, y2;
      if (p.vert) { x1 = x2 = p.line; y1 = tail; y2 = head; } else { y1 = y2 = p.line; x1 = tail; x2 = head; }
      var g = ctx.createLinearGradient(x1, y1, x2, y2);
      var rgb = p.green ? '39,206,90' : '255,255,255';
      g.addColorStop(0, 'rgba(' + rgb + ',0)');
      g.addColorStop(1, 'rgba(' + rgb + ',' + a.toFixed(3) + ')');
      ctx.strokeStyle = g; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }

    function frame(t) {
      raf = null;
      if (!visible || document.hidden) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      if (t >= nextSpawn) { spawn(); nextSpawn = t + 700 + Math.random() * 1100; }
      ctx.clearRect(0, 0, W, H);
      for (var i = pulses.length - 1; i >= 0; i--) {
        var p = pulses[i], step = p.speed * dt;
        p.pos += p.dir * step; p.done += step;
        if (p.done >= p.travel) { pulses.splice(i, 1); continue; }
        draw(p);
      }
      raf = requestAnimationFrame(frame);
    }
    function play() { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

    size();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(host); else window.addEventListener('resize', size);
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) play(); }, { threshold: 0 }).observe(host);
    document.addEventListener('visibilitychange', play);
  }
  document.querySelectorAll('[data-grid-pulse]').forEach(gridPulse);

  /* ---------- 2. Figures count up once, in view ---------- */
  var counts = document.querySelectorAll('.count[data-to]');
  if (counts.length) {
    var fmt = function (v, dec) { return v.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
    var run = function (el) {
      var to = parseFloat(el.getAttribute('data-to')), dec = +(el.getAttribute('data-dec') || 0);
      var dur = +(el.getAttribute('data-dur') || 1100), t0 = performance.now(), final = el.getAttribute('data-final');
      (function step(now) {
        var k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3); // rAF time can precede t0
        el.textContent = fmt(to * e, dec);
        if (k < 1) requestAnimationFrame(step); else el.textContent = final;
      })(t0);
    };
    counts.forEach(function (el) {
      el.setAttribute('data-final', el.textContent);
      if (el.hasAttribute('data-manual')) return;              // started by the page (e.g. the hero window)
      el.textContent = fmt(0, +(el.getAttribute('data-dec') || 0));
    });
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { if (!el.hasAttribute('data-manual')) cio.observe(el); });
    window.SSMotion.countUp = run;
  }

  /* ---------- 3. Floating UI: the image lands, then its cards (one short stagger) ---------- */
  var stages = document.querySelectorAll('.fui-anim');
  if (stages.length) {
    var sio = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); sio.unobserve(e.target); } });
    }, { threshold: 0.25 });
    stages.forEach(function (s) { s.classList.add('fui-arm'); sio.observe(s); });
  }
})();
