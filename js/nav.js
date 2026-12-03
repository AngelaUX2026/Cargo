(function () {
  // Brand theme: apply the theme chosen in the header (docs.js) on every page,
  // including example pages. It is kept for the tab's session only, so a new visit
  // (nothing saved) opens on Parcel2Go, the default.
  // A ?theme=<id> in the address wins and is saved for the tab: links to example pages
  // carry it (see below), because a link that opens a new tab starts with empty storage.
  var brand = null;
  var linked = new URLSearchParams(window.location.search).get('theme');
  if (linked && !/^[\w-]+$/.test(linked)) linked = null;
  try {
    localStorage.removeItem('cargo-theme'); // older versions saved the choice permanently
    if (linked) sessionStorage.setItem('cargo-theme', linked);
    brand = sessionStorage.getItem('cargo-theme');
  } catch (e) { /* storage blocked - only a ?theme= link can change the theme */ }
  brand = linked || brand;
  if (brand && brand !== 'parcel2go') document.documentElement.setAttribute('data-brand', brand);

  // Links to example pages carry the active theme (?theme=smartsend), so "View Live Page"
  // opens in the same theme even in a new tab. Added as the link is used (click, middle-click,
  // right-click), so it also covers links drawn later and the default needs no parameter.
  function carryTheme(e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link || link.getAttribute('href').charAt(0) === '#') return;
    var url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname.indexOf('/example-pages/') === -1) return;
    var current = document.documentElement.getAttribute('data-brand');
    if (current && current !== 'parcel2go') url.searchParams.set('theme', current);
    else url.searchParams.delete('theme');
    link.href = url.href;
  }
  ['click', 'auxclick', 'contextmenu'].forEach(function (type) {
    document.addEventListener(type, carryTheme, true);
  });

  // Page text and logos that follow the active brand, from tokens in css/tokens.css:
  //   data-theme-name               text becomes --brand-name, e.g. "Smart Send"
  //   data-theme-alt / -aria-label  attribute from a template, "{brand}" -> --brand-name
  //   data-theme-logo="logo-on-light"  src becomes <--brand-logo>-logo-on-light.svg, same folder
  // Runs on every page that loads nav.js, including example pages; docs.js calls it
  // again when the theme changes.
  window.applyThemeName = function () {
    // data-theme-only="parcel2go" (space-separated theme ids): hidden in other themes
    var brandId = document.documentElement.getAttribute('data-brand') || 'parcel2go';
    document.querySelectorAll('[data-theme-only]').forEach(function (el) {
      el.hidden = el.getAttribute('data-theme-only').split(/\s+/).indexOf(brandId) === -1;
    });
    var css = getComputedStyle(document.documentElement);
    var unquote = function (v) { return v.trim().replace(/^["']|["']$/g, ''); };
    var name = unquote(css.getPropertyValue('--brand-name'));
    var logo = unquote(css.getPropertyValue('--brand-logo'));
    if (name) {
      document.querySelectorAll('[data-theme-name]').forEach(function (el) { el.textContent = name; });
      document.querySelectorAll('[data-theme-alt]').forEach(function (el) { el.alt = el.getAttribute('data-theme-alt').replace('{brand}', name); });
      document.querySelectorAll('[data-theme-aria-label]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-theme-aria-label').replace('{brand}', name)); });
    }
    var title = document.querySelector('title[data-theme-title]');
    if (title && name) {
      if (!title.dataset.original) title.dataset.original = title.textContent;
      title.textContent = title.dataset.original.replace(/Parcel2Go/g, name);
    }
        if (logo) {
      // Download links for a logo: href and saved file name follow the brand
      document.querySelectorAll('a[data-theme-logo-link]').forEach(function (el) {
        var href = el.getAttribute('href');
        var file = logo + '-' + el.getAttribute('data-theme-logo-link') + '.svg';
        el.setAttribute('href', href.slice(0, href.lastIndexOf('/') + 1) + file);
        el.setAttribute('download', file);
      });
      document.querySelectorAll('img[data-theme-logo]').forEach(function (el) {
        var src = el.getAttribute('src');
        el.setAttribute('src', src.slice(0, src.lastIndexOf('/') + 1) + logo + '-' + el.getAttribute('data-theme-logo') + '.svg');
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.applyThemeName);
  else window.applyThemeName();

  // Sidebar keeps its place between pages, the way Astro Starlight does it: the scroll
  // position is saved for the tab when you leave a page and put back as soon as the
  // menu is drawn, before it is painted. On the live site the menu is written into
  // each page at build time (scripts/build.py); locally it is downloaded. The saved position is ignored if the menu has
  // changed since (its hash differs) or on mobile, where the menu is a pop-out.
  var SIDEBAR_STATE_KEY = 'cargo-sidebar-state';
  var DESKTOP = '(min-width: 901px)'; // matches the sidebar breakpoint in docs.css

  function hashText(text) {
    var h = 0;
    for (var i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
    return String(h);
  }

  // Scrolls the current page's link into view (about a third of the way down) if it
  // is off-screen. Used when there is no saved position, and when the mobile menu opens.
  window.revealActiveNav = function () {
    var scroller = document.getElementById('ds-sidebar-nav');
    var active = scroller && scroller.querySelector('.ds-nav-link--active, .ds-nav-subitem--active');
    if (!active) return;
    var box = scroller.getBoundingClientRect();
    var item = active.getBoundingClientRect();
    if (item.top >= box.top && item.bottom <= box.bottom) return;
    scroller.scrollTop += item.top - box.top - scroller.clientHeight / 3;
  };

  // Restores the saved scroll position (or reveals the current page) and starts
  // saving the position again. Needs only the menu markup, not docs.js.
  function keepSidebarPlace(hash) {
    var scroller = document.getElementById('ds-sidebar-nav');
    if (!scroller) return;
    try {
      var state = JSON.parse(sessionStorage.getItem(SIDEBAR_STATE_KEY) || 'null');
      if (state && state.hash === hash && matchMedia(DESKTOP).matches) scroller.scrollTop = state.scroll;
    } catch (e) { /* storage blocked - fall back to revealing the current page */ }
    // Even after restoring, make sure the current page is visible
    window.revealActiveNav();
    var save = function () {
      try {
        sessionStorage.setItem(SIDEBAR_STATE_KEY, JSON.stringify({ hash: hash, scroll: scroller.scrollTop }));
      } catch (e) { /* storage blocked */ }
    };
    addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); });
    addEventListener('pagehide', save);
  }

  // Menu helpers from docs.js, which loads after this script
  function initNavHelpers() {
    if (typeof setActiveNav === 'function') setActiveNav();
    if (typeof initExpandableNav === 'function') initExpandableNav();
    if (typeof initPageNav === 'function') initPageNav();
  }

  var sidebar = document.getElementById('sidebar');
  if (sidebar && sidebar.hasAttribute('data-prebuilt')) {
    // Live site: scripts/build.py already wrote the menu into the page, with the
    // current page marked, so it is placed before the page is first painted.
    keepSidebarPlace(sidebar.getAttribute('data-nav-hash'));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNavHelpers);
    else initNavHelpers();
  } else if (sidebar) {
    // Local preview: download the menu
    fetch('/partials/nav.html', { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        sidebar.innerHTML = html;
        if (typeof setActiveNav === 'function') setActiveNav();
        keepSidebarPlace(hashText(html));
        if (typeof initExpandableNav === 'function') initExpandableNav();
        if (typeof initPageNav === 'function') initPageNav();
      });
  }

  // On the live site the header is already in the page (scripts/build.py)
  var siteHeaderPlaceholder = document.getElementById('site-header');
  if (siteHeaderPlaceholder) {
    fetch('/partials/site-header.html', { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        siteHeaderPlaceholder.insertAdjacentHTML('beforebegin', html);
        siteHeaderPlaceholder.remove();
        window.applyThemeName();
      });
  }
})();
