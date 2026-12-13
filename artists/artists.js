/* يرسم بطاقات الفنانات (القائمة، وقسم الرئيسية) وصفحة الفنانة. root = مسار مجلد artists/ من الصفحة الحالية */
(function () {
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function img(src, root, cls) { var i = el('img', cls); if (src) i.src = /^(data:|https?:)/.test(src) ? src : root + src; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; return i; }
  function waLink(a, msg) { var n = String(a.whatsapp || '').replace(/\D/g, ''); return n.length > 8 ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg) : ''; }

  function card(a, root) {
    var c = el('a', 'ag-card'); c.href = a.href || (root + 'artist/?a=' + encodeURIComponent(a.slug));
    var st = el('div', 'ag-stack'), pos = ['front', 'mid', 'back'];
    (a.cover || []).slice(0, 3).forEach(function (s, i) { st.appendChild(img(s, root, 'ag-i ' + pos[i])); });
    c.appendChild(st);
    var p = el('div', 'ag-plate');
    p.appendChild(el('h3', '', a.name));
    var meta = [a.tag, a.place].filter(Boolean).join(' · '); if (meta) p.appendChild(el('p', 'ag-meta', meta));
    if (a.bio) p.appendChild(el('p', 'ag-bio', a.bio));
    p.appendChild(el('span', 'ag-go', 'شوفي صفحتها ←'));
    c.appendChild(p); return c;
  }

  function list(target, root, limit) {
    (window.BD_ARTISTS || []).slice(0, limit || 99).forEach(function (a) { target.appendChild(card(a, root)); });
  }

  function api() { return window.BNDN_ACCOUNTS_API || ''; }
  function call(action, body) { body = body || {}; body.action = action; return fetch(api(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
  /* الفنانات الحقيقيات: كل فنانة إلها عمل منشور بالمعرض (نفس مصدر /gallery/) */
  function realArtists() {
    if (!api()) return Promise.resolve([]);
    return call('gallery').then(function (g) {
      var seen = {}, out = [];
      (g && g.ok ? g.items : []).forEach(function (x) {
        var n = String(x.artist || '').trim(); if (!n) return;
        if (!seen[n]) { seen[n] = { name: n, ids: [] }; out.push(seen[n]); }
        seen[n].ids.push(x.id);
      });
      return Promise.all(out.map(function (a) {
        return call('artist_public', { name: a.name }).then(function (r) { a.profile = r && r.ok ? r.profile : null; }, function () { a.profile = null; }).then(function () {
          return Promise.all(a.ids.slice(0, 3).map(function (id) { return call('art_img', { id: id }).then(function (x) { return x && x.ok ? x.data : null; }, function () { return null; }); }));
        }).then(function (imgs) { a.imgs = imgs.filter(Boolean); return a; });
      }));
    }).catch(function () { return []; });
  }
  function emptyState(target, root) {
    var base = root.replace(/artists\/$/, '');
    var box = el('div', 'ag-empty-box');
    box.appendChild(el('p', '', 'بعد ماكو فنانات معروضات. إذا إنتِ فنانة، اعرضي أعمالچ ويانا.'));
    var b = el('a', 'btn line', 'إنتِ فنانة؟ اعرضي أعمالچ'); b.href = base + 'account/#artist'; box.appendChild(b);
    target.appendChild(box); target.classList.add('ag-is-empty');
  }
  function listReal(target, root, limit) {
    if (!target) return;
    var cards = (window.BD_ARTISTS || []).map(function (a) { return card(a, root); });
    return realArtists().then(function (list) {
      list.forEach(function (a) {
        var p = a.profile || {};
        cards.push(card({ name: a.name, href: root + 'artist/?c=' + encodeURIComponent(a.name), cover: a.imgs, tag: p.kind, bio: p.bio }, root));
      });
      cards = cards.slice(0, limit || 99);
      if (!cards.length) { emptyState(target, root); return; }
      cards.forEach(function (c) { target.appendChild(c); });
    });
  }

  var SHARE_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/></svg>';
  /* زر المشاركة: مشاركة الجهاز (موبايل) إذا متوفرة، وإلا نسخ الرابط + واتساب */
  function shareBlock(a) {
    var box = el('div', 'ap-share'), btn = el('button', 'ap-share-btn'); btn.type = 'button';
    btn.innerHTML = SHARE_ICON + '<span>شاركي الملف</span>';
    var menu = el('div', 'ap-share-menu'); menu.hidden = true;
    var url = location.href.split('#')[0], text = 'شوفي أعمال ' + a.name + ' بمعرض الفنانات';
    var cp = el('button', 'ap-share-opt', 'انسخي الرابط'); cp.type = 'button';
    var wa = el('a', 'ap-share-opt', 'شاركي بواتساب'); wa.href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url); wa.target = '_blank'; wa.rel = 'noopener';
    cp.addEventListener('click', function () {
      function done() { cp.textContent = 'اننسخ الرابط ✓'; setTimeout(function () { cp.textContent = 'انسخي الرابط'; }, 2200); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fb); else fb();
      function fb() { var t = document.createElement('textarea'); t.value = url; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
    });
    menu.appendChild(cp); menu.appendChild(wa);
    btn.addEventListener('click', function () {
      if (navigator.share) { navigator.share({ title: a.name, text: text, url: url }).catch(function () {}); return; }
      menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden));
    });
    box.appendChild(btn); box.appendChild(menu); return box;
  }

  /* يرسم ملف الفنانة (نفس التصميم للأمثلة وللفنانات الحقيقيات). يرجع مقابض لتعبئة الصور لاحقاً */
  function render(a, root) {
    var box = document.getElementById('ap');
    document.title = a.name + ' | فنانات المجتمع';
    var head = el('section', 'ap-head');
    var col = el('div', 'ap-col');
    var st = el('div', 'ag-stack ap-stack'), pos = ['front', 'mid', 'back'], covers = [];
    var n = a.coverCount || (a.cover || []).length;
    for (var i = 0; i < Math.min(n, 3); i++) { var ci = img((a.cover || [])[i], root, 'ag-i ' + pos[i]); covers.push(ci); st.appendChild(ci); }
    if (n) col.appendChild(st); else head.classList.add('ap-nocover');
    var tx = el('div', 'ap-txt');
    tx.appendChild(el('p', 'ap-k', [a.tag, a.place].filter(Boolean).join(' · ') || 'فنانة من المجتمع'));
    tx.appendChild(el('h1', 'ap-name', a.name));
    if (a.bio) { tx.appendChild(el('h2', 'ap-lbl', 'نبذة تعريفية')); tx.appendChild(el('p', 'ap-bio', a.bio)); }
    var w = waLink(a, 'هلا، شفت أعمالچ بمعرض الفنانات وأريد أتواصل وياچ');
    if (w || a.instagram || a.email) {
      var act = el('div', 'ap-contact');
      act.appendChild(el('h2', 'ap-lbl', 'طريقة التواصل'));
      var btns = el('div', 'ap-act');
      if (w) { var b = el('a', 'btn red', 'واتساب'); b.href = w; b.target = '_blank'; b.rel = 'noopener'; btns.appendChild(b); }
      if (a.instagram) {
        var ig = el('a', 'btn line');
        var h = String(a.instagram).replace(/^@/, ''); ig.href = 'https://instagram.com/' + encodeURIComponent(h); ig.target = '_blank'; ig.rel = 'noopener'; ig.appendChild(el('span', 'ltr', '@' + h));
        btns.appendChild(ig);
      }
      if (a.email) { var m = el('a', 'btn line'); m.href = 'mailto:' + a.email; m.appendChild(el('span', 'ltr', a.email)); btns.appendChild(m); }
      act.appendChild(btns); tx.appendChild(act);
    }
    tx.appendChild(shareBlock(a));
    head.appendChild(col); head.appendChild(tx); box.appendChild(head);

    var ws = el('section', 'ap-works');
    var sh = el('div', 'sh'); sh.appendChild(el('div', 'k', 'أعمالها')); sh.appendChild(el('h2', '', 'أعمال ' + a.name + ' وشرحها')); ws.appendChild(sh);
    var g = el('div', 'ap-grid'), phs = [];
    (a.works || []).forEach(function (k) {
      var f = el('figure', 'ap-work'), ph = el('div', 'ap-ph'); if (k.img) ph.appendChild(img(k.img, root, '')); f.appendChild(ph); phs.push(ph);
      var cap = el('figcaption'); cap.appendChild(el('b', '', k.title));
      if (k.desc) { var d = el('span', 'ap-desc'); d.appendChild(el('b', 'ap-desc-k', 'شرح العمل: ')); d.appendChild(document.createTextNode(k.desc)); cap.appendChild(d); }
      f.appendChild(cap); g.appendChild(f);
    });
    ws.appendChild(g); box.appendChild(ws);
    return { covers: covers, phs: phs };
  }

  function page(root) {
    var slug = new URLSearchParams(location.search).get('a');
    var a = (window.BD_ARTISTS || []).filter(function (x) { return x.slug === slug; })[0];
    var box = document.getElementById('ap');
    if (!a) { box.appendChild(el('p', 'ag-empty', 'ما لقينا هالفنانة. ارجعي لقائمة الفنانات واختاري من هناك.')); return; }
    render(a, root);
  }

  /* ملف فنانة من الحسابات (?c=الاسم): الملف المعتمد + أعمالها من الـ backend (artist_public) */
  function community(root, name) {
    var box = document.getElementById('ap');
    var api = window.BNDN_ACCOUNTS_API;
    var msg = el('p', 'ag-empty', 'لحظة، نجيب الملف…'); box.appendChild(msg);
    if (!api) { msg.textContent = 'الملف مو متاح هسه.'; return; }
    function call(action, body) { body = body || {}; body.action = action; return fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
    call('artist_public', { name: name }).then(function (r) {
      var ws = [];
      if (r && r.ok) ws = r.works || [];
      else if (r && r.why === 'unknown') {   /* backend قبل v5: نرجع لقائمة الأعمال القديمة */
        return call('gallery').then(function (g) { ws = (g.ok ? g.items : []).filter(function (x) { return String(x.artist || '').trim() === name; }); r = { ok: true, profile: null, works: ws.map(function (x) { return { id: x.id, title: x.title, note: x.note }; }) }; return r; });
      }
      return r;
    }).then(function (r) {
      msg.remove();
      if (!r || !r.ok) { box.appendChild(el('p', 'ag-empty', 'ما لقينا هالفنانة. ارجعي لقائمة الفنانات واختاري من هناك.')); return; }
      var p = r.profile || {};
      var a = { name: (p.name || name), tag: p.kind, bio: p.bio, email: p.email, whatsapp: p.whatsapp, instagram: p.instagram,
        coverCount: Math.min((r.works || []).length, 3), works: (r.works || []).map(function (k) { return { title: k.title, desc: k.note }; }) };
      var h = render(a, root);
      (r.works || []).forEach(function (k, i) {
        call('art_img', { id: k.id }).then(function (x) {
          if (!x || !x.ok) return;
          var im = el('img'); im.alt = k.title; im.src = x.data; h.phs[i].appendChild(im);
          if (h.covers[i]) h.covers[i].src = x.data;
        });
      });
    }).catch(function () { msg.textContent = 'ما كدرنا نجيب الملف. جربي مرة ثانية.'; });
  }
  function route(root) {
    var q = new URLSearchParams(location.search), c = q.get('c');
    if (!q.get('a') && c) return community(root, c.trim());
    page(root);
  }
  window.BDArtists = { card: card, list: list, listReal: listReal, emptyState: emptyState, page: page, route: route };
})();
