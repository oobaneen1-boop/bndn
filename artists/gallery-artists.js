/* معرض المجتمع: بطاقات فنانات (صورة + الاسم بس)، كل بطاقة تفتح ملف الفنانة.
   المصدر: artists/artists-data.js. الأعمال المنشورة من حسابات البنات (account/js/gallery.js)
   تنجمع حسب اسم الفنانة: إذا الاسم موجود بحقل galleryName ببيانات الفنانة تنربط بملفها،
   وإلا يفتح ملف مؤقت ?c=<الاسم> يعرض أعمالها. */
(function () {
  var ROOT = '../artists/';
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function profile(a) { return ROOT + 'artist/?a=' + encodeURIComponent(a.slug); }
  function data() { return window.BD_ARTISTS || []; }

  function tile(name, imgEl, href, example) {
    var c = el('a', 'cg-tile'); c.href = href;
    var ph = el('div', 'cg-tile-ph'); if (imgEl) ph.appendChild(imgEl); c.appendChild(ph);
    var n = el('div', 'cg-tile-name'); n.appendChild(el('span', '', name));
    if (example) n.appendChild(el('span', 'cg-badge', 'مثال'));
    c.appendChild(n); return c;
  }

  function renderArtists() {
    var box = document.getElementById('cgArtists');
    data().forEach(function (a) {
      var src = (a.cover && a.cover[0]) || (a.works && a.works[0] && a.works[0].img);
      var i = null; if (src) { i = el('img'); i.src = ROOT + src; i.alt = ''; i.loading = 'lazy'; }
      box.appendChild(tile(a.name, i, profile(a), a.example));
    });
  }

  function communityTiles() {
    var grid = document.getElementById('grid'), box = document.getElementById('cgArtists');
    if (!grid || !box) return;
    var figs = Array.prototype.slice.call(grid.querySelectorAll('figure.art'));
    var seen = {};
    figs.forEach(function (f) {
      var by = f.querySelector('.by'), name = by ? by.textContent.trim() : '';
      if (!name || seen[name]) return; seen[name] = true;
      var a = data().filter(function (x) { return x.galleryName && x.galleryName.trim() === name; })[0];
      var href = a ? profile(a) : ROOT + 'artist/?c=' + encodeURIComponent(name);
      var img = f.querySelector('.ph img'), i = null; if (img) { i = el('img'); i.src = img.src; i.alt = ''; }
      var t = tile(name, i, href, false); box.appendChild(t);
      if (!i) { var tries = 0, iv = setInterval(function () { var im = f.querySelector('.ph img'); if (im) { var n = el('img'); n.src = im.src; n.alt = ''; t.querySelector('.cg-tile-ph').appendChild(n); clearInterval(iv); } if (++tries > 20) clearInterval(iv); }, 500); }
    });
    grid.hidden = true;
  }
  renderArtists();
  var grid = document.getElementById('grid');
  if (grid && window.MutationObserver) {
    var t, done = false;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(communityTiles, 4000); }).observe(grid, { childList: true, subtree: true });
  }
})();
