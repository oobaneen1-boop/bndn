/* يرسم بطاقات الفنانات (القائمة، وقسم الرئيسية) وصفحة الفنانة. root = مسار مجلد artists/ من الصفحة الحالية */
(function () {
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function img(src, root, cls) { var i = el('img', cls); i.src = root + src; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; return i; }
  function waLink(a, msg) { var n = String(a.whatsapp || '').replace(/\D/g, ''); return n.length > 8 ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg) : ''; }

  function card(a, root) {
    var c = el('a', 'ag-card'); c.href = root + 'artist/?a=' + encodeURIComponent(a.slug);
    var st = el('div', 'ag-stack'), pos = ['front', 'mid', 'back'];
    (a.cover || []).slice(0, 3).forEach(function (s, i) { st.appendChild(img(s, root, 'ag-i ' + pos[i])); });
    if (a.example) st.appendChild(el('span', 'ag-badge', 'مثال'));
    c.appendChild(st);
    var p = el('div', 'ag-plate');
    p.appendChild(el('h3', '', a.name));
    p.appendChild(el('p', 'ag-meta', [a.tag, a.place].filter(Boolean).join(' · ')));
    p.appendChild(el('p', 'ag-bio', a.bio));
    p.appendChild(el('span', 'ag-go', 'شوفي صفحتها ←'));
    c.appendChild(p); return c;
  }

  function list(target, root, limit) {
    var data = (window.BD_ARTISTS || []).slice(0, limit || 99);
    data.forEach(function (a) { target.appendChild(card(a, root)); });
  }

  function page(root) {
    var slug = new URLSearchParams(location.search).get('a');
    var a = (window.BD_ARTISTS || []).filter(function (x) { return x.slug === slug; })[0];
    var box = document.getElementById('ap');
    if (!a) { box.appendChild(el('p', 'ag-empty', 'ما لقينا هالفنانة. ارجعي لقائمة الفنانات واختاري من هناك.')); return; }
    document.title = a.name + ' | فنانات المجتمع';
    var head = el('section', 'ap-head');
    var col = el('div', 'ap-col');
    var st = el('div', 'ag-stack ap-stack'), pos = ['front', 'mid', 'back'];
    (a.cover || []).slice(0, 3).forEach(function (s, i) { st.appendChild(img(s, root, 'ag-i ' + pos[i])); });
    if (a.example) st.appendChild(el('span', 'ag-badge', 'مثال'));
    col.appendChild(st);
    var tx = el('div', 'ap-txt');
    tx.appendChild(el('p', 'ap-k', [a.tag, a.place].filter(Boolean).join(' · ')));
    tx.appendChild(el('h1', 'ap-name', a.name));
    tx.appendChild(el('p', 'ap-bio', a.bio));
    var act = el('div', 'ap-act');
    var w = waLink(a, 'هلا، شفت أعمالچ بمعرض الفنانات وأريد أتواصل وياچ');
    if (w) { var b = el('a', 'btn red', 'تواصلي وياها على واتساب'); b.href = w; b.target = '_blank'; b.rel = 'noopener'; act.appendChild(b); }
    if (a.email) { var m = el('a', 'btn line'); m.href = 'mailto:' + a.email; m.appendChild(el('span', 'ltr', a.email)); act.appendChild(m); }
    tx.appendChild(act);
    head.appendChild(col); head.appendChild(tx); box.appendChild(head);

    var ws = el('section', 'ap-works');
    var sh = el('div', 'sh'); sh.appendChild(el('div', 'k', 'الأعمال')); sh.appendChild(el('h2', '', 'من أعمال ' + a.name)); ws.appendChild(sh);
    var g = el('div', 'ap-grid');
    (a.works || []).forEach(function (k) {
      var f = el('figure', 'ap-work'); f.appendChild(img(k.img, root, ''));
      var cap = el('figcaption'); cap.appendChild(el('b', '', k.title));
      if (k.desc) cap.appendChild(el('span', '', k.desc));
      f.appendChild(cap); g.appendChild(f);
    });
    ws.appendChild(g); box.appendChild(ws);
  }
  window.BDArtists = { card: card, list: list, page: page };
})();
