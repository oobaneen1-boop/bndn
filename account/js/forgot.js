(function(){
'use strict';
var $ = BA.$, form = $('form');
if (BA.notReady(form)) return;
form.addEventListener('submit', async function(ev){
  ev.preventDefault();
  var err = $('err'), go = $('go'), email = $('email').value.trim();
  BA.say(err, '');
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return BA.say(err, BA.msg('bad_email'));
  BA.busy(go, true, 'نرسل…');
  var r = await BA.call('forgot', {email: email});
  BA.busy(go, false);
  if (!r.ok) return BA.say(err, BA.msg(r.why));
  $('ask').hidden = true; $('done').hidden = false;
});
})();
