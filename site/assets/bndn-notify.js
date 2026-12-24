/* Bandan · «بلّغيني من ينفتح» + النشرة. Real forms: POST text/plain JSON to the forms Apps Script
   (forms "notify-me" and "newsletter", added in Code-v6). No fake success: ok only when the server says ok. */
(function(){
var EP="https://script.google.com/macros/s/AKfycbwJOIBYomwOxDCAR0Qe4PQ_k4cjO03-15JPN9Pv-Do7ZBOgCGH_q-1ScaQD6wvsQXQJcQ/exec";
if(window.BNDN_FORMS_ENDPOINT)EP=window.BNDN_FORMS_ENDPOINT;
var TOPICS={wateera:"وتيرة أنسيات · الدفعة الجاية",tarneema:"ترنيمة المدار",vip:"علمودك",workshop:"الورشة الجاية",gallery:"معرض الأعمال اليدوية"};
function latin(s){return String(s||"").replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-1776})}
function post(form,answers,hp){
  return fetch(EP,{method:"POST",redirect:"follow",headers:{"Content-Type":"text/plain;charset=utf-8"},
    body:JSON.stringify({form:form,version:"2026-12-09",consent:true,hp:hp||"",submittedAt:new Date().toISOString(),answers:answers})})
  .then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw new Error(j&&j.why||"fail");return j});
}
var css=".bnn-ov{position:fixed;inset:0;background:rgba(40,6,8,.5);z-index:2000;display:none;align-items:flex-end;justify-content:center;direction:rtl}"+
".bnn-ov.on{display:flex}"+
".bnn-sheet{width:100%;max-width:480px;box-sizing:border-box;max-height:92vh;overflow:auto;font-family:'IBM Plex Sans Arabic',sans-serif;color:#591114;background:#f8ede5;border-radius:26px 26px 0 0;padding:14px 22px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(20,0,5,.35);line-height:1.8}"+
"@media(min-width:700px){.bnn-ov{align-items:center}.bnn-sheet{border-radius:26px;padding-bottom:24px}}"+
".bnn-grab{width:44px;height:5px;border-radius:9px;background:#dfc1ba;margin:0 auto 12px}"+
".bnn-sheet h3{margin:0 0 2px;font-size:21px;font-weight:600}"+
".bnn-sub{margin:0 0 12px;font-size:14.5px;opacity:.85}"+
".bnn-sheet label{display:block;font-size:13.5px;margin:10px 0 4px;font-weight:500}"+
".bnn-sheet input[type=text],.bnn-sheet input[type=tel],.bnn-sheet input[type=email]{font:inherit;font-size:16px;width:100%;box-sizing:border-box;min-height:48px;border-radius:14px;border:1px solid #dfc1ba;background:#fff8f3;color:#591114;padding:0 14px}"+
".bnn-sheet input:focus{outline:2px solid #591114;outline-offset:1px}"+
".bnn-or{text-align:center;font-size:12.5px;opacity:.7;margin:6px 0 0}"+
".bnn-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}"+
".bnn-msg{min-height:22px;margin:8px 0 0;font-size:13.5px}.bnn-msg.bad{color:#9a1c1c}"+
".bnn-go{font:inherit;width:100%;min-height:50px;margin-top:6px;border:0;border-radius:999px;background:#591114;color:#f8ede5;font-size:16px;font-weight:500;cursor:pointer}"+
".bnn-go[disabled]{opacity:.6}"+
".bnn-x{font:inherit;width:100%;min-height:44px;margin-top:6px;border:0;background:transparent;color:#591114;font-size:14px;cursor:pointer;opacity:.8}"+
".bnn-note{font-size:12px;opacity:.75;margin:10px 0 0}"+
".bnn-done{text-align:center;padding:18px 4px 6px}.bnn-done b{display:block;font-size:20px;margin-bottom:4px}"+
".bnn-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 22px;border-radius:999px;font:inherit;font-size:15px;font-weight:500;cursor:pointer;border:1px solid #591114;background:transparent;color:#591114}"+
".bnn-btn.on-dark{border-color:rgba(248,237,229,.7);color:#f8ede5}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

