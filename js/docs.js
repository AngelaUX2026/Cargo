/* Parcel2Go Design System — Documentation JS */

// ─── Sidebar styles (the site header itself is js/site-header.js) ───
(function () {
  var style = document.createElement('style');
  style.textContent = [
    '.ds-layout{padding-top:var(--ds-header-height)!important}',
    '.ds-sidebar{top:var(--ds-header-height)!important}',
    '.ds-topbar{top:var(--ds-header-height)!important}',
    '.ds-on-page-nav{top:calc(var(--ds-header-height) + 60px + 24px)!important}',
    '.ds-nav-subitem{display:block;font-size:12px;color:#595959;text-decoration:none;padding:5px 24px 5px 36px;border-left:3px solid transparent;transition:background .12s,color .12s,border-color .12s}',
    '.ds-nav-subitem:hover{background:var(--surface-brand-01);color:var(--color-secondary);border-left-color:var(--color-secondary)}',
    '.ds-nav-subitem--active{background:var(--surface-brand-01);color:var(--color-secondary);border-left-color:var(--color-primary);font-weight:700}',
    '.ds-nav-link--parent{display:flex;align-items:center;padding:0;border-left:3px solid transparent}',
    '.ds-nav-link--parent:hover{background:var(--surface-brand-01);border-left-color:var(--color-secondary)}',
    '.ds-nav-link__text{flex:1;font-size:14px;font-weight:400;color:var(--text-body-primary);text-decoration:none;padding:8px 0 8px 24px;display:block}',
    '.ds-nav-link--parent:hover .ds-nav-link__text{color:var(--color-secondary)}',
    '.ds-nav-link__toggle{background:none;border:none;cursor:pointer;padding:8px 12px;display:flex;align-items:center;color:#a0aec0;flex-shrink:0}',
    '.ds-nav-link__chevron{flex-shrink:0;transition:transform .2s ease}',
    '.ds-nav-link__toggle[aria-expanded="true"] .ds-nav-link__chevron{transform:rotate(180deg)}',
    '.ds-nav-link:hover{border-left-color:#0054a9!important}'
  ].join('');
  document.head.appendChild(style);

})();

// ─── Sidebar toggle (mobile) ───
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const btn = document.querySelector('.ds-sidebar-toggle');
  const isOpen = sidebar.classList.toggle('ds-sidebar--open');
  overlay.classList.toggle('ds-sidebar-overlay--visible');
  if (btn) {
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    btn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  }
  // On mobile the menu opens showing the current page
  if (isOpen && typeof window.revealActiveNav === 'function') window.revealActiveNav();
}

// ─── Copy to clipboard (colour swatches, partner logos, icons) ───
function copyToClipboard(el, value, announceLabel) {
  function onCopied() {
    el.classList.add('is-copied');
    const textEl = el.querySelector('.ds-copy-badge__text');
    if (textEl) textEl.textContent = 'Copied';
    const live = document.getElementById('ds-copy-announce');
    if (live) { live.textContent = ''; setTimeout(() => { live.textContent = (announceLabel || value) + ' copied'; }, 50); }
    setTimeout(() => {
      el.classList.remove('is-copied');
      if (textEl) textEl.textContent = 'Copy';
    }, 2000);
  }

  function fallbackCopy() {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try { document.execCommand('copy'); onCopied(); } catch (e) { /* copy unsupported */ }
    document.body.removeChild(textarea);
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value).then(onCopied, fallbackCopy);
  } else {
    fallbackCopy();
  }
}

function copySwatch(el, value) {
  copyToClipboard(el, value);
}

// ─── Active nav highlighting ───
function setActiveNav() {
  const path = window.location.pathname;
  const filename = path.split('/').pop() || 'index.html';
  document.querySelectorAll('.ds-nav-link, .ds-nav-subitem').forEach(link => {
    const href = link.getAttribute('href');
    const linkFile = (href || '').split('/').pop();
    if (linkFile === filename || (filename === '' && linkFile === 'index.html')) {
      link.classList.add(link.classList.contains('ds-nav-subitem') ? 'ds-nav-subitem--active' : 'ds-nav-link--active');
    }
  });
}

// ─── Tabs ───
function initTabs() {
  // In-page tabs only - link tabs (e.g. Guidelines | Future Concepts) are plain page links
  document.querySelectorAll('.tabs .tabs__list').forEach(list => {
    const tabs = list.querySelectorAll('.tabs__tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        const allTabs = list.querySelectorAll('.tabs__tab');
        const allPanels = list.closest('.tabs').querySelectorAll('.tabs__panel');
        allTabs.forEach(t => t.setAttribute('aria-selected', 'false'));
        allPanels.forEach(p => p.hidden = true);
        tab.setAttribute('aria-selected', 'true');
        if (panel) panel.hidden = false;
      });
    });
  });
}

