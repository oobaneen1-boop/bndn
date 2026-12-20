(function(){
  var stage=document.getElementById('swStage'); if(!stage) return;
  var wheel=document.getElementById('swWheel');
  var btn=document.getElementById('swSpin'), hub=document.getElementById('swHub');
  var result=document.getElementById('swResult');
  var WA='https://wa.me/9647892957772';
  var KEY='bndn-ny2027-spin';
  var N=8, STEP=360/N, rot=0, spinning=false, spins=0, lastIntention=-1, locked=false;
  var PRIZES=[
    {label:'جلسة مجانية<br>٣٠ دقيقة', title:'جلسة مجانية ٣٠ دقيقة', desc:'جلسة فردية مجانية ويا بنين لمدة نص ساعة.', kind:'prize'},
    {label:'تخفيض على<br>أي خدمة', title:'تخفيض على أي خدمة', desc:'تخفيض خاص على أي برنامج أو خدمة تختارينها من بندن.', kind:'prize'},
    {label:'تخفيض على<br>علمودك', title:'تخفيض على علمودك', desc:'تخفيض خاص إذا حابّة تشتركين بخدمة علمودك.', kind:'prize'},
    {label:'كتيّب بندن<br>المجاني', title:'كتيّب بندن المجاني', desc:'نسخة مجانية من كتيّب بندن توصلچ مباشرة.', kind:'prize'},
    {label:'دعوة مجانية<br>لصديقتچ ويّاچ', title:'دعوة مجانية لصديقتچ ويّاچ', desc:'تجيبين أعز صديقة إلچ مجاناً بالورشة الجاية ويا بندن.', kind:'prize'},
    {label:'بطاقة نية<br>٢٠٢٧', title:'بطاقة نية ٢٠٢٧', desc:'هدية فورية تطلع إلچ هسا!', kind:'intention'},
    {label:'تخفيض على<br>ترنيمة', title:'تخفيض على ترنيمة', desc:'تخفيض خاص على تجربة ترنيمة.', kind:'prize'},
    {label:'گيم أوفر', title:'گيم أوفر', desc:'حظ أوفر المرة الجاية! تگدرين تفرّين القرص مرة ثانية.', kind:'again'}
  ];
  var INTENTIONS=[
    'سنة ٢٠٢٧، أختار الشي اللي يشبهني وأمشي وياه بهدوء.',
    'نيّتي بهالسنة الجديدة: أبدي بخطوة صغيرة، وأكمّلها لآخرها.',
    '٢٠٢٧ صفحة بيضة، أكتب بيها اللي أحبه بإيدي وعلى مهلي.',
    'بهالسنة، أعطي وقتي للأشياء اللي تفرحني وتخلّيني أقرب لنفسي.',
    'سنة ٢٠٢٧، أخلي لكل يوم لحظة وحدة إلي، هادية وإلي وحدي.',
    'أدخل السنة الجديدة بقلب خفيف، ونيّة واضحة، وحلم صغير أكبر وياه.'
  ];
  var ar=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function rnd(n){
    var a=new Uint32Array(1);
    if(window.crypto&&crypto.getRandomValues){crypto.getRandomValues(a);return a[0]%n;}
    return Math.floor(Math.random()*n);
  }
  function loadWin(){
    try{
      var raw=localStorage.getItem(KEY); if(!raw) return null;
      var o=JSON.parse(raw);
      if(!o||typeof o.idx!=='number'||o.idx<0||o.idx>=N||PRIZES[o.idx].kind==='again') return null;
      return o;
    }catch(_){ return null; }
  }
  function saveWin(idx, intentionIdx){
    try{ localStorage.setItem(KEY, JSON.stringify({idx:idx, intentionIdx:(typeof intentionIdx==='number'?intentionIdx:null), at:new Date().toISOString()})); }catch(_){}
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
  // savedIntention: index to restore (page reload); otherwise a new intention is picked
  function render(i, savedIntention){
    var p=PRIZES[i];
    // only «گيم أوفر» lets her spin again
    var again=p.kind==='again'?'<button type="button" class="sw-again" data-again>فرّي مرة ثانية</button>':'';
    if(p.kind==='intention'){
      var k;
      if(typeof savedIntention==='number'&&savedIntention>=0&&savedIntention<INTENTIONS.length){ k=savedIntention; }
      else {
        k=rnd(INTENTIONS.length);
        if(k===lastIntention) k=(k+1)%INTENTIONS.length;
      }
      lastIntention=k;
      var text=INTENTIONS[k];
      result.innerHTML='<div class="sw-card sw-done intention" id="swCard" data-prize="'+i+'" data-intention="'+k+'">'+
        '<div class="sw-k">هديتچ الفورية · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
        '<h3>'+esc(p.title)+'</h3><p class="sw-sub">'+esc(p.desc)+'</p>'+
        '<figure class="sw-intent">'+
          '<span class="sw-intent-orn" aria-hidden="true">✦</span>'+
          '<figcaption>نيّتچ لسنة ٢٠٢٧</figcaption>'+
          '<blockquote class="sw-intent-msg">'+esc(text)+'</blockquote>'+
          '<span class="sw-intent-sig">من بندن، إلچ · ٢٠٢٧</span>'+
        '</figure>'+
        '<div class="sw-actions"><button type="button" class="sw-copy" data-copy>انسخي بطاقتچ</button></div></div>';
      var cp=result.querySelector('[data-copy]');
      cp.addEventListener('click',function(){
        copyText('بطاقة نية ٢٠٢٧ من بندن:\n'+text,function(){
          cp.textContent='اننسخت ✓'; cp.classList.add('copied');
          clearTimeout(cp._t); cp._t=setTimeout(function(){cp.textContent='انسخي بطاقتچ'; cp.classList.remove('copied');},1800);
        });
      });
      return k;
    }
    var actions;
    if(p.kind==='prize'){
      var msg='هلا بندن 🌸 فرّيت قرص «هدية رأس السنة من بندن» وطلعلي: '+p.title+'. أريد أستلم هديتي.';
      actions='<a class="sw-wa" href="'+WA+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">استلمي عرضچ على الواتساب</a>';
    } else actions=again;
    var head=p.kind==='prize'?'مبروك! طلع إلچ':'طلعلچ';
    result.innerHTML='<div class="sw-card sw-done '+(p.kind==='prize'?'win':'again')+'" id="swCard" data-prize="'+i+'">'+
      '<div class="sw-k">'+head+' · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
      '<h3>'+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p>'+
      '<div class="sw-actions">'+actions+'</div></div>';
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
    var k=render(i);
    if(PRIZES[i].kind!=='again'){ saveWin(i,k); lock(); }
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
    rot=-w.idx*STEP;
    stage.classList.add('restoring');
    stage.style.setProperty('--dur','0ms');
    paint();
    void wheel.offsetWidth;
    slots.forEach(function(s,i){s.classList.toggle('on',i===w.idx);});
    render(w.idx, w.intentionIdx);
    stage.dataset.landed=w.idx; stage.dataset.target=w.idx; stage.dataset.restored='1';
    lock();
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ stage.classList.remove('restoring'); stage.style.removeProperty('--dur'); }); });
  })();

  window.BNDN_SPIN={spin:spin, under:slotUnderPointer, locked:function(){return locked;}, prizes:PRIZES.map(function(p){return p.title;}), intentions:INTENTIONS.slice()};
})();
