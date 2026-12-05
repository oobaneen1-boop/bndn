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
  $('hAv').textContent = initial(u.name);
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
  item('ت', 'ترنيمة', 'تفاصيل البرنامج تظهر هنا إذا اشتركتِ', ['قريباً', 'wait'], '../site/#programs');
  item('—', 'برامج بعد', 'أي برنامج جديد تشتركين بيه يطلعلچ هنا', null, null, 'soon');
}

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
boot();
})();
