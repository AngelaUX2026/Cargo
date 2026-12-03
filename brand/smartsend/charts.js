/* ============================================================
   Smart Send chart pack - charts.js (pairs with charts.css)
   Vanilla JS, no libraries, no fetch - safe on file://.

   Markup: a <figure class="ssc [ssc-dark] [ssc-bare]" data-ssc="TYPE">
   with an optional <figcaption class="ssc-head"> (title + sub) and the data
   in a child <script type="application/json">. TYPE is one of
     line    multi-series line (stores over time)       crosshair + tooltip
     area    one series over time, soft wash            crosshair + tooltip
     column  one series over time, thin columns         per-bar tooltip
     hbar    categories (couriers) with logo labels     per-bar tooltip
     stack   100% stacked bars (share by marketplace)   per-segment tooltip
     kpi     stat tile: value + delta + sparkline
     meter   one ratio against a limit (24 of 38)
   Mini columns for floating cards: <div class="ssc-mini" data-values="1,2,3">.

   Colour follows the entity (see ENT): the key picks the slot, never the row.
   Animates once on first view (600-900ms); reduced motion renders the final
   state. Every chart gets a Table toggle with the same numbers ("table":"sr" keeps the
   table for screen readers only, for product mocks that must not gain a control).
   ============================================================ */
