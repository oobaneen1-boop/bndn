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
  bad_image: 'الصورة لازم تكون JPG أو PNG أو WebP، وحجمها مو أكبر من ١٥ ميغا.',
  too_many: 'وصلتي للحد الأقصى من الأعمال. احذفي عمل قديم حتى ترفعين غيره.',
  bad_title: 'اكتبي اسم للعمل.',
  not_artist: 'اختاري «إي» بسؤال الفنانة أول.',
  forbidden: 'هاي الصفحة لبنين بس.',
  bad_decision: 'صار خلل بسيط. جربي مرة ثانية.',
  not_found: 'ما لگيت العمل. يمكن انحذف.',
  no_access: 'بعدچ ما عندچ رمز للكتيّب الكامل.',
  not_found: 'هذا الشي ما موجود.',
  bad_kind: 'اكتبي نوع فنچ (مثلاً: ألوان مائية).',
  bad_bio: 'النبذة قصيرة هواية. اكتبي كم سطر عن نفسچ وشغلچ.',
  bad_instagram: 'اكتبي اسم حسابچ بإنستغرام بدون @.',
  bad_whatsapp: 'رقم الواتساب مو صحيح. مثلاً 07XX XXX XXXX.',
  name_taken: 'هذا الاسم مستخدم عند فنانة ثانية. غيّريه شوية.',
  unknown: 'هاي الميزة بعدها ما انفتحت. قريباً 🤍'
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

/* Images: re-drawn in the browser (strips GPS/EXIF), resized and compressed before upload. */
A.resize = function(file, max, square){
  return new Promise(function(res, rej){
    if (!file || !(/^image\/(jpeg|png|webp)$/i.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name || ''))) return rej('bad_image');
    if (file.size > 15e6) return rej('bad_image');
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function(){
      var w = img.naturalWidth, h = img.naturalHeight, sx = 0, sy = 0, sw = w, sh = h;
      if (square) { var m = Math.min(w, h); sx = (w - m) / 2; sy = (h - m) / 2; sw = sh = m; }
      var s = Math.min(1, max / Math.max(sw, sh)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(sw * s)); c.height = Math.max(1, Math.round(sh * s));
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      var limit = square ? 380000 : 1700000, out = '';
      [0.86, 0.76, 0.64, 0.52].some(function(q){
        out = c.toDataURL('image/webp', q);
        if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', q);
        return out.length <= limit;
      });
      if (out.length > limit) return rej('bad_image');
      res(out);
    };
    img.onerror = function(){ URL.revokeObjectURL(url); rej('bad_image'); };
    img.src = url;
  });
};
})();
