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
    tx.appendChild(el('h2', 'ap-lbl', 'نبذة تعريفية'));
    tx.appendChild(el('p', 'ap-bio', a.bio));
    var act = el('div', 'ap-contact');
    act.appendChild(el('h2', 'ap-lbl', 'طريقة التواصل'));
    var btns = el('div', 'ap-act');
    var w = waLink(a, 'هلا، شفت أعمالچ بمعرض الفنانات وأريد أتواصل وياچ');
    if (w) { var b = el('a', 'btn red', 'واتساب'); b.href = w; b.target = '_blank'; b.rel = 'noopener'; btns.appendChild(b); }
    if (a.instagram) {
      var ig = el('a', 'btn line');
      if (a.instagram === 'example') { ig.appendChild(el('span', '', 'إنستغرام (مثال)')); ig.setAttribute('aria-disabled', 'true'); }
      else { ig.href = 'https://instagram.com/' + encodeURIComponent(String(a.instagram).replace(/^@/, '')); ig.target = '_blank'; ig.rel = 'noopener'; ig.appendChild(el('span', 'ltr', '@' + String(a.instagram).replace(/^@/, ''))); }
      btns.appendChild(ig);
    }
    if (a.email) { var m = el('a', 'btn line'); m.href = 'mailto:' + a.email; m.appendChild(el('span', 'ltr', a.email)); btns.appendChild(m); }
    act.appendChild(btns);
    tx.appendChild(act);
    head.appendChild(col); head.appendChild(tx); box.appendChild(head);

    var ws = el('section', 'ap-works');
    var sh = el('div', 'sh'); sh.appendChild(el('div', 'k', 'أعمالها')); sh.appendChild(el('h2', '', 'أعمال ' + a.name + ' وشرحها')); ws.appendChild(sh);
    var g = el('div', 'ap-grid');
    (a.works || []).forEach(function (k) {
      var f = el('figure', 'ap-work'); f.appendChild(img(k.img, root, ''));
      var cap = el('figcaption'); cap.appendChild(el('b', '', k.title));
      if (k.desc) { var d = el('span', 'ap-desc'); d.appendChild(el('b', 'ap-desc-k', 'شرح العمل: ')); d.appendChild(document.createTextNode(k.desc)); cap.appendChild(d); }
      f.appendChild(cap); g.appendChild(f);
    });
    ws.appendChild(g); box.appendChild(ws);
  }
  /* ملف مؤقت لفنانة من حسابات البنات (?c=الاسم): يعرض أعمالها المنشورة. النبذة والتواصل تنضاف لما ينضاف ملفها للبيانات. */
  function community(root, name) {
    var box = document.getElementById('ap');
    document.title = name + ' | معرض المجتمع';
    var tx = el('div', 'ap-txt ap-comm');
    tx.appendChild(el('p', 'ap-k', 'فنانة من المجتمع'));
    tx.appendChild(el('h1', 'ap-name', name));
    box.appendChild(tx);
    var ws = el('section', 'ap-works');
    var sh = el('div', 'sh'); sh.appendChild(el('div', 'k', 'أعمالها')); sh.appendChild(el('h2', '', 'أعمال ' + name)); ws.appendChild(sh);
    var st = el('p', 'ag-empty', 'لحظة، نجيب الأعمال…'); ws.appendChild(st);
    var g = el('div', 'ap-grid'); ws.appendChild(g); box.appendChild(ws);
    var api = window.BNDN_ACCOUNTS_API;
    if (!api) { st.textContent = 'الأعمال مو متاحة هسه.'; return; }
    function call(action, body) { body = body || {}; body.action = action; return fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
    call('gallery').then(function (r) {
      var items = (r && r.ok ? r.items : []).filter(function (x) { return String(x.artist || '').trim() === name; });
      if (!items.length) { st.textContent = 'ماكو أعمال منشورة إلها هسه.'; return; }
      st.remove();
      items.forEach(function (k) {
        var f = el('figure', 'ap-work'), ph = el('div', 'ap-ph'); f.appendChild(ph);
        var cap = el('figcaption'); cap.appendChild(el('b', '', k.title));
        if (k.note) { var d = el('span', 'ap-desc'); d.appendChild(el('b', 'ap-desc-k', 'شرح العمل: ')); d.appendChild(document.createTextNode(k.note)); cap.appendChild(d); }
        f.appendChild(cap); g.appendChild(f);
        call('art_img', { id: k.id }).then(function (x) { if (x && x.ok) { var i = el('img'); i.alt = k.title; i.src = x.data; ph.appendChild(i); } });
      });
    }).catch(function () { st.textContent = 'ما كدرنا نجيب الأعمال. جربي مرة ثانية.'; });
  }
  function route(root) {
    var q = new URLSearchParams(location.search), c = q.get('c');
    if (!q.get('a') && c) return community(root, c.trim());
    page(root);
  }
  window.BDArtists = { card: card, list: list, page: page, route: route };
})();
