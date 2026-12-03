/* Site header - one header for the whole site: the Parcel2Go and Smart Send
   brand guides and the Cargo design system.

   Loaded by every design system page (before docs.js) and by the top-level
   brand guide pages. It needs css/tokens.css and nothing else, so its styles
   are injected here rather than living in docs.css or components.css.

   Links:  Brand Identity · Our Story · Brand Guide · Example Pages · Ad Examples
           · Design System, then the Theme dropdown.

   Theme dropdown
   - On a brand guide page it switches brand: it opens the same page in the other
     brand's guide, or that guide's home page if it has no matching page.
   - In the design system it re-themes the components in place. White-label
     themes (no `guide`) appear here only.
   The choice is kept for the browser tab, so moving between the guides and the
   design system keeps the same brand. */

// Every theme is read from css/tokens.css, so adding a theme means adding one
// [data-brand="<id>"] block there (with --brand-name) and its logo files - no
// change here. Parcel2Go is the default and needs no data-brand attribute.
// Brands with a brand guide are listed in BRAND_GUIDES; any other theme is
// white-label and appears in the design system only.
const BRAND_GUIDES = {
  parcel2go: '/brand/parcel2go/',
  smartsend: '/brand/smartsend/'
};
const THEME_BUILDER_URL = '/theme-builder/index.html';

