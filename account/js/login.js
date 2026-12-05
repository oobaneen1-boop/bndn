(function(){
'use strict';
var $ = BA.$, form = $('form');
var claim = BA.takeClaim(), girl = claim && BA.girl(claim.g);
if (BA.session()) { location.replace('../'); return; }
if (claim) { $('giftChip').hidden = false; $('giftChipText').textContent = girl ? 'ادخلي حتى تنحفظ هديتچ بحسابچ' : 'ادخلي حتى ينربط رمزچ بحسابچ'; }
BA.pwToggle(form);
if (BA.notReady(form)) return;
form.addEventListener('submit', async function(ev){
  ev.preventDefault();
  var err = $('err'), go = $('go'), email = $('email').value.trim(), pw = $('pw').value;
  BA.say(err, '');
  if (!email || !pw) return BA.say(err, BA.msg('bad_login'));
  BA.busy(go, true, 'لحظة…');
  var r = await BA.call('login', {email: email, password: pw, ua: navigator.userAgent, claim: claim || undefined});
  BA.busy(go, false);
  if (!r.ok) return BA.say(err, BA.msg(r.why));
  BA.save(r);
  if (claim) { BA.dropClaim(); BA.flash(r.claim && r.claim.ok ? 'هديتچ انحفظت بحسابچ 🤍' : BA.msg(r.claim && r.claim.why)); }
  location.replace('../');
});
})();