(function () {
  'use strict';
  var cs = document.currentScript;
  var BASE = cs && cs.src ? cs.src.replace(/[^\/]*$/, '') : '';
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NS = 'http://www.w3.org/2000/svg';
  var EASE = 'cubic-bezier(0.2,0,0,1)';

  /* Entities: slot = categorical position (fixed order, never cycled). Logos are the real files. */
  var ENT = {
    you:     { name: 'All stores', slot: 1 },
    total:   { name: 'Parcels', slot: 1 },
    spend:   { name: 'Spend', slot: 1 },
    ebay:    { name: 'eBay', slot: 2, logo: 'partner-logos/ebay.svg', wide: true },
    etsy:    { name: 'Etsy', slot: 3, logo: 'partner-logos/etsy.svg' },
    shopify: { name: 'Shopify', slot: 4, logo: 'partner-logos/shopify.svg' },
    amazon:  { name: 'Amazon', slot: 5, logo: 'partner-logos/amazon.svg' },
    tiktok:  { name: 'TikTok Shop', slot: 6, logo: 'partner-logos/tiktok.svg' },
    other:   { name: 'Other', slot: 0 },
    /* Couriers: the same five data hues in their own fixed order - Evri, Royal Mail, InPost, DPD, Yodel - drawn
       in that order so neighbouring bars are always a validated pair. Any other courier folds into Other (grey). */
    evri:          { name: 'Evri', clogo: 'courier-logos/evri.svg', slot: 2 },
    'royal-mail':  { name: 'Royal Mail', clogo: 'courier-logos/royal-mail.svg', slot: 3 },
    inpost:        { name: 'InPost', clogo: 'courier-logos/inpost.svg', slot: 4 },
    dpd:           { name: 'DPD', clogo: 'courier-logos/dpd.webp', slot: 5 },
    yodel:         { name: 'Yodel', clogo: 'courier-logos/yodel.svg', slot: 6 },
    parcelforce:   { name: 'Parcelforce', clogo: 'courier-logos/parcelforce.webp' },
    dhl:           { name: 'DHL', clogo: 'courier-logos/dhl.webp' },
    ups:           { name: 'UPS', clogo: 'courier-logos/ups.webp' },
    fedex:         { name: 'FedEx', clogo: 'courier-logos/fedex.svg' }
  };
  function ent(s) { var e = ENT[s.key] || {}; return { name: s.name || e.name || s.key, slot: s.slot != null ? s.slot : (e.slot || 0), logo: e.logo, wide: e.wide, clogo: e.clogo }; }
  function col(s) { var e = ent(s); return e.slot ? 'var(--ssc-' + e.slot + ')' : 'var(--ssc-other)'; }

  /* ---------- helpers ---------- */
  function svg(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function h(tag, cls, parent, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function fmt(v, sp, compact) {
    var dec = sp.dec || 0, a = Math.abs(v), s;
    if (compact && a >= 1000) s = (v / 1000).toLocaleString('en-GB', { maximumFractionDigits: a >= 10000 ? 0 : 1 }) + 'k';
    else s = v.toLocaleString('en-GB', { minimumFractionDigits: compact ? 0 : dec, maximumFractionDigits: compact ? 0 : dec });
    return (sp.prefix || '') + s + (sp.suffix || '');
  }
  function nice(max, n) {
    if (!(max > 0)) return { top: 1, step: 1 };
    var raw = max / n, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / mag;
    var nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10, step = nf * mag;
    return { top: Math.ceil(max / step - 1e-9) * step, step: step };
  }
  function logoEl(e, parent) {
    if (!e.logo) return null;
    var w = h('span', 'ssc-logo' + (e.wide ? ' wide' : ''), parent);
    var img = h('img', '', w); img.src = BASE + e.logo; img.alt = ''; img.decoding = 'async';
    return w;
  }
  function lum(rgb) { var m = rgb.match(/[\d.]+/g); if (!m) return 1; var c = m.slice(0, 3).map(function (x) { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function readSpec(fig) {
    var js = fig.querySelector('script[type="application/json"]');
    try { return js ? JSON.parse(js.textContent) : {}; } catch (e) { return {}; }
  }

  /* ---------- shell: head, table toggle, legend, tooltip ---------- */
  function shell(fig, sp) {
    var head = fig.querySelector('.ssc-head');
    if (!head && sp.title) { head = h('figcaption', 'ssc-head', null); var t = h('div', '', head); h('p', 'ssc-title', t, sp.title); if (sp.sub) h('p', 'ssc-sub', t, sp.sub); fig.insertBefore(head, fig.firstChild); }
    var body = h('div', 'ssc-body', fig);
    var table = h('div', 'ssc-twrap', fig); table.hidden = true;
    if (sp.table === 'sr') { table.hidden = false; table.className = 'ssc-twrap ssc-sr'; return { body: body, table: table }; }   /* a table for screen readers, no visible toggle (product mocks) */
    if (!head && sp.table !== false) { head = h('figcaption', 'ssc-head ssc-head-min', null); h('div', '', head); fig.insertBefore(head, fig.firstChild); }
    if (head && !head.querySelector('.ssc-tbtn') && sp.table !== false) {
      var b = h('button', 'ssc-tbtn', head, 'Table'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', 'Show the numbers as a table');
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Chart' : 'Table';
        b.setAttribute('aria-label', on ? 'Show the chart' : 'Show the numbers as a table');
        body.hidden = on; table.hidden = !on;
      });
    }
    return { body: body, table: table };
  }
  function legend(parent, series, mark) {
    if (series.length < 2) return;
    var lg = h('div', 'ssc-legend', parent);
    series.forEach(function (s) {
      var e = ent(s), k = h('span', 'ssc-key', lg);
      var m = h('i', mark === 'rect' ? 'rk' : 'lk', k); m.style.background = col(s);
      logoEl(e, k); h('span', '', k, e.name);
    });
  }
  function tableOf(wrap, headers, rows, caption) {
    var t = h('table', 'ssc-table', wrap);
    if (caption) h('caption', 'ssc-sr', t, caption);
    var tr = h('tr', '', h('thead', '', t)); headers.forEach(function (x) { h('th', '', tr, x).scope = 'col'; });
    var tb = h('tbody', '', t);
    rows.forEach(function (r) { var row = h('tr', '', tb); r.forEach(function (c) { h('td', '', row, c); }); });
  }
  function tipRows(tip, title, rows) {
    tip.textContent = '';
    if (title) h('div', 'ssc-tip-h', tip, title);
    rows.forEach(function (r) { var d = h('div', 'ssc-tip-r', tip); var i = h('i', r.rect ? 'rk' : '', d); i.style.background = r.c; h('b', '', d, r.v); if (r.n) h('span', '', d, r.n); });
  }
  function placeTip(tip, plot, x, y) {
    var pw = plot.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
    var left = x + 14; if (left + tw > pw) left = x - tw - 14; if (left < 0) left = Math.max(0, Math.min(pw - tw, x - tw / 2));
    var top = Math.max(-6, y - th / 2);
    tip.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
  }

  /* ---------- line / area / column (SVG) ---------- */
  function drawXY(fig, st) {
    var sp = st.sp, plot = st.plot; plot.textContent = '';
    var W = Math.max(220, plot.clientWidth || 480), H = sp.height || 220, type = sp.type, n = sp.x.length;
    var ser = sp.series, all = [];
    ser.forEach(function (s) { all = all.concat(s.values); });
    var sc = nice(sp.max || Math.max.apply(null, all), sp.ticks || 4), ticks = [];
    for (var t = 0; t <= sc.top + 1e-9; t += sc.step) ticks.push(t);
    var labs = ticks.map(function (t) { return fmt(t, sp, true); });
    var padL = Math.max(Math.max.apply(null, labs.map(function (l) { return l.length; })) * 6.9 + 12, type === 'column' ? 0 : 30);
    var direct = type === 'line' && ser.length > 1 && ser.length <= 4 && W >= 420;
    var padR = direct ? 92 : (type === 'column' ? 4 : 16), padT = 10, padB = 26;
    var iw = W - padL - padR, ih = H - padT - padB, band = iw / n;
    var X = type === 'column' ? function (i) { return padL + band * i + band / 2; } : function (i) { return padL + (n === 1 ? iw / 2 : i * iw / (n - 1)); };
    var Y = function (v) { return padT + ih - v / sc.top * ih; };
    var s0 = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'class': 'ssc-svg', role: 'img', 'aria-label': sp.label || '' }, plot);
    ticks.forEach(function (t, i) {
      svg('line', { x1: padL, x2: W - padR, y1: Math.round(Y(t)) + 0.5, y2: Math.round(Y(t)) + 0.5, 'class': t === 0 ? 'ssc-base' : 'ssc-grid' }, s0);
      svg('text', { x: padL - 8, y: Y(t) + 4, 'text-anchor': 'end', 'class': 'ssc-tick' }, s0).textContent = labs[i];
    });
    var every = Math.max(1, Math.ceil(n * 30 / iw)), show = {};
    for (var q = 0; q < n; q += every) show[q] = 1;
    if (!show[n - 1]) { delete show[n - 1 - ((n - 1) % every)]; show[n - 1] = 1; show[0] = 1; }
    sp.x.forEach(function (lab, i) {
      if (!show[i]) return;
      svg('text', { x: X(i), y: H - 7, 'text-anchor': 'middle', 'class': 'ssc-tick' }, s0).textContent = lab;
    });
    var marks = [], dots = [];
    if (type === 'column') {
      var s = ser[0], bw = Math.min(24, band * 0.62), y0 = Y(0);
      s.values.forEach(function (v, i) {
        var x = X(i) - bw / 2, y = Y(v), hh = y0 - y, r = Math.min(4, hh, bw / 2);
        var d = 'M' + x + ' ' + y0 + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'H' + (x + bw - r) + 'Q' + (x + bw) + ' ' + y + ' ' + (x + bw) + ' ' + (y + r) + 'V' + y0 + 'Z';
        var emph = sp.emphasis === 'last' ? i === n - 1 : true;
        var p = svg('path', { d: d, 'class': 'ssc-bar' }, s0); p.style.fill = emph ? col(s) : 'var(--ssc-other)';
        p.style.transformOrigin = '0px ' + y0 + 'px';
        marks.push(p);
      });
      var li = n - 1, lv = s.values[li];
      if (sp.labels !== 'none') svg('text', { x: X(li), y: Y(lv) - 7, 'text-anchor': 'middle', 'class': 'ssc-dlab' }, s0).textContent = fmt(lv, sp, false);
      s.values.forEach(function (v, i) {
        var hit = svg('rect', { x: padL + band * i, y: padT, width: band, height: ih, 'class': 'ssc-bhit', tabindex: 0, role: 'img', 'aria-label': sp.x[i] + ': ' + fmt(v, sp) + (sp.unit ? ' ' + sp.unit : '') }, s0);
        var on = function () { marks[i].classList.add('is-hover'); tipRows(st.tip, sp.x[i], [{ c: marks[i].style.fill, v: fmt(v, sp) + (sp.unit ? ' ' + sp.unit : ''), rect: true }]); st.tip.classList.add('on'); placeTip(st.tip, plot, X(i), Y(v)); };
        var off = function () { marks[i].classList.remove('is-hover'); st.tip.classList.remove('on'); };
        hit.addEventListener('pointerenter', on); hit.addEventListener('pointerleave', off);
        hit.addEventListener('focus', on); hit.addEventListener('blur', off);
      });
    } else {
      ser.forEach(function (s) {
        var d = s.values.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join('');
        var area = null;
        if (type === 'area') { area = svg('path', { d: d + 'L' + X(n - 1).toFixed(1) + ' ' + Y(0) + 'L' + X(0).toFixed(1) + ' ' + Y(0) + 'Z', 'class': 'ssc-area' }, s0); area.style.fill = col(s); }
        var p = svg('path', { d: d, 'class': 'ssc-line' }, s0); p.style.stroke = col(s);
        marks.push({ line: p, area: area });
      });
      ser.forEach(function (s) { var c = svg('circle', { cx: X(n - 1), cy: Y(s.values[n - 1]), r: 4, 'class': 'ssc-dot' }, s0); c.style.fill = col(s); dots.push(c); });
      if (direct) {
        var ends = ser.map(function (s, k) { return { k: k, y: Y(s.values[n - 1]) }; }).sort(function (a, b) { return a.y - b.y; });
        var ok = ends.every(function (e, i) { return !i || e.y - ends[i - 1].y >= 15; });
        if (ok) ends.forEach(function (e) { var s = ser[e.k]; var tx = svg('text', { x: X(n - 1) + 10, y: e.y + 4, 'class': 'ssc-dlab' }, s0); tx.textContent = ent(s).name + ' ' + fmt(s.values[n - 1], sp, true); dots[e.k].__lab = tx; });
      } else if (ser.length === 1) {
        var s1 = ser[0]; svg('text', { x: X(n - 1), y: Y(s1.values[n - 1]) - 10, 'text-anchor': 'end', 'class': 'ssc-dlab' }, s0).textContent = fmt(s1.values[n - 1], sp, false);
      }
      // hover + keyboard: crosshair snaps to the nearest X; one tooltip lists every series
      var cross = svg('line', { x1: 0, x2: 0, y1: padT, y2: padT + ih, 'class': 'ssc-cross', visibility: 'hidden' }, s0);
      var hd = ser.map(function (s) { var c = svg('circle', { r: 4, 'class': 'ssc-dot', visibility: 'hidden' }, s0); c.style.fill = col(s); return c; });
      var hit = svg('rect', { x: padL, y: 0, width: iw, height: padT + ih, 'class': 'ssc-hit' }, s0);
      s0.setAttribute('tabindex', '0');
      s0.setAttribute('aria-label', (sp.label || '') + '. Use the left and right arrow keys to read each point.');
      var cur = -1;
      var show = function (i, live) {
        cur = i; var x = X(i);
        cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('visibility', 'visible');
        var rows = ser.map(function (s, k) { hd[k].setAttribute('cx', x); hd[k].setAttribute('cy', Y(s.values[i])); hd[k].setAttribute('visibility', 'visible'); return { c: col(s), v: fmt(s.values[i], sp), n: ser.length > 1 ? ent(s).name : (sp.unit || ''), raw: s.values[i] }; });
        rows.sort(function (a, b) { return b.raw - a.raw; });
        tipRows(st.tip, sp.x[i], rows); st.tip.classList.add('on');
        placeTip(st.tip, plot, x, padT + ih * 0.35);
        if (live) st.live.textContent = sp.x[i] + ': ' + rows.map(function (r) { return (r.n ? r.n + ' ' : '') + r.v; }).join(', ');
      };
      var hide = function () { cross.setAttribute('visibility', 'hidden'); hd.forEach(function (c) { c.setAttribute('visibility', 'hidden'); }); st.tip.classList.remove('on'); };
      var near = function (e) { var r = s0.getBoundingClientRect(), x = e.clientX - r.left; return Math.max(0, Math.min(n - 1, Math.round((x - padL) / iw * (n - 1)))); };
      s0.addEventListener('pointermove', function (e) { show(near(e)); });
      s0.addEventListener('pointerdown', function (e) { show(near(e)); });
      s0.addEventListener('pointerleave', hide);
      s0.addEventListener('focus', function () { show(cur < 0 ? n - 1 : cur, true); });
      s0.addEventListener('blur', hide);
      s0.addEventListener('keydown', function (e) {
        var k = e.key, i = cur < 0 ? n - 1 : cur;
        if (k === 'ArrowLeft') i = Math.max(0, i - 1); else if (k === 'ArrowRight') i = Math.min(n - 1, i + 1);
        else if (k === 'Home') i = 0; else if (k === 'End') i = n - 1; else if (k === 'Escape') { hide(); return; } else return;
        e.preventDefault(); show(i, true);
      });
    }
    st.anim = function (armed) {
      if (type === 'column') {
        marks.forEach(function (p, i) {
          if (armed) { p.style.transform = 'scaleY(0)'; return; }
          p.style.transition = 'transform 720ms ' + EASE + ' ' + (i * 45) + 'ms'; p.style.transform = 'scaleY(1)';
        });
        return;
      }
      marks.forEach(function (m, k) {
        var p = m.line, L = p.getTotalLength ? p.getTotalLength() : 0;
        if (armed) {
          p.style.strokeDasharray = L + ' ' + L; p.style.strokeDashoffset = L;
          if (m.area) { m.area.style.opacity = 0; m.area.style.transform = 'translateY(8px)'; }
          dots[k].style.opacity = 0; if (dots[k].__lab) dots[k].__lab.style.opacity = 0;
          return;
        }
        var dl = k * 90;
        p.style.transition = 'stroke-dashoffset 900ms ' + EASE + ' ' + dl + 'ms'; p.style.strokeDashoffset = 0;
        if (m.area) { m.area.style.transition = 'opacity 700ms ease ' + (dl + 200) + 'ms, transform 700ms ' + EASE + ' ' + (dl + 200) + 'ms'; m.area.style.opacity = ''; m.area.style.transform = 'none'; }
        dots[k].style.transition = 'opacity 240ms ease ' + (dl + 820) + 'ms'; dots[k].style.opacity = 1;
        if (dots[k].__lab) { dots[k].__lab.style.transition = dots[k].style.transition; dots[k].__lab.style.opacity = 1; }
        setTimeout(function () { p.style.strokeDasharray = 'none'; }, 1000 + dl);
      });
    };
  }

  /* ---------- horizontal bars, logos as the category labels ---------- */
  function drawH(fig, st) {
    var sp = st.sp, wrap = st.plot; wrap.textContent = ''; wrap.className = 'ssc-hbars';
    var cats = sp.bars, max = Math.max.apply(null, cats.map(function (c) { return c.value; }));
    var sc = nice(sp.max || max, sp.ticks || 4), s1 = { key: sp.key || 'you' };
    var grid = h('div', 'ssc-hgrid', wrap);
    for (var t = 0; t <= sc.top + 1e-9; t += sc.step) { var g = h('i', t ? '' : 'b', grid); g.style.left = (t / sc.top * 100) + '%'; var l = h('span', '', grid, fmt(t, sp, true)); l.style.left = (t / sc.top * 100) + '%'; }
    var bars = [], vals = [];
    cats.forEach(function (c) {
      var e = ent(c), row = h('div', 'ssc-hrow', wrap);
      row.tabIndex = 0; row.setAttribute('role', 'img'); row.setAttribute('aria-label', e.name + ': ' + fmt(c.value, sp) + (sp.unit ? ' ' + sp.unit : ''));
      var lab = h('span', 'ssc-hlab', row);
      if (e.clogo) { var im = h('img', '', lab); im.src = BASE + e.clogo; im.alt = ''; im.width = 54; im.height = 18; im.decoding = 'async'; h('span', 'nm', lab, e.name); }
      else if (e.logo) { logoEl(e, lab); lab.lastChild.querySelector('img').alt = e.name; }
      else h('span', 'txt', lab, e.name);
      var tr = h('span', 'ssc-htrack', row);
      var b = h('i', 'ssc-hbar', tr); b.style.width = (c.value / sc.top * 100) + '%'; b.style.background = col(sp.byEntity ? c : s1);
      var v = h('b', 'ssc-hval', tr, fmt(c.value, sp)); v.style.left = (c.value / sc.top * 100) + '%';
      bars.push(b); vals.push(v);
      var on = function () { row.classList.add('is-hover'); tipRows(st.tip, e.name, [{ c: b.style.background, v: fmt(c.value, sp) + (sp.unit ? ' ' + sp.unit : ''), rect: true }]); st.tip.classList.add('on'); placeTip(st.tip, wrap, lab.offsetWidth + 12 + tr.offsetWidth * c.value / sc.top, row.offsetTop + 17); };
      var off = function () { row.classList.remove('is-hover'); st.tip.classList.remove('on'); };
      row.addEventListener('pointerenter', on); row.addEventListener('pointerleave', off); row.addEventListener('focus', on); row.addEventListener('blur', off);
    });
    h('div', 'ssc-haxis', wrap);
    wrap.appendChild(st.tip);
    st.anim = function (armed) {
      if (armed) { fig.classList.add('ssc-armed'); return; }
      fig.classList.add('ssc-anim');
      bars.forEach(function (b, i) { b.style.transitionDelay = (i * 60) + 'ms'; vals[i].style.transitionDelay = (i * 60 + 500) + 'ms'; });
      fig.classList.remove('ssc-armed');
    };
  }

  /* ---------- 100% stacked bars ---------- */
  function drawStack(fig, st) {
    var sp = st.sp, wrap = st.plot; wrap.textContent = ''; wrap.className = 'ssc-stack';
    var keys = sp.keys.map(function (k) { return { key: k }; }), segs = [], rowsEl = [];
    sp.rows.forEach(function (r, ri) {
      var tot = 0; keys.forEach(function (k) { tot += r.values[k.key] || 0; });
      var row = h('div', 'ssc-srow' + (r.label ? '' : ' no-lab'), wrap);
      if (r.label) h('span', 'ssc-slab', row, r.label);
      var bar = h('div', 'ssc-sbar', row); rowsEl.push(bar);
      keys.forEach(function (k) {
        var v = r.values[k.key] || 0; if (!v) return;
        var pct = v / tot * 100, e = ent(k), seg = h('span', 'ssc-seg', bar);
        seg.style.flex = pct + ' 1 0'; seg.style.background = col(k);
        seg.tabIndex = 0; seg.setAttribute('role', 'img');
        var txt = Math.round(pct) + '%';
        seg.setAttribute('aria-label', (r.label ? r.label + ', ' : '') + e.name + ': ' + txt);
        h('span', '', seg, txt);
        segs.push(seg);
        var on = function () { seg.classList.add('is-hover'); tipRows(st.tip, r.label || '', [{ c: seg.style.background, v: txt, n: e.name + (sp.unit ? ' - ' + fmt(v, sp) + ' ' + sp.unit : ''), rect: true }]); st.tip.classList.add('on'); placeTip(st.tip, wrap, seg.offsetLeft + seg.offsetWidth / 2 + bar.offsetLeft, row.offsetTop + 14); };
        var off = function () { seg.classList.remove('is-hover'); st.tip.classList.remove('on'); };
        seg.addEventListener('pointerenter', on); seg.addEventListener('pointerleave', off); seg.addEventListener('focus', on); seg.addEventListener('blur', off);
      });
    });
    wrap.appendChild(st.tip);
    // labels only where they fit with padding; ink picked by the fill's luminance
    requestAnimationFrame(function () {
      segs.forEach(function (seg) {
        var t = seg.firstChild, bg = getComputedStyle(seg).backgroundColor, L = lum(bg);
        seg.style.color = (1.05 / (L + 0.05)) >= ((L + 0.05) / (0.0187 + 0.05)) ? '#FFFFFF' : '#002060';
        seg.classList.toggle('hide-lab', t.offsetWidth + 14 > seg.clientWidth);
      });
    });
    st.anim = function (armed) {
      if (armed) { fig.classList.add('ssc-armed'); return; }
      fig.classList.add('ssc-anim'); rowsEl.forEach(function (b, i) { b.style.transitionDelay = (i * 90) + 'ms'; });
      fig.classList.remove('ssc-armed');
    };
  }

  /* ---------- stat tile ---------- */
  function drawKpi(fig, st) {
    var sp = st.sp, b = st.body; b.textContent = ''; fig.classList.add('ssc-kpi');
    h('p', 'ssc-klabel', b, sp.label || '');
    var row = h('div', 'ssc-krow', b), left = h('div', '', row);
    var val = h('p', 'ssc-kval', left, fmt(sp.value, sp));
    if (sp.delta != null) {
      var up = sp.delta >= 0, good = (sp.good || 'up') === 'up' ? up : !up;
      var d = h('p', 'ssc-kdelta ' + (good ? 'good' : 'bad'), left);
      var ic = svg('svg', { viewBox: '0 0 12 12', fill: 'none', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, d);
      svg('path', { d: up ? 'M6 10V2.5M2.8 5.6 6 2.4l3.2 3.2' : 'M6 2v7.5M2.8 6.4 6 9.6l3.2-3.2' }, ic);
      d.appendChild(document.createTextNode((up ? '+' : '') + sp.delta.toLocaleString('en-GB', { maximumFractionDigits: 1 }) + '% '));
      if (sp.period) h('small', '', d, sp.period);
    }
    var pts = sp.spark || [], sv = null, line = null, dot = null;
    if (pts.length > 1) {
      var W = 96, H = 36, mx = Math.max.apply(null, pts), mn = Math.min.apply(null, pts), rg = mx - mn || 1;
      sv = svg('svg', { 'class': 'ssc-spark', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' }, row);
      var XY = function (v, i) { return [(i / (pts.length - 1) * (W - 6) + 1).toFixed(1), (H - 4 - (v - mn) / rg * (H - 10)).toFixed(1)]; };
      var d2 = pts.map(function (v, i) { var p = XY(v, i); return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join('');
      var ar = svg('path', { d: d2 + 'L' + XY(pts[pts.length - 1], pts.length - 1)[0] + ' ' + H + 'L1 ' + H + 'Z', 'class': 'ssc-area' }, sv); ar.style.fill = 'var(--ssc-1)';
      line = svg('path', { d: d2, 'class': 'ssc-line' }, sv); line.style.stroke = 'var(--ssc-1)';
      var e2 = XY(pts[pts.length - 1], pts.length - 1);
      dot = svg('circle', { cx: e2[0], cy: e2[1], r: 3.5, 'class': 'ssc-dot' }, sv); dot.style.fill = 'var(--ssc-1)';
    }
    if (sp.note) h('span', 'ssc-demo', b, sp.note);
    st.anim = function (armed) {
      if (armed) { val.textContent = fmt(0, sp); if (line) { var L = line.getTotalLength(); line.style.strokeDasharray = L; line.style.strokeDashoffset = L; dot.style.opacity = 0; } return; }
      countUp(val, sp.value, sp, 800);
      if (line) { line.style.transition = 'stroke-dashoffset 800ms ' + EASE; line.style.strokeDashoffset = 0; dot.style.transition = 'opacity 200ms ease 760ms'; dot.style.opacity = 1; }
    };
  }
  function countUp(el, to, sp, dur) {
    var t0 = performance.now();
    (function step(now) { var k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e, sp); if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(to, sp); })(t0);
  }

  /* ---------- meter ---------- */
  function drawMeter(fig, st) {
    var sp = st.sp, b = st.body; b.textContent = ''; fig.classList.add('ssc-meter');
    var top = h('div', 'ssc-mtop', b); h('span', 'ssc-mlabel', top, sp.label || '');
    var mv = h('span', 'ssc-mval', top), num = h('b', '', mv, fmt(sp.value, sp)); mv.appendChild(document.createTextNode(' of ' + fmt(sp.max, sp)));
    var tr = h('div', 'ssc-mtrack', b);
    tr.setAttribute('role', 'meter'); tr.setAttribute('aria-valuemin', '0'); tr.setAttribute('aria-valuemax', String(sp.max)); tr.setAttribute('aria-valuenow', String(sp.value));
    tr.setAttribute('aria-valuetext', fmt(sp.value, sp) + ' of ' + fmt(sp.max, sp) + (sp.unit ? ' ' + sp.unit : ''));
    tr.setAttribute('aria-label', sp.label || 'Progress');
    var fill = h('i', '', tr); fill.style.width = Math.min(100, sp.value / sp.max * 100) + '%';
    st.anim = function (armed) {
      if (armed) { fig.classList.add('ssc-armed'); num.textContent = fmt(0, sp); return; }
      fig.classList.add('ssc-anim'); fig.classList.remove('ssc-armed'); countUp(num, sp.value, sp, 800);
    };
  }

  /* ---------- tables ---------- */
  function buildTable(st) {
    var sp = st.sp, w = st.table; w.textContent = '';
    var u = sp.unit ? ' (' + sp.unit + ')' : '';
    if (sp.type === 'hbar') tableOf(w, [sp.catLabel || 'Courier', (sp.valueLabel || 'Value') + u], sp.bars.map(function (c) { return [ent(c).name, fmt(c.value, sp)]; }), sp.label);
    else if (sp.type === 'stack') tableOf(w, [sp.rowLabel || ''].concat(sp.keys.map(function (k) { return ent({ key: k }).name; })), sp.rows.map(function (r) { var tot = 0; sp.keys.forEach(function (k) { tot += r.values[k] || 0; }); return [r.label || 'Share'].concat(sp.keys.map(function (k) { return Math.round((r.values[k] || 0) / tot * 100) + '%'; })); }), sp.label);
    else tableOf(w, [sp.xLabel || 'Month'].concat(sp.series.map(function (s) { return ent(s).name + (sp.series.length === 1 ? u : ''); })), sp.x.map(function (x, i) { return [x].concat(sp.series.map(function (s) { return fmt(s.values[i], sp); })); }), sp.label);
  }

  /* ---------- mount + play once in view ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); var st = e.target.__ssc; if (st && !st.played) { st.played = true; st.anim(false); } });
  }, { threshold: 0.3 }) : null;

  function mount(fig) {
    if (fig.__ssc) return;
    var sp = readSpec(fig); sp.type = fig.getAttribute('data-ssc') || sp.type || 'line';
    if (sp.type === 'kpi' || sp.type === 'meter') sp.table = false;
    var sh = shell(fig, sp);
    var st = { sp: sp, body: sh.body, table: sh.table, played: RM || !io, anim: function () {} };
    fig.__ssc = st;
    if (sp.type === 'kpi') { drawKpi(fig, st); if (!st.played) { st.anim(true); io.observe(fig); } return; }
    if (sp.type === 'meter') { drawMeter(fig, st); if (!st.played) { st.anim(true); io.observe(fig); } return; }
    if (sp.type === 'line' || sp.type === 'area') legend(sh.body, sp.series, 'line');
    if (sp.type === 'stack') legend(sh.body, sp.keys.map(function (k) { return { key: k }; }), 'rect');
    st.plot = h('div', 'ssc-plot', sh.body);
    st.tip = h('div', 'ssc-tip', null); st.tip.setAttribute('aria-hidden', 'true');
    st.live = h('div', 'ssc-sr', sh.body); st.live.setAttribute('aria-live', 'polite');
    var draw = sp.type === 'hbar' ? drawH : sp.type === 'stack' ? drawStack : drawXY;
    var render = function () { draw(fig, st); if (draw === drawXY) st.plot.appendChild(st.tip); if (!st.played) st.anim(true); };
    render(); buildTable(st);
    if (sp.note) h('span', 'ssc-demo', fig, sp.note);
    if (!st.played) io.observe(fig);
    if (draw === drawXY && 'ResizeObserver' in window) {
      var lastW = st.plot.clientWidth;
      new ResizeObserver(function () { var w = st.plot.clientWidth; if (Math.abs(w - lastW) < 2 || !w) return; lastW = w; render(); }).observe(st.plot);
    }
  }
  function mountMini(el) {
    if (el.__ssc) return; el.__ssc = true;
    var v = (el.getAttribute('data-values') || '').split(',').map(Number).filter(function (x) { return !isNaN(x); });
    var mx = Math.max.apply(null, v) || 1; el.textContent = '';
    var bars = v.map(function (x, i) { var b = h('i', i === v.length - 1 ? 'on' : '', el); b.style.height = (x / mx * 100) + '%'; b.style.transitionDelay = (i * 40) + 'ms'; return b; });
    if (RM || !io) return;
    el.classList.add('ssc-armed');
    var o = new IntersectionObserver(function (en) { if (!en[0].isIntersecting) return; o.disconnect(); requestAnimationFrame(function () { el.classList.remove('ssc-armed'); }); }, { threshold: 0.3 });
    o.observe(el);
  }
  function init(root) {
    (root || document).querySelectorAll('figure[data-ssc], div[data-ssc]').forEach(mount);
    (root || document).querySelectorAll('.ssc-mini[data-values]').forEach(mountMini);
  }
  window.SSCharts = { init: init, entities: ENT, base: BASE };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); }); else init();
})();
