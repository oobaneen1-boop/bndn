(function(){
'use strict';
var $ = BA.$, form = $('form'), t = '';
try { t = new URLSearchParams(location.search).get('t') || ''; history.replaceState(null, '', location.pathname); } catch (e) {}
BA.pwToggle(form);
if (BA.notReady(form)) return;
if (!/^[a-f0-9]{64}$/.test(t)) { BA.say($('err'), BA.msg('bad_link')); $('go').disabled = true; $('err').insertAdjacentHTML('beforeend', ' <a href="../forgot/">اطلبي رابط جديد</a>'); return; }
form.addEventListener('submit', async function(ev){
  ev.preventDefault();
  var err = $('err'), go = $('go'), pw = $('pw').value, pw2 = $('pw2').value;
  BA.say(err, '');
  if (pw.length < 8) return BA.say(err, BA.msg('weak_password'));
  if (pw !== pw2) return BA.say(err, BA.msg('mismatch'));
  BA.busy(go, true, 'نحفظ…');
  var r = await BA.call('reset', {t: t, password: pw});
  BA.busy(go, false);
  if (!r.ok) { BA.say(err, BA.msg(r.why)); if (r.why === 'bad_link') err.insertAdjacentHTML('beforeend', ' <a href="../forgot/">اطلبي رابط جديد</a>'); return; }
  BA.clear(); $('ask').hidden = true; $('done').hidden = false;
});
})();