// ─── On-page nav scroll spy ───
function initScrollSpy() {
  const sections = document.querySelectorAll('[data-section]');
  const navLinks = document.querySelectorAll('.ds-on-page-nav__link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.remove('ds-on-page-nav__link--active'));
        const active = document.querySelector(`.ds-on-page-nav__link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('ds-on-page-nav__link--active');
      }
    });
  }, { threshold: 0.2, rootMargin: '-60px 0px -60% 0px' });

  sections.forEach(s => observer.observe(s));
}

// ─── Code block copy buttons ───
function initCodeBlocks() {
  document.querySelectorAll('.ds-code-block').forEach(block => {
    const btn = block.querySelector('.ds-code-block__copy');
    const pre = block.querySelector('pre');
    if (btn && pre) {
      btn.addEventListener('click', () => copyToClipboard(pre.textContent.trim(), btn));
    }
  });
}


// ─── Accordions ───
function initAccordions() {
  document.querySelectorAll('.ds-accordion__trigger').forEach(trigger => {
    if (trigger._wired) return;
    trigger._wired = true;
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.ds-accordion__item');
      if (item.classList.contains('ds-accordion__item--disabled')) return;
      const accordion = item.closest('.ds-accordion');
      const isSingle = accordion.dataset.single === 'true';
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      const body = item.querySelector('.ds-accordion__body');
      if (isSingle && !isOpen) {
        accordion.querySelectorAll('.ds-accordion__item').forEach(otherItem => {
          if (otherItem === item) return;
          otherItem.querySelector('.ds-accordion__trigger').setAttribute('aria-expanded', 'false');
          otherItem.querySelector('.ds-accordion__body').classList.remove('is-open');
        });
      }
      trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      body.classList.toggle('is-open', !isOpen);
    });
  });
}

// ─── Expandable nav groups ───
function initExpandableNav() {
  // Subitems are always visible — no toggle needed
}

// ─── Page prev/next nav ───
function initPageNav() {
  const placeholder = document.getElementById('ds-page-nav-auto');
  if (!placeholder) return;

  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  // Build ordered groups from the sidebar nav.
  // Each ds-nav-group__label--link starts a new section; all ds-nav-link and
  // ds-nav-subitem items within that section form its ordered sequence.
  const groups = [];
  let group = null;

  sidebar.querySelectorAll('.ds-nav-group__label--link, .ds-nav-link, .ds-nav-subitem').forEach(el => {
    if (el.classList.contains('ds-nav-group__label--link')) {
      if (group) groups.push(group);
      group = [];
    } else if (group !== null) {
      const href = el.getAttribute('href');
      if (!href) return;
      const textEl = el.querySelector('.ds-nav-link__text');
      const label = textEl ? textEl.textContent.trim() : el.textContent.trim();
      group.push({ href, label });
    }
  });
  if (group) groups.push(group);

  const filename = window.location.pathname.split('/').pop() || 'index.html';
  let prev = null, next = null;

  for (const grp of groups) {
    const idx = grp.findIndex(item => item.href.split('/').pop() === filename);
    if (idx !== -1) {
      prev = idx > 0 ? grp[idx - 1] : null;
      next = idx < grp.length - 1 ? grp[idx + 1] : null;
      break;
    }
  }

  if (!prev && !next) {
    placeholder.remove();
    return;
  }

  let html = '<nav class="ds-page-nav" aria-label="Previous and next pages">';

  if (prev) {
    html += `<a href="${prev.href}" class="ds-page-nav__btn ds-page-nav__btn--prev"><span class="ds-page-nav__label">← Previous</span><span class="ds-page-nav__title">${prev.label}</span></a>`;
  } else {
    html += '<span></span>';
  }

  if (next) {
    html += `<a href="${next.href}" class="ds-page-nav__btn ds-page-nav__btn--next"><span class="ds-page-nav__label">Next →</span><span class="ds-page-nav__title">${next.label}</span></a>`;
  }

  html += '</nav>';

  placeholder.outerHTML = html;
}

// ─── Theme switcher ───
// THEMES, setTheme() and the header dropdown live in js/site-header.js, which loads
// before this file. setTheme() calls refreshTokenValues() below.
// The default theme's id, even if site-header.js failed to load
function defaultThemeId() {
  return typeof THEMES !== 'undefined' ? THEMES[0].id : 'parcel2go';
}

// Reads a token's current value for the active theme, e.g. "#002060"
function tokenValue(name) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  // Hex values are shown in uppercase, including inside gradients
  return v.replace(/#[0-9a-f]{3,8}\b/gi, m => m.toUpperCase());
}

function contrastRatio(a, b) {
  const lum = hex => {
    const n = hex.replace('#', '');
    return [0, 2, 4].map(i => parseInt(n.substr(i, 2), 16) / 255)
      .map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
      .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// A hidden element pinned to the default theme, for comparing values
function themeProbe() {
  let probe = document.getElementById('ds-theme-probe');
  if (!probe) {
    probe = document.createElement('div');
    probe.id = 'ds-theme-probe';
    probe.setAttribute('data-brand', defaultThemeId());
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden';
    document.body.appendChild(probe);
  }
  return probe;
}

// Rewrites hex labels, copy values and contrast badges for the active theme
function refreshTokenValues() {
  // Tokens page: raw-value cells (references like --tint-brand-300 stay as written)
  const brand = document.documentElement.getAttribute('data-brand') || defaultThemeId();
  document.querySelectorAll('tr[id] .ds-token-value').forEach(cell => {
    if (cell.dataset.original === undefined) cell.dataset.original = cell.textContent;
    if (cell.dataset.original.trim().startsWith('--')) {
      // A theme can point a semantic token at a different primitive: data-ref-<brand>
      const key = 'ref' + brand.charAt(0).toUpperCase() + brand.slice(1);
      (cell.querySelector('.ds-token-copy') || cell).textContent = cell.dataset[key] || cell.dataset.original;
      return;
    }
    const nameCell = cell.closest('tr').querySelector('.ds-token-name');
    const v = tokenValue(nameCell ? nameCell.textContent.trim() : '--' + cell.closest('tr').id);
    if (v) (cell.querySelector('.ds-token-copy') || cell).textContent = v;
  });

  // Other token tables: a hex value follows its row's token for the active theme.
  // Only the text is replaced, so a swatch in the same cell is kept.
  document.querySelectorAll('.ds-token-value').forEach(cell => {
    if (cell.closest('tr[id]') || cell.querySelector('[data-token-value]')) return; // handled above / below
    const row = cell.closest('tr');
    const names = row ? row.querySelectorAll('.ds-token-name') : [];
    const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.originalHex === undefined) {
        const m = node.data.match(/#[0-9a-f]{3,8}\b/i);
        node.originalHex = m ? m[0] : null;
      }
      if (!node.originalHex) continue;
      const live = names.length === 1 ? tokenValue(names[0].textContent.trim()) : '';
      const hex = /^#[0-9a-f]{3,8}$/i.test(live) ? live : node.originalHex.toUpperCase();
      node.data = node.data.replace(/#[0-9a-f]{3,8}\b/i, hex);
      break;
    }
  });

  // Other token tables: shadow and font values follow the theme too. A cell only goes live
  // when it shows its token's own Parcel2Go value, checked by applying both to a probe.
  const probe = themeProbe();
  const isDefault = !document.documentElement.getAttribute('data-brand');
  document.querySelectorAll('.ds-token-value').forEach(cell => {
    if (cell.closest('tr[id]') || cell.querySelector('[data-token-value]')) return;
    const names = cell.closest('tr') ? cell.closest('tr').querySelectorAll('.ds-token-name') : [];
    if (names.length !== 1) return;
    const name = names[0].textContent.trim();
    const prop = name.startsWith('--shadow-') ? 'boxShadow' : name === '--font-family' ? 'fontFamily' : null;
    if (!prop) return;
    const target = cell.querySelector('.ds-token-copy') || cell;
    if (cell.dataset.original === undefined) {
      cell.dataset.original = target.textContent.trim();
      probe.style[prop] = cell.dataset.original;
      const shown = getComputedStyle(probe)[prop];
      probe.style[prop] = 'var(' + name + ')';
      cell.dataset.live = String(shown === getComputedStyle(probe)[prop]);
      probe.style[prop] = '';
    }
    if (cell.dataset.live !== 'true') return;
    target.textContent = isDefault ? cell.dataset.original : tokenValue(name);
  });

  // Font names written in page text follow the theme's --font-family
  refreshThemeFont();
  // Brand names written in page text follow the theme's name
  refreshThemeName();

  // Inline value labels, e.g. the semantic table on the Colours page
  document.querySelectorAll('[data-token-value]').forEach(el => {
    const v = tokenValue(el.dataset.tokenValue);
    if (v) el.textContent = v;
  });

  // Colour swatches
  document.querySelectorAll('.ds-swatch[data-token]').forEach(swatch => {
    const hex = tokenValue(swatch.dataset.token);
    if (!hex.startsWith('#')) return;
    swatch.dataset.color = hex;
    swatch.title = 'Copy ' + hex;
    const valueEl = swatch.querySelector('.ds-swatch__value');
    if (valueEl) valueEl.textContent = hex;

    const badge = swatch.querySelector('.ds-contrast-badge');
    const context = swatch.querySelector('.ds-contrast-context');
    if (!badge || !context) return;
    if (context.dataset.base === undefined) {
      // Primary fills are checked against the text that sits on them, not plain white
      context.dataset.base = swatch.dataset.token.startsWith('--color-primary') ? 'on-primary' :
                             context.textContent.trim().startsWith('vs body text') ? 'body' : 'white';
    }
    const base = {
      'on-primary': ['--text-on-primary', 'vs button text'],
      'body': ['--text-body-primary', 'vs body text'],
      'white': ['--color-white', 'vs white']
    }[context.dataset.base];
    const against = tokenValue(base[0]);
    const ratio = contrastRatio(hex, against);
    const level = ratio >= 7 ? ['aaa', 'AAA', ''] :
                  ratio >= 4.5 ? ['aa', 'AA', ''] :
                  ratio >= 3 ? ['aa-lg', 'AA Large', ' - large text & icons only'] :
                  ['fail', 'FAIL', ' - decorative use only'];
    badge.className = 'ds-contrast-badge ds-contrast-badge--' + level[0];
    badge.innerHTML = `${level[1]} <span class="ds-contrast-ratio">${ratio.toFixed(2)}:1</span>`;
    context.textContent = base[1] + level[2];
  });
}

// The active theme's typeface name, read from --font-family, e.g. "Plus Jakarta Sans"
function themeFontName() {
  const stack = getComputedStyle(document.documentElement).getPropertyValue('--font-family');
  return stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
}

// Elements marked data-theme-font are rewritten for the active theme:
//   data-theme-font="name"    the typeface name, e.g. in prose or a demo label
//   data-theme-font="import"  the Google Fonts @import line for that typeface
//   data-theme-font="family"  the font-family declaration
function refreshThemeFont() {
  const name = themeFontName();
  if (!name) return;
  const text = {
    name: name,
    import: "@import url('https://fonts.googleapis.com/css2?family=" + name.replace(/ /g, '+') + ":wght@400;600;700&display=swap');",
    family: "font-family: '" + name + "', sans-serif;"
  };
  document.querySelectorAll('[data-theme-font]').forEach(el => {
    const v = text[el.dataset.themeFont];
    if (v !== undefined) el.textContent = v;
  });
}

// Elements marked data-theme-name show the active brand's name (--brand-name in
// tokens.css); the helper lives in nav.js so example pages get it too
function refreshThemeName() {
  if (typeof window.applyThemeName === 'function') window.applyThemeName();
}

// ─── Copy token names and values ───
// Every .ds-token-name and .ds-token-value copies its text on click, Enter or Space.
// Table cells keep their cell role: their content is wrapped in a .ds-token-copy span.
function initTokenCopy() {
  if (!document.getElementById('ds-copy-announce')) {
    const live = document.createElement('div');
    live.id = 'ds-copy-announce';
    live.className = 'ds-visually-hidden';
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    document.body.appendChild(live);
  }

  document.querySelectorAll('.ds-token-name, .ds-token-value').forEach(el => {
    if (el.closest('.ds-code-block') || el.querySelector('.ds-token-copy')) return;
    // A value that is itself a token reference copies through the token
    if (el.classList.contains('ds-token-value') && el.querySelector('.ds-token-name')) return;

    let target = el;
    if (el.tagName === 'TD') {
      target = document.createElement('span');
      while (el.firstChild) target.appendChild(el.firstChild);
      el.appendChild(target);
    }
    target.classList.add('ds-token-copy');
    target.setAttribute('role', 'button');
    target.setAttribute('tabindex', '0');
    target.title = 'Copy';

    const copy = e => {
      e.stopPropagation();
      const text = target.textContent.trim();
      if (text) copyToClipboard(target, text, text);
    };
    target.addEventListener('click', copy);
    target.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copy(e); }
    });
  });
}

// ─── Quote box ───
// Length and Weight on the UK tab open a drawer (data-qb-open="<drawer id>"); confirming or
// choosing fills the field. Multiple Parcels draws one row per parcel from the Quantity, or a
// single row when the parcels are the same size and weight.
function initQuoteBoxes() {
  let opener = null;
  const open = (id, trigger) => {
    const d = document.getElementById(id);
    if (!d) return;
    opener = trigger;
    d.classList.add('is-open');
    const first = d.querySelector('input:checked, input, button');
    if (first) first.focus();
  };
  const close = d => {
    d.classList.remove('is-open');
    if (opener) opener.focus();
  };
  const fill = (d, text) => {
    if (opener) opener.querySelector('.qb__trigger-value').textContent = text;
    close(d);
  };
  document.querySelectorAll('[data-qb-open]').forEach(t => {
    t.addEventListener('click', () => open(t.dataset.qbOpen, t));
  });
  document.querySelectorAll('.drawer-backdrop[data-qb-drawer]').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d) close(d); });
    d.querySelectorAll('[data-qb-close]').forEach(b => b.addEventListener('click', () => close(d)));
    d.addEventListener('keydown', e => { if (e.key === 'Escape') close(d); });
    const confirm = d.querySelector('[data-qb-confirm]');
    if (confirm) confirm.addEventListener('click', () => {
      if (confirm.dataset.qbConfirm === 'length') {
        const pick = d.querySelector('input[type="radio"]:checked');
        if (pick) fill(d, pick.closest('label').textContent.trim());
      } else {
        const w = d.querySelector('[data-qb-weight]');
        if (w && w.value) fill(d, w.value);
      }
    });
    // Weight categories fill the field straight away
    d.querySelectorAll('input[data-qb-weight-pick]').forEach(r => r.addEventListener('change', () => {
      const w = d.querySelector('[data-qb-weight]');
      if (w) w.value = r.value;
      fill(d, r.value);
    }));
  });

  // Tabs (and the narrow-width select) for quote boxes marked data-qb-tabs
  document.querySelectorAll('.qb[data-qb-tabs]').forEach(qb => {
    const tabs = qb.querySelectorAll('.quote-tabs__tab');
    const panels = qb.querySelectorAll('.qb__panel');
    const sel = qb.querySelector('.qb__tab-select');
    const show = i => {
      tabs.forEach((t, n) => t.setAttribute('aria-selected', n === i ? 'true' : 'false'));
      panels.forEach((p, n) => p.classList.toggle('qb__panel--active', n === i));
      if (sel) sel.value = i;
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
    if (sel) sel.addEventListener('change', () => show(parseInt(sel.value, 10)));
  });

  document.querySelectorAll('[data-qb-multi]').forEach(panel => {
    const qty = panel.querySelector('[data-qb-qty]');
    const same = panel.querySelector('[data-qb-same]');
    const rows = panel.querySelector('.qb__parcel-rows');
    const id = panel.id || 'qb';
    const field = (row, name, unit, value) =>
      '<div class="qb__field"><label class="form-label" for="' + id + '-' + row + '-' + name.toLowerCase() + '">' + name + '*</label>' +
      '<div class="form-field"><input class="form-input--bare" type="number" id="' + id + '-' + row + '-' + name.toLowerCase() + '" min="0"' + (value ? ' value="' + value + '"' : '') + '>' +
      '<span class="form-field-suffix">' + unit + '</span></div></div>';
    const draw = () => {
      const n = parseInt(qty.value, 10) || 1;
      const count = same.checked ? 1 : n;
      let html = '';
      for (let i = 1; i <= count; i++) {
        html += '<div class="qb__parcel-row"><span class="qb__parcel-prefix">' + (same.checked ? 'x' + n : i) + '</span>' +
          field(i, 'Length', 'cm') + field(i, 'Width', 'cm') + field(i, 'Height', 'cm') + field(i, 'Weight', 'kg', '1') + '</div>';
      }
      rows.innerHTML = html;
    };
    qty.addEventListener('change', draw);
    same.addEventListener('change', draw);
    draw();
  });
}

// ─── Init ───
document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  initTabs();
  initScrollSpy();
  initCodeBlocks();
  initAccordions();
  refreshTokenValues();
  initTokenCopy();
  initQuoteBoxes();

  // Swatches
  document.querySelectorAll('.ds-swatch[data-color]').forEach(swatch => {
    swatch.addEventListener('click', () => copySwatch(swatch, swatch.dataset.color));
  });

  // Sidebar overlay close
  const overlay = document.getElementById('sidebarOverlay');
  if (overlay) overlay.addEventListener('click', toggleSidebar);
});
