/* Bandan accounts · shared browser client. No secrets here. */
(function(){
'use strict';
var API = window.BNDN_ACCOUNTS_API || '';
var SK = 'bndn-acct', CK = 'bndn-claim', FK = 'bndn-flash';
var A = window.BA = {};
A.ready = !!API;
A.ROOT = (document.currentScript && document.currentScript.dataset.root) || '../';

A.session = function(){
  try { var s = JSON.parse(localStorage.getItem(SK) || 'null'); if (s && /^[a-f0-9]{64}$/.test(s.t) && s.exp > Date.now()) return s; } catch (e) {}
  return null;
};
A.save = function(r){ try { localStorage.setItem(SK, JSON.stringify({t: r.token, exp: r.expires})); } catch (e) {} };
A.clear = function(){ try { localStorage.removeItem(SK); } catch (e) {} };

A.call = async function(action, body){
  if (!API) return {ok: false, why: 'not_ready'};
  var s = A.session(), payload = Object.assign({action: action}, body || {});
  if (s && !payload.token) payload.token = s.t;
  var ac = new AbortController(), tm = setTimeout(function(){ ac.abort(); }, 30000);
  try {
    // text/plain body: no CORS preflight (Apps Script cannot answer OPTIONS)
    var r = await fetch(API, {method: 'POST', body: JSON.stringify(payload), signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer'});
    var j = await r.json();
    if (j && j.why === 'auth') A.clear();
    return j || {ok: false, why: 'error'};
  } catch (e) { return {ok: false, why: 'net'}; }
  finally { clearTimeout(tm); }
};

A.MSG = {
  bad_email: 'الإيميل مو صحيح، تأكدي منه.',
  bad_name: 'اكتبي اسمچ.',
  weak_password: 'كلمة السر لازم تكون ٨ حروف أو أكثر.',
  mismatch: 'كلمتين السر مو نفس الشي.',
  exists: 'هذا الإيميل عنده حساب. ادخلي بدل ما تسجلين.',
  bad_login: 'الإيميل أو كلمة السر مو صحيحة.',
  slow_down: 'محاولات هواية. استريحي شوية وجربي بعد ربع ساعة.',
  net: 'ماكو اتصال هسه. تأكدي من الإنترنت وجربي مرة ثانية.',
  error: 'صار خلل بسيط. جربي بعد شوية.',
  not_ready: 'الحسابات بعدها ما انفتحت. قريباً 🤍',
  bad_link: 'الرابط انتهى أو انستخدم. اطلبي رابط جديد.',
  bad_code: 'الرمز مو صحيح. تأكدي منه.',
  taken: 'هذا الرمز مربوط بحساب ثاني. راسلينا إذا هو إلچ.',
  revoked: 'هذا الرمز موقوف. راسلينا حتى نساعدچ.',
  auth: 'انتهت جلستچ. ادخلي مرة ثانية.',
  no_access: 'بعدچ ما عندچ رمز للكتيّب الكامل.',
  not_found: 'هذا الشي ما موجود.'
};
A.msg = function(why){ return A.MSG[why] || A.MSG.error; };

/* gift code from a private link (?g=&c=): kept in this tab only, removed from the address bar */
A.takeClaim = function(){
  try {
    var q = new URLSearchParams(location.search), c = (q.get('c') || '').trim().toLowerCase(), g = (q.get('g') || '').trim().toLowerCase();
    if (/^[a-z]{2,12}-[2-9]{4}$/.test(c)) sessionStorage.setItem(CK, JSON.stringify({c: c, g: /^[a-z]{2,24}$/.test(g) ? g : ''}));
    if (q.has('c') || q.has('g')) { q.delete('c'); q.delete('g'); var qs = q.toString(); history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); }
  } catch (e) {}
  return A.claim();
};
A.claim = function(){ try { return JSON.parse(sessionStorage.getItem(CK) || 'null'); } catch (e) { return null; } };
A.dropClaim = function(){ try { sessionStorage.removeItem(CK); } catch (e) {} };
A.flash = function(msg){ try { if (msg == null) { var m = sessionStorage.getItem(FK); sessionStorage.removeItem(FK); return m; } sessionStorage.setItem(FK, msg); } catch (e) {} return null; };
A.girl = function(slug){ return (window.GIRLS && slug && window.GIRLS[slug]) || null; };

/* UI helpers */
A.$ = function(id){ return document.getElementById(id); };
A.busy = function(btn, on, label){
  if (!btn) return;
  if (on) { btn.dataset.label = btn.textContent; btn.textContent = label || 'لحظة…'; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
  else { btn.textContent = btn.dataset.label || btn.textContent; btn.disabled = false; btn.removeAttribute('aria-busy'); }
};
A.say = function(el, text, ok){ if (!el) return; el.textContent = text || ''; el.hidden = !text; el.classList.toggle('ok', !!ok); };
A.notReady = function(form){
  if (A.ready) return false;
  var n = document.createElement('p'); n.className = 'soon-note'; n.textContent = A.MSG.not_ready;
  form.insertBefore(n, form.firstChild);
  form.querySelectorAll('input,textarea,button').forEach(function(x){ x.disabled = true; });
  return true;
};
A.pwToggle = function(root){
  (root || document).querySelectorAll('[data-pw]').forEach(function(b){
    var inp = document.getElementById(b.dataset.pw);
    b.addEventListener('click', function(){ var show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.textContent = show ? 'خفّيها' : 'شوفيها'; b.setAttribute('aria-pressed', show); });
  });
};

})();
