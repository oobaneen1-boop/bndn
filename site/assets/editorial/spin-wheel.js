(function(){
  var stage=document.getElementById('swStage'); if(!stage) return;
  var wheel=document.getElementById('swWheel');
  var btn=document.getElementById('swSpin'), hub=document.getElementById('swHub');
  var result=document.getElementById('swResult');
  var KEY='bndn-ny2027-spin';
  var WA='https://wa.me/9647892957772';
  var API='https://script.google.com/macros/s/AKfycbwOv2L53GbzO6rN0OzW2RnunS5tbhKHEvK3hgtypgiUeIktBhM56ZB_UTN3WoS436sC/exec';
  var BOOK='../birthday/daleel-sanatich-aljadeeda.pdf';
  var PRIZES=[
    {label:'جلسة مجانية<br>٣٠ دقيقة', title:'جلسة مجانية ٣٠ دقيقة', desc:'جلسة فردية مجانية ويا بنين لمدة نص ساعة. راسليها على الواتساب حتى تحجزين موعدچ.', kind:'session'},
    {label:'جلسة مجانية<br>٤٥ دقيقة', title:'جلسة مجانية ٤٥ دقيقة', desc:'جلسة فردية مجانية ويا بنين لمدة ٤٥ دقيقة. راسليها على الواتساب حتى تحجزين موعدچ.', kind:'session'},
    {label:'تخفيض على<br>علمودك', title:'تخفيض على علمودك', desc:'تخفيض خاص إذا حابّة تشتركين بخدمة علمودك.', kind:'prize'},
    {label:'كتيّب بندن<br>المجاني', title:'كتيّب بندن المجاني', desc:'كتيّبچ المجاني جاهز هسه، حمّليه مباشرة من هنا.', kind:'booklet'},
    {label:'دعوة مجانية<br>لصديقتچ ويّاچ', title:'دعوة مجانية لصديقتچ ويّاچ', desc:'تجيبين أعز صديقة إلچ مجاناً بالورشة الجاية ويا بندن.', kind:'prize'},
    {label:'بذرة أمنية<br>٢٠٢٧', title:'بذرة أمنية · حديقة ٢٠٢٧', desc:'اكتبي أمنية واحدة لسنة ٢٠٢٧ بدون اسمچ وازرعيها بحديقة أمنيات بنات بندن.', kind:'wish'},
    {label:'تخفيض على<br>ترنيمة', title:'تخفيض على ترنيمة', desc:'تخفيض خاص على تجربة ترنيمة.', kind:'prize'},
    {label:'گيم أوفر', title:'گيم أوفر', desc:'حظ أوفر المرة الجاية! تگدرين تفرّين القرص مرة ثانية.', kind:'again'},
    {label:'ظرف سؤال<br>سرّي لبنين', title:'ظرف سؤال سرّي لبنين', desc:'اكتبي سؤال واحد ببالچ بدون اسمچ، ينغلق بالظرف ويوصل لبنين وتجاوبه بالستوري أو بالورشة الجاية.', kind:'envelope'}
  ];
  var N=PRIZES.length, STEP=360/N, rot=0, spinning=false, spins=0, locked=false;
  var GARDEN_KEY='bndn-ny2027-wishes';
  var CODE_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var CLAIM_OK='تم تثبيت هديتچ ✓ احتفظي بالكود ونتواصل وياچ على إيميلچ';
  var WISH_MAX=160, ENV_MAX=260;
  var ar=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function rnd(n){
    var a=new Uint32Array(1);
    if(window.crypto&&crypto.getRandomValues){crypto.getRandomValues(a);return a[0]%n;}
    return Math.floor(Math.random()*n);
  }
  function makeCode(){
    var s='';
    for(var i=0;i<4;i++) s+=CODE_ABC.charAt(rnd(CODE_ABC.length));
    return 'BNDN-27-'+s;
  }
  function validCode(c){ return typeof c==='string' && /^BNDN-27-[A-Z0-9]{4}$/.test(c); }
  function needsCode(i){ return PRIZES[i] && PRIZES[i].kind==='prize'; }
  function clipWish(s){ return String(s==null?'':s).replace(/\r/g,'').replace(/\s+/g,' ').trim().slice(0,WISH_MAX); }
  function clipEnv(s){ return String(s==null?'':s).replace(/\r/g,'').trim().slice(0,ENV_MAX); }
  function wishReady(rec){ return !!(rec && rec.wishPlanted && clipWish(rec.wishText)); }
  function envReady(rec){ return !!(rec && rec.envelopeSent && clipEnv(rec.envelopeText)); }
  function realWishes(list){
    if(!Array.isArray(list)) return [];
    var out=[], seen={};
    list.forEach(function(item){
      var tx=clipWish(typeof item==='string'?item:(item&&(item.wish||item.note||item.text)));
      if(!tx || seen[tx]) return;
      seen[tx]=1; out.push(tx);
    });
    return out;
  }
  function loadGarden(){
    try{ return realWishes(JSON.parse(localStorage.getItem(GARDEN_KEY)||'[]')); }
    catch(_){ return []; }
  }
  function saveGarden(list){
    try{ localStorage.setItem(GARDEN_KEY, JSON.stringify(realWishes(list).slice(0,40))); }catch(_){}
  }
  function rememberWish(tx){
    tx=clipWish(tx); if(!tx) return;
    var list=loadGarden();
    if(list.indexOf(tx)<0) list.unshift(tx);
    saveGarden(list);
  }
  function mergeGarden(extra){
    var list=realWishes(extra).concat(loadGarden());
    saveGarden(list);
    return loadGarden();
  }
  function loadWin(){
    try{
      var raw=localStorage.getItem(KEY); if(!raw) return null;
      var o=JSON.parse(raw);
      if(!o||typeof o.idx!=='number'||o.idx<0||o.idx>=N||PRIZES[o.idx].kind==='again') return null;
      return o;
    }catch(_){ return null; }
  }
  function saveWin(rec){
    try{ localStorage.setItem(KEY, JSON.stringify(rec)); }catch(_){}
  }
  function ensureWin(i){
    var w=loadWin();
    if(!w || w.idx!==i){
      w={idx:i, at:new Date().toISOString()};
    }
    if(needsCode(i) && !validCode(w.code)) w.code=makeCode();
    saveWin(w);
    return w;
  }
  var slots=[], labels=[];

  PRIZES.forEach(function(p,i){
    var s=document.createElement('div');
    s.className='sw-slot '+(i%2?'b':'a'); s.dataset.i=i;
    s.innerHTML='<span class="sw-win"><span class="sw-lbl">'+p.label+'</span></span><span class="sw-no" aria-hidden="true">'+ar(i+1)+'</span>';
    s.style.setProperty('--a',(i*STEP)+'deg');
    wheel.appendChild(s); slots.push(s); labels.push(s.querySelector('.sw-lbl'));
    var t=document.createElement('span'); t.className='sw-tab'; t.setAttribute('aria-hidden','true');
    t.style.transform='rotate('+(i*STEP+STEP/2)+'deg) translateY(calc(var(--D) * -0.455))';
    wheel.appendChild(t);
  });
  var legend=result.querySelector('.sw-legend');
  if(legend) legend.innerHTML=PRIZES.map(function(p){return '<li>'+esc(p.title)+'</li>';}).join('');

  function paint(){
    wheel.style.setProperty('--rot',rot+'deg');
    labels.forEach(function(l,i){
      // keep every label upright on screen: cancel the slot angle and the wheel rotation
      l.style.setProperty('--b',(-(i*STEP)-rot)+'deg');
    });
  }
  paint();

  function setBusy(b){
    spinning=b;
    btn.disabled=b||locked; hub.disabled=b||locked;
    btn.classList.toggle('busy',b); stage.classList.toggle('spinning',b);
    btn.textContent=b?'دا يدور…':(locked?'طلعت هديتچ ✓':'فرّي القرص');
  }
  function lock(){
    locked=true;
    btn.disabled=true; hub.disabled=true;
    btn.classList.remove('busy'); btn.classList.add('locked');
    btn.textContent='طلعت هديتچ ✓';
    hub.setAttribute('aria-disabled','true');
    stage.classList.add('locked');
  }
  // which slot is under the top pointer, from geometry
  function slotUnderPointer(){
    var wr=wheel.getBoundingClientRect(), cx=wr.left+wr.width/2, cy=wr.top+wr.height/2;
    var best=-1, bestD=1e9;
    slots.forEach(function(s,i){
      var r=s.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
      var ang=Math.atan2(x-cx, cy-y)*180/Math.PI; // 0 = top, clockwise positive
      var d=Math.abs(((ang%360)+540)%360-180);
      if(d<bestD){bestD=d;best=i;}
    });
    return best;
  }
  function bindAgain(){
    var rb=result.querySelector('[data-again]');
    if(rb) rb.addEventListener('click',function(){ spin(); });
  }
  function copyText(text, cb){
    function fallback(){
      var ta=document.createElement('textarea'); ta.value=text; ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
      var ok=false; try{ ok=document.execCommand('copy'); }catch(_){}
      ta.remove(); cb(ok);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){cb(true);},fallback);
    } else fallback();
  }
  function bindCopy(sel, text, idle, done){
    var cp=result.querySelector(sel); if(!cp) return;
    cp.addEventListener('click',function(){
      copyText(text,function(){
        cp.textContent=done; cp.classList.add('copied');
        clearTimeout(cp._t); cp._t=setTimeout(function(){cp.textContent=idle; cp.classList.remove('copied');},1800);
      });
    });
  }
  function postClaim(payload, cb){
    var ac=typeof AbortController==='function'?new AbortController():null;
    var tm=setTimeout(function(){ if(ac) ac.abort(); }, 30000);
    // text/plain body: no CORS preflight (Apps Script cannot answer OPTIONS)
    fetch(API,{method:'POST', body:JSON.stringify(payload), signal:ac?ac.signal:undefined, credentials:'omit', referrerPolicy:'no-referrer'})
      .then(function(r){ return r.json(); })
      .then(function(j){ cb(j||{ok:false, why:'error'}); })
      .catch(function(){ cb({ok:false, why:'net'}); })
      .then(function(){ clearTimeout(tm); }, function(){ clearTimeout(tm); });
  }
  function bloomSvg(){
    return '<svg class="sw-bloom" viewBox="0 0 180 196" aria-hidden="true">'+
      '<ellipse class="sw-bloom-soil" cx="90" cy="178" rx="46" ry="8"/>'+
      '<path class="sw-bloom-stem" d="M90 176 C88 148 92 124 90 98"/>'+
      '<path class="sw-bloom-leaf l" d="M90 142 C70 138 52 124 48 108 C68 112 84 124 90 142Z"/>'+
      '<path class="sw-bloom-leaf r" d="M90 128 C110 122 130 110 136 94 C116 98 98 112 90 128Z"/>'+
      '<g class="sw-bloom-head">'+
        '<ellipse class="sw-bloom-petal p1" cx="90" cy="58" rx="16" ry="28"/>'+
        '<ellipse class="sw-bloom-petal p2" cx="114" cy="72" rx="16" ry="28" transform="rotate(62 114 72)"/>'+
        '<ellipse class="sw-bloom-petal p3" cx="108" cy="98" rx="16" ry="28" transform="rotate(128 108 98)"/>'+
        '<ellipse class="sw-bloom-petal p4" cx="72" cy="98" rx="16" ry="28" transform="rotate(-128 72 98)"/>'+
        '<ellipse class="sw-bloom-petal p5" cx="66" cy="72" rx="16" ry="28" transform="rotate(-62 66 72)"/>'+
        '<circle class="sw-bloom-core" cx="90" cy="82" r="13"/>'+
        '<circle class="sw-bloom-gold" cx="90" cy="82" r="6"/>'+
      '</g>'+
    '</svg>';
  }
  function gardenHtml(wish){
    var mine=clipWish(wish);
    var others=loadGarden().filter(function(t){ return t!==mine; });
    var petals=others.map(function(t,i){
      return '<li class="sw-petal p'+(i%3)+'"><span>'+esc(t)+'</span></li>';
    }).join('');
    return '<div class="sw-garden" data-garden>'+
      '<p class="sw-garden-k">حديقة أمنيات بنات بندن ٢٠٢٧</p>'+
      '<article class="sw-petal mine"><b>أمنيتچ نبتت هنا ✦</b><span>'+esc(mine)+'</span></article>'+
      (petals?'<ul class="sw-garden-list">'+petals+'</ul>':'')+
    '</div>';
  }
  function takeBackendWishes(j, i, rec){
    j=j||{};
    var incoming=j.wishes||j.garden||j.items;
    if(!incoming) return;
    mergeGarden(incoming);
    if(wishReady(rec) && result.querySelector('[data-garden]')) render(i, rec);
  }
  function bindWish(i, rec){
    rec=rec||{};
    var form=result.querySelector('[data-wish]'); if(!form) return;
    var text=form.querySelector('[name="wishText"]');
    var count=form.querySelector('[data-count]');
    var go=form.querySelector('[type="submit"]');
    var msg=form.querySelector('.sw-claim-msg');
    function say(t){ if(msg) msg.textContent=t||''; }
    function tick(){
      if(!count||!text) return;
      count.textContent=ar(text.value.length)+' / '+ar(WISH_MAX);
    }
    if(text){ text.addEventListener('input', tick); tick(); }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var tx=clipWish(text.value);
      text.removeAttribute('aria-invalid');
      if(!tx){ text.setAttribute('aria-invalid','true'); say('اكتبي أمنيتچ لسنة ٢٠٢٧.'); text.focus({preventScroll:true}); return; }
      rec.idx=i; rec.wishText=tx; rec.wishPlanted=true; rec.wishAt=new Date().toISOString();
      saveWin(rec);
      rememberWish(tx);
      go.disabled=true;
      render(i, rec);
      postClaim({
        action:'ny2027_wheel',
        kind:'spin_wish', type:'spin_wish',
        name:'بذرة أمنية', email:'',
        prize:'بذرة أمنية ٢٠٢٧',
        note:tx, source:'ny2027_wheel'
      }, function(j){
        takeBackendWishes(j, i, rec);
      });
    });
  }
  function bindEnvelope(i, rec){
    rec=rec||{};
    var form=result.querySelector('[data-envelope]'); if(!form) return;
    var text=form.querySelector('[name="envelopeText"]');
    var count=form.querySelector('[data-count]');
    var go=form.querySelector('[type="submit"]');
    var msg=form.querySelector('.sw-claim-msg');
    function say(t){ if(msg) msg.textContent=t||''; }
    function tick(){
      if(!count||!text) return;
      count.textContent=ar(text.value.length)+' / '+ar(ENV_MAX);
    }
    if(text){ text.addEventListener('input', tick); tick(); }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var tx=clipEnv(text.value);
      text.removeAttribute('aria-invalid');
      if(!tx){ text.setAttribute('aria-invalid','true'); say('اكتبي سؤالچ السرّي لبنين.'); text.focus({preventScroll:true}); return; }
      go.disabled=true; say('دا نختم الظرف…');
      postClaim({
        action:'ny2027_wheel',
        kind:'spin_envelope', type:'spin_envelope',
        name:'ظرف سؤال سرّي', email:'',
        prize:'ظرف سؤال سرّي لبنين',
        note:tx, source:'ny2027_wheel'
      }, function(j){
        j=j||{};
        if(j.why==='net'){ go.disabled=false; say('ماكو اتصال هسه. تأكدي من الإنترنت وجربي مرة ثانية.'); return; }
        rec.idx=i; rec.envelopeText=tx; rec.envelopeSent=true; rec.envelopeAt=new Date().toISOString();
        saveWin(rec);
        render(i, rec);
      });
    });
  }
  function bindClaim(i, rec){
    var form=result.querySelector('[data-claim]'); if(!form) return;
    var name=form.querySelector('[name="name"]'), email=form.querySelector('[name="email"]');
    var go=form.querySelector('[type="submit"]'), msg=form.querySelector('.sw-claim-msg');
    function say(t){ if(msg) msg.textContent=t||''; }
    function bad(el, t){
      name.removeAttribute('aria-invalid'); email.removeAttribute('aria-invalid');
      el.setAttribute('aria-invalid','true'); say(t); el.focus({preventScroll:true});
    }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var nm=name.value.trim().replace(/\s+/g,' '), em=email.value.trim().toLowerCase();
      if(nm.length<2) return bad(name,'اكتبي اسمچ.');
      if(!/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(em)) return bad(email,'الإيميل مو صحيح، تأكدي منه.');
      name.removeAttribute('aria-invalid'); email.removeAttribute('aria-invalid');
      go.disabled=true; say('دا نثبّت هديتچ…');
      postClaim({
        action:'ny2027_wheel',
        name:nm, email:em, prize:PRIZES[i].title, code:rec.code, source:'ny2027_wheel'
      }, function(j){
        j=j||{};
        if(j.why==='net'){ go.disabled=false; say('ماكو اتصال هسه. تأكدي من الإنترنت وجربي مرة ثانية.'); return; }
        if(j.why==='bad_name'){ go.disabled=false; return bad(name,'اكتبي اسمچ.'); }
        if(j.why==='bad_email'){ go.disabled=false; return bad(email,'الإيميل مو صحيح، تأكدي منه.'); }
        if(j.why==='slow_down'){ go.disabled=false; say('محاولات هواية. استريحي شوية وجربي بعدين.'); return; }
        rec.claimed=true; rec.claimedAt=new Date().toISOString();
        saveWin(rec);
        render(i, rec);
      });
    });
  }
  // saved: win record to restore (page reload)
  function render(i, saved){
    var p=PRIZES[i];
    saved=saved||{};
    // only «گيم أوفر» lets her spin again
    var again=p.kind==='again'?'<button type="button" class="sw-again" data-again>فرّي مرة ثانية</button>':'';
    if(p.kind==='wish'){
      var planted=wishReady(saved);
      var wishBody;
      if(planted){
        rememberWish(saved.wishText);
        wishBody='<div class="sw-wish-bloom" data-bloom>'+bloomSvg()+'</div>'+gardenHtml(clipWish(saved.wishText));
      } else {
        wishBody=(loadGarden().length?'':'<p class="sw-wish-first">كوني أول وردة تنبت بحديقة ٢٠٢٧ ✦</p>')+
          '<form class="sw-wish" data-wish novalidate>'+
          '<label class="sw-f"><span>أمنيتچ لسنة ٢٠٢٧</span>'+
            '<textarea name="wishText" rows="4" maxlength="'+WISH_MAX+'" placeholder="اكتبي أمنيتچ لسنة ٢٠٢٧..."></textarea>'+
            '<span class="sw-count" data-count dir="ltr">'+ar(0)+' / '+ar(WISH_MAX)+'</span>'+
          '</label>'+
          '<button type="submit">ازرعي أمنيتچ</button>'+
          '<p class="sw-claim-msg" role="status" aria-live="polite"></p>'+
        '</form>';
      }
      result.innerHTML='<div class="sw-card sw-done wish" id="swCard" data-prize="'+i+'">'+
        '<div class="sw-k">هديتچ الفورية · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
        '<h3>'+esc(p.title)+'</h3><p class="sw-sub">'+esc(p.desc)+'</p>'+
        wishBody+'</div>';
      if(!planted) bindWish(i, saved);
      return null;
    }
    if(p.kind==='envelope'){
      var sealed=envReady(saved);
      var envBody;
      if(sealed){
        envBody='<div class="sw-env sealed" data-env-sealed>'+
          '<span class="sw-env-stamp" aria-hidden="true">بندن</span>'+
          '<span class="sw-env-seal" aria-hidden="true">بندن</span>'+
          '<p class="sw-env-ok">انختم ظرفچ ووصل لبنين بسرّية ✓ انتظرِ الجواب بالستوري أو بالورشة الجاية.</p>'+
        '</div>';
      } else {
        envBody='<div class="sw-env">'+
          '<span class="sw-env-stamp" aria-hidden="true">بندن</span>'+
          '<span class="sw-env-flap" aria-hidden="true"></span>'+
          '<span class="sw-env-seal mini" aria-hidden="true">بندن</span>'+
          '<form class="sw-envelope" data-envelope novalidate>'+
            '<label class="sw-f"><span>سؤالچ السرّي</span>'+
              '<textarea name="envelopeText" rows="4" maxlength="'+ENV_MAX+'" placeholder="اكتبي سؤالچ السرّي لبنين هنا..."></textarea>'+
              '<span class="sw-count" data-count dir="ltr">'+ar(0)+' / '+ar(ENV_MAX)+'</span>'+
            '</label>'+
            '<button type="submit">اختمي الظرف ودزّيه</button>'+
            '<p class="sw-claim-msg" role="status" aria-live="polite"></p>'+
          '</form>'+
        '</div>';
      }
      result.innerHTML='<div class="sw-card sw-done envelope" id="swCard" data-prize="'+i+'">'+
        '<div class="sw-k">هديتچ الفورية · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
        '<h3>'+esc(p.title)+'</h3><p class="sw-sub">'+esc(p.desc)+'</p>'+
        envBody+'</div>';
      if(!sealed) bindEnvelope(i, saved);
      return null;
    }
    if(p.kind==='booklet'){
      result.innerHTML='<div class="sw-card sw-done win booklet" id="swCard" data-prize="'+i+'">'+
        '<div class="sw-k">مبروك! طلع إلچ · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
        '<h3>'+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p>'+
        '<div class="sw-actions"><a class="sw-dl" href="'+BOOK+'" download="دليل-سنتچ-الجديدة-بندن.pdf">حمّلي كتيّبچ المجاني (PDF)</a></div></div>';
      return null;
    }
    if(p.kind==='session'){
      var msg='هلا بندن 🌸 فرّيت قرص «هدية رأس السنة من بندن» وطلعلي: '+p.title+'. أريد أحجز موعد الجلسة.';
      result.innerHTML='<div class="sw-card sw-done win session" id="swCard" data-prize="'+i+'">'+
        '<div class="sw-k">مبروك! طلع إلچ · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
        '<h3>'+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p>'+
        '<div class="sw-actions"><a class="sw-wa" href="'+WA+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">احجزي موعدچ على الواتساب</a></div></div>';
      return null;
    }
    if(p.kind==='prize'){
      if(!validCode(saved.code)) saved.code=makeCode();
      var claimed=!!saved.claimed;
      var body=
        '<div class="sw-codebox">'+
          '<span class="sw-code-k">كود هديتچ</span>'+
          '<b class="sw-code" dir="ltr" lang="en">'+esc(saved.code)+'</b>'+
          '<button type="button" class="sw-copy" data-copy-code>انسخي الكود</button>'+
        '</div>';
      if(claimed){
        body+='<p class="sw-claimed" role="status">'+esc(CLAIM_OK)+'</p>';
      } else {
        body+='<form class="sw-claim" data-claim novalidate>'+
          '<label class="sw-f"><span>الاسم</span><input type="text" name="name" autocomplete="given-name" maxlength="40" placeholder="اسمچ"></label>'+
          '<label class="sw-f"><span>الإيميل</span><input type="email" name="email" dir="ltr" autocomplete="email" inputmode="email" maxlength="120" placeholder="email@example.com"></label>'+
          '<button type="submit">ثبّتي هديتچ</button>'+
          '<p class="sw-claim-msg" role="status" aria-live="polite"></p>'+
        '</form>';
      }
      result.innerHTML='<div class="sw-card sw-done win" id="swCard" data-prize="'+i+'" data-code="'+esc(saved.code)+'">'+
        '<div class="sw-k">مبروك! طلع إلچ · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
        '<h3>'+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p>'+
        body+'</div>';
      bindCopy('[data-copy-code]', saved.code, 'انسخي الكود', 'اننسخ ✓');
      if(!claimed) bindClaim(i, saved);
      return null;
    }
    result.innerHTML='<div class="sw-card sw-done again" id="swCard" data-prize="'+i+'">'+
      '<div class="sw-k">طلعلچ · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
      '<h3>'+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p>'+
      '<div class="sw-actions">'+again+'</div></div>';
    bindAgain();
    return null;
  }
  function showSpinning(){
    result.innerHTML='<div class="sw-card sw-spinning" id="swCard"><div class="sw-k">هدية ٢٠٢٧ لمجتمع بندن</div><h3>القرص دا يدور…</h3><p>شوفي وين يوگف عند السهم.</p></div>';
  }
  function finish(target){
    setBusy(false);
    slots.forEach(function(s,i){s.classList.toggle('on',i===target);});
    var landed=slotUnderPointer();
    stage.dataset.landed=landed; stage.dataset.target=target;
    var i=(landed===target?target:landed);
    var rec=null;
    if(PRIZES[i].kind!=='again') rec=ensureWin(i);
    render(i, rec||{});
    if(rec){
      saveWin(rec);
      lock();
    }
  }
  function spin(force){
    if(spinning||locked) return;
    var target=(typeof force==='number'&&force>=0&&force<N)?force:rnd(N);
    var turns=3+rnd(3); // 3..5 full turns
    var cur=((rot%360)+360)%360;
    var want=(((-target*STEP)%360)+360)%360;
    var delta=(want-cur+360)%360;
    rot=rot+turns*360+delta;
    spins++;
    setBusy(true); showSpinning();
    slots.forEach(function(s){s.classList.remove('on');});
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dur=reduce?900:4000;
    stage.style.setProperty('--dur',dur+'ms');
    void wheel.offsetWidth;
    paint();
    var done=false;
    function end(e){ if(e && e.target!==wheel) return; if(done) return; done=true; wheel.removeEventListener('transitionend',end); finish(target); }
    wheel.addEventListener('transitionend',end);
    setTimeout(end, dur+400);
  }
  btn.addEventListener('click',function(){spin();});
  hub.addEventListener('click',function(){spin();});

  // returning visitor who already won: restore her gift without animation and keep the wheel locked
  (function restore(){
    var w=loadWin(); if(!w) return;
    if(needsCode(w.idx) && !validCode(w.code)){ w.code=makeCode(); saveWin(w); }
    rot=-w.idx*STEP;
    stage.classList.add('restoring');
    stage.style.setProperty('--dur','0ms');
    paint();
    void wheel.offsetWidth;
    slots.forEach(function(s,i){s.classList.toggle('on',i===w.idx);});
    render(w.idx, w);
    stage.dataset.landed=w.idx; stage.dataset.target=w.idx; stage.dataset.restored='1';
    lock();
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ stage.classList.remove('restoring'); stage.style.removeProperty('--dur'); }); });
  })();

  window.BNDN_SPIN={spin:spin, under:slotUnderPointer, locked:function(){return locked;}, prizes:PRIZES.map(function(p){return p.title;}), garden:loadGarden};
})();
