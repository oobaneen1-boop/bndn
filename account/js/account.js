(function(){
'use strict';
var $ = BA.$, me = null;
var claim = BA.takeClaim();
var LOCK = '../r/88onhchb6y/';

function hdr(){
  var h = $('hdEnd'); if (!h) return;
  h.innerHTML = '';
  var b = document.createElement('button'); b.className = 'out'; b.type = 'button'; b.textContent = 'اطلعي';
  b.addEventListener('click', async function(){ b.disabled = true; await BA.call('logout'); BA.clear(); location.replace('login/'); });
  h.appendChild(b);
}
function initial(n){ return (String(n || '').trim()[0] || 'ب'); }
function setAv(el, url, name){
  el.innerHTML = '';
  if (url) { var i = document.createElement('img'); i.src = url; i.alt = ''; el.appendChild(i); }
  else el.textContent = initial(name);
}

async function boot(){
  if (!BA.ready) { $('loading').textContent = BA.MSG.not_ready; return; }
  if (!BA.session()) { location.replace('login/'); return; }
  hdr();
  var f = BA.flash(); if (f) BA.say($('flash'), f, true);
  if (claim) {
    var c = await BA.call('claim', {c: claim.c, g: claim.g});
    BA.dropClaim();
    BA.say($('flash'), c.ok ? 'هديتچ انحفظت بحسابچ 🤍' : BA.msg(c.why), c.ok);
  }
  await load();
}
async function load(){
  var r = await BA.call('me');
  if (!r.ok) { if (r.why === 'auth') { location.replace('login/'); return; } $('loading').textContent = BA.msg(r.why); return; }
  me = r; render();
}
function render(){
  $('loading').hidden = true; $('hello').hidden = false; $('grid').hidden = false;
  var u = me.user, girl = BA.girl(me.gift_slug);
  $('hName').textContent = u.name;
  $('hBelong').hidden = !girl;
  setAv($('hAv'), u.avatar, u.name); setAv($('pAv'), u.avatar, u.name);
  // letter
  if (girl && girl.paras && window.bndnFillLetter) {
    $('letterCard').hidden = false; var body = $('letterBody'); body.innerHTML = '';
    bndnFillLetter(girl, body); $('powerLine').textContent = girl.power || '';
  }
  // booklet
  $('bookYes').hidden = !me.faragh; $('bookNo').hidden = !!me.faragh;
  $('addCode').querySelector('summary').textContent = me.faragh ? 'عندچ رمز ثاني؟' : 'عندچ رمز كتيّب أو هدية؟';
  // programs
  var P = $('progs'); P.innerHTML = '';
  function item(ic, title, sub, chip, href, cls){
    var el = document.createElement(href ? 'a' : 'div'); el.className = 'item' + (cls ? ' ' + cls : ''); if (href) el.href = href;
    el.innerHTML = '<div class="ic"></div><div class="t"><b></b><span></span></div>' + (chip ? '<span class="mini"></span>' : '');
    el.querySelector('.ic').textContent = ic; el.querySelector('b').textContent = title; el.querySelector('.t span').textContent = sub;
    if (chip) { var m = el.querySelector('.mini'); m.textContent = chip[0]; if (chip[1]) m.classList.add(chip[1]); }
    P.appendChild(el);
  }
  if (me.programs.indexOf('wateera') > -1) item('وتيرة', 'وتيرة أنسيات', 'هديتچ ورسالتچ محفوظة هنا', ['مكتملة']);
  if (me.faragh) item('فراغ', 'كورس فنّ الفراغ', 'الكتيّب الكامل', ['مفتوح']);
  item('ع', 'علمودك', 'خدمة فردية، تنصمم إلچ حسب وقتچ وهدفچ', ['تعرّفي', 'wait'], '../vip/');
  if (u.admin) {
    item('✓', 'إدارة أعمال المعرض', 'هاي إلچ إنتِ بس', ['افتحي'], 'review/', 'rvlink');
    BA.call('art_pending').then(function(r){ if (r.ok && r.pending.length) { var m = P.querySelector('.rvlink .mini'); if (m) m.textContent = (r.pending.length + r.live.length) + ' عمل'; } });
  }
  // profile
  $('pfName').value = u.name; $('pfBio').value = u.bio || ''; count();
  // artist
  pressArtist(u.is_artist);
  $('artName').value = $('artName').value || u.name;
  works(); loadProfile(u);
}
function pressArtist(v){
  document.querySelectorAll('[data-artist]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.artist === v); });
  $('artYes').hidden = v !== 'yes';
}
var STATUS = {'بانتظار المراجعة': ['بعده ما انعرض', 'wait'], 'منشور': ['منشور بالمعرض', ''], 'مرفوض': ['انشحب من المعرض', 'no']};
function works(){
  var W = $('works'); W.innerHTML = '';
  if (!me.art.length) { W.innerHTML = '<p class="hint">بعدچ ما رفعتي أعمال.</p>'; return; }
  me.art.forEach(function(a){
    var el = document.createElement('div'); el.className = 'work';
    el.innerHTML = '<div class="thumb"></div><div class="t"><b></b><span class="st"></span></div><button type="button" class="del" aria-label="احذفي العمل">احذفي</button>';
    el.querySelector('b').textContent = a.title;
    var s = STATUS[a.status] || [a.status, '']; var st = el.querySelector('.st'); st.textContent = s[0]; if (s[1]) st.classList.add(s[1]);
    el.querySelector('.del').addEventListener('click', async function(){
      if (!confirm('أكيد تحذفين «' + a.title + '»؟')) return;
      var r = await BA.call('art_delete', {id: a.id}); if (r.ok) { me.art = me.art.filter(function(x){ return x.id !== a.id; }); works(); }
    });
    W.appendChild(el);
    BA.call('art_img', {id: a.id}).then(function(r){ if (r.ok) { var i = document.createElement('img'); i.src = r.data; i.alt = ''; el.querySelector('.thumb').appendChild(i); } });
  });
}
var PSTAT = {'بانتظار المراجعة': ['ملفچ وصل، وينعرض بعد ما بنين توافق عليه.', ''], 'منشور': ['ملفچ منشور بالمعرض.', 'live'], 'مرفوض': ['ملفچ ما انقبل هالمرة. عدّليه وارسليه مرة ثانية.', 'no']};
function apCount(){ $('apBioCount').textContent = $('apBio').value.length + ' / 400'; }
function showPStatus(st, link){
  var el = $('apStatus'); if (!st) { el.hidden = true; return; }
  var t = PSTAT[st] || [st, '']; el.className = 'ap-status ' + t[1]; el.textContent = t[0]; el.hidden = false;
  if (st === 'منشور' && link) { var a = document.createElement('a'); a.href = link; a.textContent = ' شوفي صفحتچ'; el.appendChild(a); }
}
async function loadProfile(u){
  $('apName').value = $('apName').value || u.name;
  var r = await BA.call('artist_get'); if (!r.ok || !r.profile) { apCount(); return; }
  var p = r.profile;
  $('apName').value = p.name; $('apKind').value = p.kind; $('apBio').value = p.bio; $('apIg').value = p.instagram; $('apWa').value = p.whatsapp; $('apEmail').value = p.email || '';
  $('artName').value = p.name; apCount();
  showPStatus(p.status, '../artists/artist/?c=' + encodeURIComponent(p.name));
}
function count(){ $('bioCount').textContent = $('pfBio').value.length + ' / 280'; }

/* events */
$('letterMore').addEventListener('click', function(){
  var open = $('letterWrap').classList.toggle('open');
  this.setAttribute('aria-expanded', open); this.textContent = open ? 'صغّري الرسالة' : 'اقرئي الرسالة كاملة';
});
$('openBook').addEventListener('click', async function(){
  var b = this; BA.say($('bookErr'), ''); BA.busy(b, true, 'نفتح كتيّبچ…');
  var r = await BA.call('faragh');
  if (!r.ok) { BA.busy(b, false); return BA.say($('bookErr'), BA.msg(r.why)); }
  // Hand the code to the existing lock page (same site): it verifies it itself, with its own 2-device rule.
  try { localStorage.setItem('bndn-code', r.code); } catch (e) {}
  location.href = LOCK;
});
$('codeForm').addEventListener('submit', async function(ev){
  ev.preventDefault();
  var b = $('codeGo'), v = $('codeIn').value.trim(); BA.say($('codeErr'), '');
  if (!v) return BA.say($('codeErr'), BA.msg('bad_code'));
  BA.busy(b, true, 'نتأكد…');
  var r = await BA.call('claim', {c: v}); BA.busy(b, false);
  if (!r.ok) return BA.say($('codeErr'), BA.msg(r.why));
  $('codeIn').value = ''; $('addCode').open = false; BA.say($('flash'), 'انربط الرمز بحسابچ 🤍', true); await load();
});
$('pfBio').addEventListener('input', count);
$('pfForm').addEventListener('submit', async function(ev){
  ev.preventDefault();
  var b = $('pfGo'); BA.say($('pfErr'), ''); BA.busy(b, true, 'نحفظ…');
  var r = await BA.call('profile', {name: $('pfName').value, bio: $('pfBio').value}); BA.busy(b, false);
  if (!r.ok) return BA.say($('pfErr'), BA.msg(r.why));
  BA.say($('pfErr'), 'انحفظ 🤍', true); me.user.name = $('pfName').value.trim(); me.user.bio = $('pfBio').value.trim(); $('hName').textContent = me.user.name;
});
$('avIn').addEventListener('change', async function(){
  var f = this.files && this.files[0]; if (!f) return; BA.say($('avErr'), '');
  try {
    var data = await BA.resize(f, 512, true);
    setAv($('pAv'), data, me.user.name); setAv($('hAv'), data, me.user.name);
    BA.say($('avErr'), 'نرفع الصورة…', true);
    var r = await BA.call('avatar', {image: data});
    BA.say($('avErr'), r.ok ? 'انحفظت صورتچ 🤍' : BA.msg(r.why), r.ok);
  } catch (e) { BA.say($('avErr'), BA.msg('bad_image')); }
  this.value = '';
});
document.querySelectorAll('[data-artist]').forEach(function(b){
  b.addEventListener('click', async function(){
    var v = b.dataset.artist; pressArtist(v);
    var r = await BA.call('profile', {is_artist: v}); if (r.ok) me.user.is_artist = v;
  });
});
$('apBio').addEventListener('input', apCount);
$('apForm').addEventListener('submit', async function(ev){
  ev.preventDefault();
  var b = $('apGo'); BA.say($('apErr'), '');
  BA.busy(b, true, 'نحفظ…');
  var r = await BA.call('artist_save', {name: $('apName').value, kind: $('apKind').value, bio: $('apBio').value, instagram: $('apIg').value, whatsapp: $('apWa').value, email: $('apEmail').value});
  BA.busy(b, false);
  if (!r.ok) return BA.say($('apErr'), BA.msg(r.why));
  $('artName').value = $('apName').value.trim(); showPStatus(r.status);
  BA.say($('apErr'), 'انحفظ ملفچ 🤍', true);
});
var artData = '';
$('artIn').addEventListener('change', async function(){
  var f = this.files && this.files[0]; if (!f) return; BA.say($('artErr'), '');
  try { artData = await BA.resize(f, 1600, false); $('artPrev').src = artData; $('artPrev').hidden = false; $('artDropT').textContent = 'غيّري الصورة'; }
  catch (e) { artData = ''; BA.say($('artErr'), BA.msg('bad_image')); }
});
$('artForm').addEventListener('submit', async function(ev){
  ev.preventDefault();
  var b = $('artGo'); BA.say($('artErr'), '');
  if (!artData) return BA.say($('artErr'), 'اختاري صورة العمل أول.');
  if (!$('artTitle').value.trim()) return BA.say($('artErr'), BA.msg('bad_title'));
  if (!$('artNote').value.trim()) return BA.say($('artErr'), 'اكتبي شرح قصير للعمل.');
  BA.busy(b, true, 'نرسل…');
  var r = await BA.call('art_submit', {image: artData, title: $('artTitle').value, note: $('artNote').value, artist: $('artName').value});
  BA.busy(b, false);
  if (!r.ok) return BA.say($('artErr'), BA.msg(r.why));
  artData = ''; $('artPrev').hidden = true; $('artDropT').textContent = 'اختاري صورة العمل'; $('artTitle').value = ''; $('artNote').value = '';
  BA.say($('artErr'), r.status === 'منشور' ? 'وصل عملچ 🤍 وصار بالمعرض.' : 'وصل عملچ 🤍', true);
  await load();
});
boot();
})();
