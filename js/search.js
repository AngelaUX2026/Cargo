window.initSearch = function () {
  var input   = document.getElementById('ds-search-input');
  var results = document.getElementById('ds-search-results');
  var nav     = document.getElementById('ds-sidebar-nav');

  if (!input || !results || !nav) return;

  // Resolve a pages/-relative URL to work from wherever the current page lives
  function resolveUrl(url) {
    var inPages = location.pathname.indexOf('/pages/') !== -1;
    if (!inPages && url.slice(0, 2) !== '..') {
      return 'pages/' + url;
    }
    return url;
  }

  function normalise(str) {
    return (str || '').toLowerCase();
  }

  function score(entry, q) {
    var title    = normalise(entry.title);
    var page     = normalise(entry.page);
    var keywords = normalise(entry.keywords);
    if (title.indexOf(q) !== -1)    return 3;
    if (page.indexOf(q) !== -1)     return 2;
    if (keywords.indexOf(q) !== -1) return 1;
    return 0;
  }

  function search(query) {
    var q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    var scored = [];
    for (var i = 0; i < DS_SEARCH_INDEX.length; i++) {
      var s = score(DS_SEARCH_INDEX[i], q);
      if (s > 0) scored.push({ entry: DS_SEARCH_INDEX[i], s: s });
    }
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, 10).map(function (x) { return x.entry; });
  }

  function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function renderResults(matches) {
    nav.hidden = true;
    if (!matches.length) {
      results.innerHTML = '<div class="ds-search__empty">No results</div>';
      results.hidden = false;
      return;
    }
    // Group by page
    var groups = [];
    var groupMap = {};
    for (var i = 0; i < matches.length; i++) {
      var m = matches[i];
      var pageName = m.page;
      if (!groupMap[pageName]) {
        groupMap[pageName] = [];
        groups.push(pageName);
      }
      groupMap[pageName].push(m);
    }
    var html = '';
    for (var g = 0; g < groups.length; g++) {
      var page = groups[g];
      var items = groupMap[page];
      html += '<div class="ds-search__group">';
      html += '<span class="ds-search__group-label">' + escapeHtml(page) + '</span>';
      for (var j = 0; j < items.length; j++) {
        var entry = items[j];
        var label = entry.title.indexOf(' — ') !== -1
          ? escapeHtml(entry.title.split(' — ')[1])
          : escapeHtml(entry.title);
        html += '<a href="' + resolveUrl(entry.url) + '" class="ds-search__result">' + label + '</a>';
      }
      html += '</div>';
    }
    results.innerHTML = html;
    results.hidden = false;
  }

  function clearSearch() {
    results.hidden = true;
    results.innerHTML = '';
    nav.hidden = false;
  }

  // Input handler
  input.addEventListener('input', function () {
    var q = input.value;
    if (q.trim().length < 2) { clearSearch(); return; }
    renderResults(search(q));
  });

  // Escape clears
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { input.value = ''; clearSearch(); input.blur(); }
    if (e.key === 'ArrowDown') {
      var first = results.querySelector('a');
      if (first) { e.preventDefault(); first.focus(); }
    }
  });

  // Arrow-key navigation within results
  results.addEventListener('keydown', function (e) {
    var links = results.querySelectorAll('a');
    var idx   = Array.prototype.indexOf.call(links, document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (idx < links.length - 1) links[idx + 1].focus();
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (idx === 0) { input.focus(); } else { links[idx - 1].focus(); }
    }
    if (e.key === 'Escape') { input.value = ''; clearSearch(); input.focus(); }
  });

  // Click outside closes results
  document.addEventListener('click', function (e) {
    if (!input.contains(e.target) && !results.contains(e.target)) {
      clearSearch();
      input.value = '';
    }
  });
};
