/* Fresh PDF downloads for the guides.
   A visitor presses "Download as PDF" and the browser's Save as PDF makes a copy of
   the guide as it is on the site right now, stamped with today's date. */
(function () {
  var article = document.querySelector('article.prose');
  if (!article) return;
  function meta(name) { var m = document.querySelector('meta[name="' + name + '"]'); return m ? m.content : ''; }
  var version = meta('guide-version'), updated = meta('guide-updated');
  var SKIP = { 'pdf-packets': 1, 'career-paths': 1, 'business-guides': 1, 'more-guides': 1 };

  function longDate(d) { return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); }
  function isoDate(d) { var z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function niceUpdated() {
    if (!updated) return '';
    var p = updated.split('-'); return longDate(new Date(+p[0], +p[1] - 1, +p[2]));
  }

  function sections() {
    var out = [], cur = null;
    Array.prototype.forEach.call(article.children, function (el) {
      if (el.tagName === 'H2' && el.id) { cur = { id: el.id, title: el.textContent, els: [el] }; out.push(cur); }
      else if (cur) cur.els.push(el);
    });
    return out;
  }

  var head = document.createElement('div');
  head.className = 'print-head';
  article.insertBefore(head, article.firstChild);

  function printSection(id) {
    var secs = sections(), chosen = [], title;
    if (id === 'all') {
      title = document.querySelector('h1') ? document.querySelector('h1').textContent : 'Guide';
      Array.prototype.forEach.call(article.children, function (el) { if (el !== head) chosen.push(el); });
      secs.forEach(function (s) { if (SKIP[s.id]) s.els.forEach(function (e) { var i = chosen.indexOf(e); if (i > -1) chosen.splice(i, 1); }); });
    } else if (id === 'page') {
      title = document.querySelector('h1').textContent;
      Array.prototype.forEach.call(article.children, function (el) { if (el !== head) chosen.push(el); });
    } else {
      var s = secs.filter(function (x) { return x.id === id; })[0];
      if (!s) return;
      title = s.title; chosen = s.els;
    }
    var now = new Date();
    var line = 'Feels Good Society · ' + title;
    var sub = 'Downloaded ' + longDate(now) + ' from feelsgoodsociety.github.io';
    var ver = [];
    if (version) ver.push('Guide version ' + version);
    if (updated) ver.push('content last updated ' + niceUpdated());
    head.innerHTML = '';
    var h = document.createElement('p'); h.className = 'ph1'; h.textContent = line; head.appendChild(h);
    var p2 = document.createElement('p'); p2.className = 'ph2'; p2.textContent = sub + (ver.length ? ' · ' + ver.join(', ') : ''); head.appendChild(p2);
    chosen.forEach(function (e) { e.classList.add('print-me'); });
    document.body.setAttribute('data-printing', '1');
    var oldTitle = document.title;
    document.title = 'Feels Good - ' + title.replace(/[^\w\s.-]/g, '') + ' - ' + isoDate(now);
    var done = false;
    function cleanup() {
      if (done) return; done = true;
      document.body.removeAttribute('data-printing');
      document.title = oldTitle;
      chosen.forEach(function (e) { e.classList.remove('print-me'); });
    }
    window.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(function () { window.print(); setTimeout(cleanup, 1500); }, 50);
  }

  /* a button after every guide heading */
  sections().forEach(function (s) {
    if (SKIP[s.id] || s.id === 'sources' || s.id === 'crafting-catalog') return;
    var p = document.createElement('p'); p.className = 'no-print dl';
    p.innerHTML = '<button type="button" class="btn small dlbtn" data-print="' + s.id + '">Download as PDF</button>';
    s.els[0].parentNode.insertBefore(p, s.els[0].nextSibling);
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-print]') : null;
    if (!b) return;
    e.preventDefault();
    printSection(b.getAttribute('data-print'));
  });
})();
