/* ============================================================
   Live colour labels for the brand guides
   Any element with data-token="--name" shows the value that token
   really resolves to on this page. The guides' tokens point at Cargo's
   css/tokens.css, so a Cargo colour change updates the swatch fill,
   its hex label and the copied value with no edit to the guide.

   - .swatch[data-token]: fill comes from the CSS (background:var(--name));
     this sets data-hex and the .swatch-hex label, and re-picks light/dark
     text only when the value differs from the one written in the guide.
   - any other [data-token] (e.g. <code class="tok">): sets the text.
   Labels keep the case they were written in (#002060 or #002060 upper).
   ============================================================ */
(function () {
  var probe = document.createElement('span');
  probe.style.display = 'none';
  document.body.appendChild(probe);

  function toHex(value) {
    probe.style.color = '';
    probe.style.color = value;
    var m = getComputedStyle(probe).color.match(/[\d.]+/g);
    if (!m) return null;
    var hex = '#' + m.slice(0, 3).map(function (n) {
      return ('0' + Math.round(+n).toString(16)).slice(-2);
    }).join('');
    return { hex: hex, rgb: m.slice(0, 3).map(Number) };
  }

  function luminance(rgb) {
    var c = rgb.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function matchCase(sample, hex) {
    return sample && sample === sample.toUpperCase() ? hex.toUpperCase() : hex;
  }

  var root = getComputedStyle(document.documentElement);
  document.querySelectorAll('[data-token]').forEach(function (el) {
    var raw = getComputedStyle(el).getPropertyValue(el.dataset.token).trim() ||
              root.getPropertyValue(el.dataset.token).trim();
    var c = raw && toHex(raw);
    if (!c) return;

    if (el.classList.contains('swatch')) {
      var label = el.querySelector('.swatch-hex');
      var hex = matchCase(label ? label.textContent.trim() : el.dataset.hex, c.hex);
      var changed = (el.dataset.hex || '').toLowerCase() !== c.hex;
      el.dataset.hex = hex;
      if (label) label.textContent = hex;
      if (!changed) return; // the guide's own text colour stands
      // New value: white text when it out-contrasts navy on this fill
      var L = luminance(c.rgb);
      var light = (1.05) / (L + 0.05) >= (L + 0.05) / (luminance([0, 32, 96]) + 0.05);
      el.classList.toggle('light-text', light);
      el.classList.toggle('dark-text', !light);
    } else {
      el.textContent = matchCase(el.textContent.trim(), c.hex);
    }
  });

  probe.remove();
})();
