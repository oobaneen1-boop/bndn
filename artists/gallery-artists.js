/* معرض المجتمع: بطاقات الفنانات الحقيقيات (صورة + الاسم)، كل بطاقة تفتح ملف الفنانة.
   المصدر: الأعمال المنشورة من حسابات البنات (account/js/gallery.js)، مجموعة حسب اسم الفنانة. */
(function () {
  var ROOT = '../artists/';
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  var box = document.getElementById('cgArtists'), grid = document.getElementById('grid');
  var loading = el('p', 'cg-loading', 'لحظة، نجيب الفنانات…'); box.appendChild(loading);

  function tile(name, img, href) {
    var c = el('a', 'cg-tile'); c.href = href;
    var ph = el('div', 'cg-tile-ph'); if (img) ph.appendChild(img); c.appendChild(ph);
    var n = el('div', 'cg-tile-name'); n.appendChild(el('span', '', name)); c.appendChild(n); return c;
  }
  function build() {
    var figs = Array.prototype.slice.call(grid.querySelectorAll('figure.art'));
    var seen = {}, n = 0;
    figs.forEach(function (f) {
      var by = f.querySelector('.by'), name = by ? by.textContent.trim() : '';
      if (!name || seen[name]) return; seen[name] = true;
      var img = f.querySelector('.ph img'), i = null;
      if (img) { i = el('img'); i.src = img.src; i.alt = ''; }
      var t = tile(name, i, ROOT + 'artist/?c=' + encodeURIComponent(name)); box.appendChild(t); n++;
      if (!i) { var tries = 0, iv = setInterval(function () { var im = f.querySelector('.ph img'); if (im) { var x = el('img'); x.src = im.src; x.alt = ''; t.querySelector('.cg-tile-ph').appendChild(x); clearInterval(iv); } if (++tries > 20) clearInterval(iv); }, 500); }
    });
    grid.hidden = true;
    loading.remove();
    if (!n && !box.querySelector('.ag-empty-box')) BDArtists.emptyState(box, ROOT);
  }
  var tries = 0, iv = setInterval(function () {
    tries++;
    var figs = grid.querySelectorAll('figure.art').length;
    var imgs = grid.querySelectorAll('.ph img').length;
    var st = document.getElementById('state'), msg = st ? st.textContent.trim() : '';
    if ((figs && imgs >= figs) || (!figs && msg) || tries > 40) { clearInterval(iv); build(); }
  }, 400);
})();
