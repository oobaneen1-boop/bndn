(function(){
  var stage=document.getElementById('swStage'); if(!stage) return;
  var wheel=document.getElementById('swWheel');
  var btn=document.getElementById('swSpin'), hub=document.getElementById('swHub');
  var result=document.getElementById('swResult');
  var WA='https://wa.me/9647892957772';
  var N=8, STEP=360/N, rot=0, spinning=false, spins=0;
  var PRIZES=[
    {label:'جلسة مجانية<br>٣٠ دقيقة', title:'جلسة مجانية ٣٠ دقيقة', desc:'جلسة فردية مجانية ويا بنين لمدة نص ساعة.', kind:'prize'},
    {label:'تخفيض على<br>أي خدمة', title:'تخفيض على أي خدمة', desc:'تخفيض خاص على أي برنامج أو خدمة تختارينها من بندن.', kind:'prize'},
    {label:'تخفيض على<br>علمودك', title:'تخفيض على علمودك', desc:'تخفيض خاص إذا حابّة تشتركين بخدمة علمودك.', kind:'prize'},
    {label:'كتيّب بندن<br>المجاني', title:'كتيّب بندن المجاني', desc:'نسخة مجانية من كتيّب بندن توصلچ مباشرة.', kind:'prize'},
    {label:'گيم أوفر', title:'گيم أوفر', desc:'حظ أوفر المرة الجاية! تگدرين تفرّين مرة ثانية.', kind:'again'},
    {label:'أولوية حجز<br>بوتيرة', title:'أولوية حجز بوتيرة', desc:'مقعد محجوز إلچ بأولوية التسجيل بالدفعة الجاية من وتيرة.', kind:'prize'},
    {label:'تخفيض على<br>ترنيمة', title:'تخفيض على ترنيمة', desc:'تخفيض خاص على تجربة ترنيمة.', kind:'prize'},
    {label:'فرّة ثانية<br>مجانية', title:'فرّة ثانية مجانية', desc:'إلچ محاولة إضافية مجانية، فرّي القرص مرة ثانية!', kind:'again'}
  ];
  var ar=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var slots=[], tabs=[], labels=[];

  PRIZES.forEach(function(p,i){
    var s=document.createElement('div');
    s.className='sw-slot '+(i%2?'b':'a'); s.dataset.i=i;
    s.innerHTML='<span class="sw-win"><span class="sw-lbl">'+p.label+'</span></span><span class="sw-no" aria-hidden="true">'+ar(i+1)+'</span>';
    s.style.setProperty('--a',(i*STEP)+'deg');
    wheel.appendChild(s); slots.push(s); labels.push(s.querySelector('.sw-lbl'));
    var t=document.createElement('span'); t.className='sw-tab'; t.setAttribute('aria-hidden','true');
    t.style.transform='rotate('+(i*STEP+STEP/2)+'deg) translateY(calc(var(--D) * -0.455))';
    wheel.appendChild(t); tabs.push(t);
  });
  var legend=result.querySelector('.sw-legend');
  if(legend) legend.innerHTML=PRIZES.map(function(p){return '<li>'+esc(p.title)+'</li>';}).join('');

  function paint(animateLabels){
    wheel.style.setProperty('--rot',rot+'deg');
    labels.forEach(function(l,i){
      // keep every label upright on screen: cancel the slot angle and the wheel rotation
      l.style.setProperty('--b',(-(i*STEP)-rot)+'deg');
    });
  }
  paint();

  function setBusy(b){
    spinning=b;
    btn.disabled=b; hub.disabled=b;
    btn.classList.toggle('busy',b); stage.classList.toggle('spinning',b);
    btn.textContent=b?'دا يدور…':'فرّي القرص';
  }
  function pickIndex(){
    var a=new Uint32Array(1);
    if(window.crypto&&crypto.getRandomValues){crypto.getRandomValues(a);return a[0]%N;}
    return Math.floor(Math.random()*N);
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
  function render(i){
    var p=PRIZES[i];
    var again='<button type="button" class="sw-again" data-again>فرّي مرة ثانية</button>';
    var actions;
    if(p.kind==='prize'){
      var msg='هلا بندن 🌸 فرّيت «قرص عروض وهدايا بندن» وطلعلي: '+p.title+'. أريد أستلم عرضي.';
      actions='<a class="sw-wa" href="'+WA+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">استلمي عرضچ على الواتساب</a>'+again;
    } else actions=again;
    var head=p.kind==='prize'?'مبروك! طلع إلچ':'طلعلچ';
    result.innerHTML='<div class="sw-card sw-done '+(p.kind==='prize'?'win':'again')+'" id="swCard" data-prize="'+i+'">'+
      '<div class="sw-k">'+head+' · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
      '<h3>'+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p>'+
      '<div class="sw-actions">'+actions+'</div></div>';
    var rb=result.querySelector('[data-again]');
    if(rb) rb.addEventListener('click',function(){ spin(); });
  }
  function showSpinning(){
    result.innerHTML='<div class="sw-card sw-spinning" id="swCard"><div class="sw-k">قرص عروض وهدايا بندن</div><h3>القرص دا يدور…</h3><p>شوفي وين يوگف عند السهم.</p></div>';
  }
  function finish(target){
    setBusy(false);
    slots.forEach(function(s,i){s.classList.toggle('on',i===target);});
    var landed=slotUnderPointer();
    stage.dataset.landed=landed; stage.dataset.target=target;
    render(landed===target?target:landed);
    try{ result.querySelector('.sw-card').focus({preventScroll:true}); }catch(_){}
  }
  function spin(){
    if(spinning) return;
    var target=pickIndex();
    var turns=3+Math.floor(Math.random()*3); // 3..5 full turns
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
    // force reflow so the transition starts from the current angle
    void wheel.offsetWidth;
    paint();
    var done=false;
    function end(e){ if(e && e.target!==wheel) return; if(done) return; done=true; wheel.removeEventListener('transitionend',end); finish(target); }
    wheel.addEventListener('transitionend',end);
    setTimeout(end, dur+400);
  }
  btn.addEventListener('click',spin);
  hub.addEventListener('click',spin);
  window.BNDN_SPIN={spin:spin, under:slotUnderPointer, prizes:PRIZES.map(function(p){return p.title;})};
})();
