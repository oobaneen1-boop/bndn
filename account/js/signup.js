(function(){
'use strict';
var $ = BA.$, form = $('form');
var claim = BA.takeClaim(), girl = claim && BA.girl(claim.g);
if (BA.session()) { location.replace('../'); return; }
if (claim) {
  $('giftChip').hidden = false;
  $('giftChipText').textContent = girl ? 'هديتچ من وتيرة أنسيات تنحفظ بحسابچ' : 'رمزچ ينربط بحسابچ لحاله';
  if (girl) { $('title').textContent = 'أهلاً بيچ يا ' + girl.name; $('name').value = girl.name; }
}
BA.pwToggle(form);
if (BA.notReady(form)) return;
form.addEventListener('submit', async function(ev){
  ev.preventDefault();
  var err = $('err'), go = $('go'), name = $('name').value.trim(), email = $('email').value.trim(), pw = $('pw').value, pw2 = $('pw2').value;
  BA.say(err, '');
  if (!name) return BA.say(err, BA.msg('bad_name'));
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return BA.say(err, BA.msg('bad_email'));
  if (pw.length < 8) return BA.say(err, BA.msg('weak_password'));
  if (pw !== pw2) return BA.say(err, BA.msg('mismatch'));
  BA.busy(go, true, 'نجهّز حسابچ…');
  var r = await BA.call('signup', {name: name, email: email, password: pw, ua: navigator.userAgent, claim: claim || undefined});
  BA.busy(go, false);
  if (!r.ok) { BA.say(err, BA.msg(r.why)); if (r.why === 'exists') $('err').insertAdjacentHTML('beforeend', ' <a href="../login/">ادخلي من هنا</a>'); return; }
  BA.save(r);
  if (claim) { BA.dropClaim(); BA.flash(r.claim && r.claim.ok ? 'هديتچ انحفظت بحسابچ 🤍' : BA.msg(r.claim && r.claim.why)); }
  else BA.flash('أهلاً بيچ 🤍 حسابچ جاهز.');
  location.replace('../');
});
})();
