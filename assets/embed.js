/* Brings the rest of the site into the full guide.
   Each <details data-embed="/some/page/"> loads that page's own content the first time it is opened,
   so the guide shows the same text as the standalone page and never drifts from it. */
(function () {
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var loaded = {};
  function load(d) {
    if (d.getAttribute('data-done')) return Promise.resolve();
    var url = d.getAttribute('data-embed'), body = d.querySelector('.fgd-body');
    d.setAttribute('data-done', '1');
    body.innerHTML = '<p class="note">Loading...</p>';
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
      var doc = new DOMParser().parseFromString(h, 'text/html');
      var root = doc.querySelector('article.prose') || doc.querySelector('main');
      Array.prototype.forEach.call(root.querySelectorAll('script,style,noscript,[data-print],.dl,.print-head'), function (e) { e.remove(); });
      Array.prototype.forEach.call(root.querySelectorAll('p'), function (e) { if (/^\s*Guide version \d/.test(e.textContent)) e.remove(); });
      var first = root.querySelector('p');
      if (first && /&larr;|\u2190/.test(first.innerHTML) && first.querySelector('a[href^="/business/"],a[href^="/guide/"],a[href^="/guides/"]') && !first.textContent.replace(/[\u2190\s\u00b7]|Back to[^\u00b7]*|All business paths|Health|Back/gi, '').trim()) first.remove();
      var key = 'e' + (Object.keys(loaded).length + 1); loaded[url] = key;
      if (!d.hasAttribute('data-noprefix')) {
        Array.prototype.forEach.call(root.querySelectorAll('[id]'), function (e) { e.id = key + '-' + e.id; });
        Array.prototype.forEach.call(root.querySelectorAll('a[href^="#"]'), function (a) { var t = a.getAttribute('href').slice(1); if (t) a.setAttribute('href', '#' + key + '-' + t); });
      }
      var hs = root.querySelectorAll('h1,h2,h3,h4,h5,h6'), min = 6;
      Array.prototype.forEach.call(hs, function (x) { min = Math.min(min, +x.tagName.charAt(1)); });
      var shift = 4 - min;
      Array.prototype.slice.call(hs).forEach(function (x) {
        var n = Math.min(6, Math.max(4, +x.tagName.charAt(1) + shift)), y = doc.createElement('h' + n);
        y.innerHTML = x.innerHTML; if (x.id) y.id = x.id; x.parentNode.replaceChild(y, x);
      });
      body.innerHTML = root.innerHTML;
      var sc = d.getAttribute('data-script');
      if (sc) { var el = document.createElement('script'); el.src = sc; document.body.appendChild(el); }
    }).catch(function () { d.removeAttribute('data-done'); body.innerHTML = '<p>Could not load this part. <a href="' + esc(url) + '">Open it on its own page</a>.</p>'; });
  }
  document.addEventListener('toggle', function (e) { var d = e.target; if (d.open && d.hasAttribute && d.hasAttribute('data-embed')) load(d); }, true);

  /* open a collapsed part when a link points at it */
  function openFromHash() {
    var h = location.hash.slice(1); if (!h) return;
    var t = document.getElementById(h), p = t;
    while (p) { if (p.tagName === 'DETAILS') p.open = true; p = p.parentElement; }
  }
  window.addEventListener('hashchange', openFromHash); openFromHash();

  /* the business-guide finder */
  var q = document.getElementById('bgq');
  if (q) {
    var items = Array.prototype.slice.call(document.querySelectorAll('details.bg')), cats = Array.prototype.slice.call(document.querySelectorAll('details.bgcat')), cnt = document.getElementById('bgcount');
    var run = function () {
      var t = q.value.trim().toLowerCase(), n = 0;
      items.forEach(function (d) { var ok = !t || d.getAttribute('data-k').toLowerCase().indexOf(t) > -1; d.hidden = !ok; if (ok) n++; });
      cats.forEach(function (c) { var any = c.querySelector('details.bg:not([hidden])'); c.hidden = !any; if (t && any) c.open = true; });
      cnt.textContent = t ? (n + ' of ' + items.length + ' guides match' + (n ? '' : '. Try one word, such as "wood".')) : '';
    };
    q.addEventListener('input', run);
    document.getElementById('bgclr').addEventListener('click', function () { q.value = ''; run(); });
  }
})();