var ov,cur="other",busy=false,last=null;
function build(){
  ov=document.createElement("div");ov.className="bnn-ov";
  ov.innerHTML='<div class="bnn-sheet" role="dialog" aria-modal="true" aria-labelledby="bnn-h"><div class="bnn-grab"></div>'+
  '<form id="bnn-f" novalidate autocomplete="on"><h3 id="bnn-h">بلّغيني من ينفتح</h3><p class="bnn-sub" id="bnn-sub"></p>'+
  '<label for="bnn-n">اسمچ</label><input type="text" id="bnn-n" name="name" autocomplete="given-name" maxlength="80" placeholder="مثلاً: سارة">'+
  '<label for="bnn-w">رقم الواتساب</label><input type="tel" id="bnn-w" name="whatsapp" inputmode="tel" autocomplete="tel" dir="ltr" maxlength="40" placeholder="+964 770 000 0000">'+
  '<div class="bnn-or">أو</div>'+
  '<label for="bnn-e">الإيميل</label><input type="email" id="bnn-e" name="email" inputmode="email" autocomplete="email" dir="ltr" maxlength="120" placeholder="name@email.com">'+
  '<input type="text" class="bnn-hp" id="bnn-hp" tabindex="-1" autocomplete="off" aria-hidden="true">'+
  '<p class="bnn-msg" id="bnn-m" role="status" aria-live="polite"></p>'+
  '<button type="submit" class="bnn-go" id="bnn-go">بلّغيني</button><button type="button" class="bnn-x" data-close>مو هسه</button>'+
  '<p class="bnn-note">يكفي واحد منهم. نستخدمه بس حتى نبلّغچ، وما نشاركه ويا أحد.</p></form>'+
  '<div class="bnn-done" id="bnn-d" hidden><b>وصلنا، شكراً إلچ</b><span id="bnn-ds"></span><button type="button" class="bnn-go" data-close style="margin-top:16px">تمام</button></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener("click",function(e){if(e.target===ov||e.target.hasAttribute("data-close"))close()});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&ov.classList.contains("on"))close()});
  ov.querySelector("#bnn-f").addEventListener("submit",submit);
}
function open(topic,btn){
  if(!ov)build();cur=TOPICS[topic]?topic:"other";last=btn||null;
  ov.querySelector("#bnn-f").hidden=false;ov.querySelector("#bnn-d").hidden=true;
  ov.querySelector("#bnn-h").textContent=cur==="wateera"?"بلّغيني للدفعة الجاية":"بلّغيني من ينفتح";
  ov.querySelector("#bnn-sub").textContent=cur==="wateera"?"نبلّغچ أول ما تنفتح الدفعة الجاية: "+TOPICS.wateera+".":(TOPICS[cur]?"نبلّغچ أول ما ينفتح: "+TOPICS[cur]+".":"نبلّغچ أول ما ينفتح.");
  say("");ov.classList.add("on");document.documentElement.style.overflow="hidden";
  setTimeout(function(){ov.querySelector("#bnn-n").focus()},50);
}
function close(){ov.classList.remove("on");document.documentElement.style.overflow="";if(last)try{last.focus()}catch(e){}}
function say(t,bad){var m=ov.querySelector("#bnn-m");m.textContent=t;m.className="bnn-msg"+(bad?" bad":"")}
function submit(e){
  e.preventDefault();if(busy)return;
  var n=ov.querySelector("#bnn-n").value.trim(),w=latin(ov.querySelector("#bnn-w").value).trim(),m=ov.querySelector("#bnn-e").value.trim(),d=w.replace(/\D/g,"");
  if(!n){say("اكتبي اسمچ.",true);ov.querySelector("#bnn-n").focus();return}
  if(!w&&!m){say("اكتبي رقم الواتساب أو الإيميل.",true);ov.querySelector("#bnn-w").focus();return}
  if(w&&(d.length<8||d.length>15||!/^\+?[0-9][0-9\s().-]*$/.test(w))){say("رقم الواتساب مو واضح، تأكدي منه.",true);ov.querySelector("#bnn-w").focus();return}
  if(m&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)){say("الإيميل مو واضح، تأكدي منه.",true);ov.querySelector("#bnn-e").focus();return}
  busy=true;var b=ov.querySelector("#bnn-go");b.disabled=true;b.textContent="لحظة…";say("");
  post("notify-me",{name:n,whatsapp:w,email:m,topic:cur,source:location.pathname.replace(/index\.html$/,"")},ov.querySelector("#bnn-hp").value)
  .then(function(){
    ov.querySelector("#bnn-f").hidden=true;ov.querySelector("#bnn-d").hidden=false;
    ov.querySelector("#bnn-ds").textContent="راح نبلّغچ أول ما ينفتح.";ov.querySelector("#bnn-f").reset();
    ov.querySelector("#bnn-d .bnn-go").focus();
  }).catch(function(){say("صار خلل بالإرسال، جرّبي بعد شوية.",true)})
  .then(function(){busy=false;b.disabled=false;b.textContent="بلّغيني"});
}
document.addEventListener("click",function(e){var b=e.target.closest("[data-notify]");if(!b)return;e.preventDefault();open(b.getAttribute("data-notify"),b)});

/* النشرة: any <form data-newsletter> with input[type=email], optional input[name=name], .nl-msg */
function wireNews(f){
  var em=f.querySelector("input[type=email]"),nm=f.querySelector("input[name=name]"),hp=f.querySelector(".bnn-hp"),msg=f.querySelector(".nl-msg")||(f.parentNode&&f.parentNode.querySelector(".nl-msg")),btn=f.querySelector("button[type=submit]"),b0=btn.textContent,bz=false;
  function say2(t,bad){if(msg){msg.textContent=t;msg.className="nl-msg"+(bad?" bad":"")}}
  f.setAttribute("novalidate","");
  f.addEventListener("submit",function(e){
    e.preventDefault();if(bz)return;
    var v=em.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)||v.length>120){say2("الإيميل مو واضح، تأكدي منه.",true);em.focus();return}
    bz=true;btn.disabled=true;btn.textContent="لحظة…";say2("");
    post("newsletter",{email:v,name:nm?nm.value.trim():"",source:f.getAttribute("data-newsletter")||"site"},hp?hp.value:"")
    .then(function(){f.classList.add("is-done");say2("تمام، سجّلنا إيميلچ. أول نشرة توصلچ يوم الأحد.");em.value="";btn.textContent="اشتركتي ✓";btn.disabled=true})
    .catch(function(){bz=false;btn.disabled=false;btn.textContent=b0;say2("صار خلل بالإرسال، جرّبي بعد شوية.",true)});
  });
}
[].forEach.call(document.querySelectorAll("form[data-newsletter]"),wireNews);
window.BndnNotify={open:open};
})();
