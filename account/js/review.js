(function(){
'use strict';
var $ = BA.$;
function card(a, live){
  var el = document.createElement('article'); el.className = 'rv';
  el.innerHTML = '<div class="rv-ph"></div><div class="rv-b"><b></b><span class="by"></span><p class="nt"></p><small class="meta"></small>' +
    (live ? '<div class="rv-act"><button type="button" class="btn line small no">اسحبيه من المعرض</button></div>' :
    '<label class="field rn" hidden><span>سبب بسيط للبنت (اختياري)</span><input maxlength="200" placeholder="مثلاً: الصورة بيها وجه"></label>' +
    '<div class="rv-act"><button type="button" class="btn small ok">انشريه بالمعرض</button><button type="button" class="btn line small no">مو هالمرة</button></div>') +
    '<p class="err" role="alert" hidden></p></div>';
  el.querySelector('b').textContent = a.title;
  el.querySelector('.by').textContent = 'من ' + a.artist;
  var nt = el.querySelector('.nt'); if (a.note) nt.textContent = a.note; else nt.remove();
  el.querySelector('.meta').textContent = a.at + (a.by ? ' · ' + a.by : '');
  BA.call('art_img', {id: a.id}).then(function(r){ if (r.ok) { var i = new Image(); i.alt = a.title; i.src = r.data; el.querySelector('.rv-ph').appendChild(i); } });
  var err = el.querySelector('.err');
  async function decide(decision, btn){
    BA.busy(btn, true, 'لحظة…');
    var r = await BA.call('art_review', {id: a.id, decision: decision, note: (el.querySelector('.rn input') || {}).value || ''});
    BA.busy(btn, false);
    if (!r.ok) return BA.say(err, BA.msg(r.why));
    el.classList.add('done'); el.innerHTML = '<p class="rv-done"></p>';
    el.firstChild.textContent = decision === 'live' ? 'اننشر بالمعرض 🤍 وانبعثت إلها رسالة.' : (live ? 'انسحب من المعرض.' : 'انرفض، وانبعثت إلها رسالة.');
    setTimeout(function(){ el.remove(); sync(); }, 1800);
  }
  var ok = el.querySelector('.ok'), no = el.querySelector('.no');
  if (ok) ok.addEventListener('click', function(){ decide('live', ok); });
  no.addEventListener('click', function(){
    var rn = el.querySelector('.rn');
    if (rn && rn.hidden) { rn.hidden = false; rn.querySelector('input').focus(); no.textContent = 'أكيد، ارفضيه'; return; }
    decide('rejected', no);
  });
  return el;
}
function sync(){
  $('pending').hidden = false;
  if (!$('pending').children.length) { var e = document.createElement('p'); e.className = 'gal-state'; e.textContent = 'ماكو أعمال تنتظر هسه 🤍'; $('pending').appendChild(e); }
  else { var s = $('pending').querySelector('.gal-state'); if (s && $('pending').children.length > 1) s.remove(); }
  $('liveWrap').hidden = !$('live').children.length;
}
async function boot(){
  if (!BA.session()) { location.replace('../login/'); return; }
  var r = await BA.call('art_pending');
  $('loading').hidden = true;
  if (!r.ok) {
    if (r.why === 'auth') { location.replace('../login/'); return; }
    return BA.say($('err'), BA.msg(r.why));
  }
  $('head').hidden = false;
  r.pending.forEach(function(a){ $('pending').appendChild(card(a, false)); });
  r.live.forEach(function(a){ $('live').appendChild(card(a, true)); });
  sync();
}
boot();
})();