function discoverThemes() {
  const unquote = v => v.trim().replace(/^["']|["']$/g, '');
  const ids = ['parcel2go'];
  Array.prototype.forEach.call(document.styleSheets, sheet => {
    let rules;
    try { rules = sheet.cssRules; } catch (e) { return; } // another site's stylesheet
    Array.prototype.forEach.call(rules || [], rule => {
      const m = rule.selectorText && rule.selectorText.match(/^\[data-brand="([\w-]+)"\]$/);
      if (m && ids.indexOf(m[1]) === -1 && rule.style.getPropertyValue('--brand-name')) ids.push(m[1]);
    });
  });
  const probe = document.createElement('span');
  probe.hidden = true;
  document.documentElement.appendChild(probe);
  const themes = ids.map((id, i) => {
    // Every theme, the default included, is read from its own block. With no data-brand the probe
    // would inherit --brand-name from the page, which shows the active theme's name for Parcel2Go.
    probe.setAttribute('data-brand', id);
    const label = unquote(getComputedStyle(probe).getPropertyValue('--brand-name')) || id;
    return BRAND_GUIDES[id] ? { id: id, label: label, guide: BRAND_GUIDES[id] } : { id: id, label: label };
  });
  probe.remove();
  return themes;
}
const THEMES = discoverThemes();
const THEME_STORAGE_KEY = 'cargo-theme'; // also read by nav.js
const DESIGN_SYSTEM_URL = '/design-system/index.html';

// Future Concepts (/future-concepts/) is unlisted while the design team sets it up:
// reached only by its direct address. Set to true to add it to the header.
const SHOW_FUTURE_CONCEPTS = false;
const FUTURE_CONCEPTS_URL = '/future-concepts/index.html';

// The brand guide pages every guide has, in header order
const GUIDE_PAGES = [
  { file: 'index.html', label: 'Brand Identity' },
  { file: 'story.html', label: 'Our Story' },
  { file: 'brand-guide.html', label: 'Brand Guide' },
  { file: 'examples.html', label: 'Example Pages' },
  { file: 'ad-examples.html', label: 'Ad Examples' }
];

// Which brand guide (if any) this page belongs to, from its address
function guideForPage() {
  const path = window.location.pathname;
  return THEMES.find(t => t.guide && path.indexOf(t.guide) === 0) || null;
}

function currentThemeId() {
  return document.documentElement.getAttribute('data-brand') || THEMES[0].id;
}

function rememberTheme(id) {
  try { sessionStorage.setItem(THEME_STORAGE_KEY, id); } catch (e) { /* storage blocked */ }
}

// Design system: re-theme the page in place
function setTheme(id) {
  const root = document.documentElement;
  if (id === THEMES[0].id) root.removeAttribute('data-brand');
  else root.setAttribute('data-brand', id);
  rememberTheme(id);
  renderHeaderLinks();
  updateHeaderLogo();
  if (typeof refreshTokenValues === 'function') refreshTokenValues();
}

// Header logo follows the active theme: <--brand-logo>-logo-on-dark.svg, named by
// --brand-name. Home goes to the theme's brand guide, or Parcel2Go's if it has none.
function updateHeaderLogo() {
  const home = document.querySelector('.ds-header__home');
  if (!home) return;
  const css = getComputedStyle(document.documentElement);
  const unquote = v => v.trim().replace(/^["']|["']$/g, '');
  const logo = unquote(css.getPropertyValue('--brand-logo')) || 'p2g';
  const name = unquote(css.getPropertyValue('--brand-name')) || 'Parcel2Go';
  const theme = THEMES.find(t => t.id === currentThemeId());
  const guide = theme && theme.guide ? theme : THEMES[0];
  const img = home.querySelector('img');
  img.src = '/assets/logos/' + logo + '-logo-on-dark.svg';
  img.alt = name;
  home.href = (guide.guide || BRAND_GUIDES.parcel2go) + 'index.html';
  home.setAttribute('aria-label', (guide.label || 'Parcel2Go') + ' brand home');
}

// Brand guide: open the same page in the other brand's guide, or its home page
function switchGuide(id) {
  const target = THEMES.find(t => t.id === id);
  if (!target || !target.guide) return;
  rememberTheme(id);
  const file = window.location.pathname.split('/').pop() || 'index.html';
  const known = GUIDE_PAGES.some(p => p.file === file || p.file === file + '.html');
  const page = known ? (file.endsWith('.html') ? file : file + '.html') : 'index.html';
  window.location.href = target.guide + page + window.location.hash;
}

const HEADER_CSS = [
  ':root{--ds-header-height:calc(var(--space-48) + var(--space-12))}',
  '.ds-header{position:fixed;top:0;left:0;right:0;z-index:100;height:var(--ds-header-height);display:flex;align-items:center;gap:var(--space-12);padding:0 var(--space-24);background:var(--color-secondary-strong);font-family:var(--font-family);box-sizing:border-box}',
  '.ds-header--sticky{position:sticky}',
  '.ds-header *{box-sizing:border-box}',
  '.ds-header__home{display:flex;align-items:center;flex-shrink:0}',
  '.ds-header__logo{height:calc(var(--space-24) + var(--space-4));width:auto;display:block}',
  '.ds-header__nav{margin-left:auto;display:flex;align-items:center;gap:var(--space-4)}',
  '.ds-header__link{display:inline-flex;align-items:center;height:var(--space-32);padding:0 var(--space-12);border:var(--border-width-sm) solid transparent;border-radius:var(--radius-sm);font-size:var(--font-size-body-2);font-weight:var(--font-weight-bold);line-height:var(--line-height-body-2);color:color-mix(in srgb, var(--color-white) 80%, transparent);text-decoration:none;white-space:nowrap;transition:background .15s ease,color .15s ease,border-color .15s ease}',
  '.ds-header__link:hover{background:color-mix(in srgb, var(--color-white) 8%, transparent);color:var(--text-body-inverse);text-decoration:none}',
  '.ds-header__link:focus-visible,.ds-header__menu-btn:focus-visible,.ds-header__theme-select:focus-visible{outline:var(--border-width-lg) solid var(--color-focus-ring);outline-offset:var(--space-2)}',
  '.ds-header__link[aria-current="page"],.ds-header__link--section{background:var(--surface-base);color:var(--color-secondary-strong);border-color:var(--surface-base)}',
  '.ds-header__link[aria-current="page"]:hover,.ds-header__link--section:hover{background:var(--surface-base);color:var(--color-secondary-strong)}',
  '.ds-header__theme{display:flex;align-items:center;gap:var(--space-8);margin-left:var(--space-8);padding-left:var(--space-16);border-left:var(--border-width-sm) solid color-mix(in srgb, var(--color-white) 20%, transparent);flex-shrink:0}',
  '.ds-header__theme-label{font-size:var(--font-size-caption);font-weight:var(--font-weight-bold);line-height:var(--line-height-caption);letter-spacing:var(--letter-spacing-eyebrow);text-transform:uppercase;color:color-mix(in srgb, var(--color-white) 60%, transparent)}',
  '.ds-header__theme-field{position:relative;display:flex;align-items:center}',
  '.ds-header__theme-select{appearance:none;-webkit-appearance:none;height:var(--space-32);padding:0 var(--space-40) 0 var(--space-12);border:var(--border-width-sm) solid var(--border-primary);border-radius:var(--radius-sm);background:var(--form-bg);color:var(--text-body-primary);font-family:var(--font-family);font-size:var(--font-size-body-2);line-height:var(--line-height-body-2);cursor:pointer}',
  '.ds-header__chevron{position:absolute;right:var(--space-12);width:var(--icon-size-sm);height:var(--icon-size-sm);background:var(--icon-primary);pointer-events:none;mask:url(/assets/icons/ChevronSMDown.svg) center/contain no-repeat;-webkit-mask:url(/assets/icons/ChevronSMDown.svg) center/contain no-repeat}',
  '.ds-header__menu-btn{display:none;align-items:center;justify-content:center;width:var(--space-40);height:var(--space-40);margin-left:auto;border:0;border-radius:var(--radius-sm);background:color-mix(in srgb, var(--color-white) 8%, transparent);cursor:pointer}',
  '.ds-header__menu-icon{width:var(--icon-size-lg);height:var(--icon-size-lg);background:var(--text-body-inverse);mask:url(/assets/icons/Menu.svg) center/contain no-repeat;-webkit-mask:url(/assets/icons/Menu.svg) center/contain no-repeat}',
  '.ds-header--open .ds-header__menu-icon{mask-image:url(/assets/icons/Close.svg);-webkit-mask-image:url(/assets/icons/Close.svg)}',
  '@media (max-width: 1100px){',
  '  .ds-header{padding:0 var(--space-16)}',
  '  .ds-header__menu-btn{display:inline-flex}',
  '  .ds-header__theme{margin-left:var(--space-8)}',
  '  .ds-header__nav{display:none;position:absolute;top:var(--ds-header-height);left:0;right:0;flex-direction:column;align-items:stretch;gap:var(--space-4);margin:0;padding:var(--space-8) var(--space-16) var(--space-16);background:var(--color-secondary-strong);box-shadow:var(--shadow-modal)}',
  '  .ds-header--open .ds-header__nav{display:flex}',
  '  .ds-header__link{height:auto;padding:var(--space-12) var(--space-16);font-size:var(--font-size-body-1)}',
  '}',
  '@media (max-width: 480px){',
  '  .ds-header__theme-label{display:none}',
  '  .ds-header__theme{padding-left:0;border-left:none}',
  '}'
].join('');

function linkHtml(href, label, current, section) {
  const cls = 'ds-header__link' + (section ? ' ds-header__link--section' : '');
  return '<a href="' + href + '" class="' + cls + '"' + (current ? ' aria-current="page"' : '') + '>' + label + '</a>';
}

// The brand links point at the active brand's guide. In the design system that is
// the selected theme's guide, or Parcel2Go's for a white-label theme.
function renderHeaderLinks() {
  const nav = document.getElementById('ds-header-nav');
  if (!nav) return;
  const pageGuide = guideForPage();
  const active = THEMES.find(t => t.id === currentThemeId());
  const guide = pageGuide || (active && active.guide ? active : THEMES[0]);
  const file = window.location.pathname.split('/').pop() || 'index.html';
  let html = '';
  GUIDE_PAGES.forEach(p => {
    const current = !!pageGuide && (p.file === file || p.file === file + '.html');
    html += linkHtml(guide.guide + p.file, p.label, current, false);
  });
  html += linkHtml(DESIGN_SYSTEM_URL, 'Design System', false, !pageGuide && window.location.pathname.indexOf('/future-concepts/') !== 0);
  if (SHOW_FUTURE_CONCEPTS) {
    const inConcepts = window.location.pathname.indexOf('/future-concepts/') === 0;
    html += linkHtml(FUTURE_CONCEPTS_URL, 'Future Concepts', false, inConcepts);
  }
  nav.innerHTML = html;
}

function renderSiteHeader() {
  const style = document.createElement('style');
  style.textContent = HEADER_CSS;
  document.head.appendChild(style);

  const pageGuide = guideForPage();
  // Brand guide pages are fixed to their own brand; remember it so the design
  // system opens in the same brand
  if (pageGuide) rememberTheme(pageGuide.id);
  const themes = pageGuide ? THEMES.filter(t => t.guide) : THEMES;
  const current = pageGuide ? pageGuide.id : currentThemeId();

  const header = document.createElement('header');
  header.className = 'ds-header' + (pageGuide ? ' ds-header--sticky' : '');
  let html = '<a href="/brand/parcel2go/index.html" class="ds-header__home" aria-label="Parcel2Go brand home"><img src="/assets/logos/p2g-logo-on-dark.svg" alt="Parcel2Go" class="ds-header__logo"></a>';
  html += '<button type="button" class="ds-header__menu-btn" aria-label="Open site menu" aria-expanded="false" aria-controls="ds-header-nav"><span class="ds-header__menu-icon" aria-hidden="true"></span></button>';
  html += '<nav class="ds-header__nav" id="ds-header-nav" aria-label="Site"></nav>';
  html += '<div class="ds-header__theme"><label class="ds-header__theme-label" for="ds-theme-select">Theme</label><span class="ds-header__theme-field"><select class="ds-header__theme-select" id="ds-theme-select">';
  themes.forEach(t => { html += '<option value="' + t.id + '"' + (t.id === current ? ' selected' : '') + '>' + t.label + '</option>'; });
  // Design system only: a shortcut to the (unlisted) Theme Builder
  if (!pageGuide) html += '<option value="__add-theme">+ Add Theme</option>';
  html += '</select><span class="ds-header__chevron" aria-hidden="true"></span></span></div>';
  header.innerHTML = html;
  document.body.insertBefore(header, document.body.firstChild);
  renderHeaderLinks();
  updateHeaderLogo();

  const select = header.querySelector('#ds-theme-select');
  select.value = current;
  select.addEventListener('change', () => {
    if (select.value === '__add-theme') { select.value = pageGuide ? pageGuide.id : currentThemeId(); window.location.href = THEME_BUILDER_URL; return; }
    return pageGuide ? switchGuide(select.value) : setTheme(select.value);
  });

  const menuBtn = header.querySelector('.ds-header__menu-btn');
  menuBtn.addEventListener('click', () => {
    const open = header.classList.toggle('ds-header--open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close site menu' : 'Open site menu');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('ds-header--open')) menuBtn.click();
  });
}

renderSiteHeader();
