(function(){
  var stage=document.getElementById('bxStage'); if(!stage) return;
  var wheel=stage.querySelector('.bx-wheel');
  var frames=[
    {img:'tea',t:'كوب چاي دافي',c:'نبدي اليوم بكوب چاي، ونعوف الاستعجال برا الباب.'},
    {img:'candle',t:'شمعة وضوها الهادي',c:'ضوء صغير يكفي حتى نشوف الأشياء أوضح.'},
    {img:'stairs',t:'درج حلزوني',c:'خطوة خطوة، وكل درجة إلها جمالها الخاص.'},
    {img:'door',t:'باب خشب',c:'ورا كل باب مساحة جديدة تنتظرچ تفتحينها.'},
    {img:'craft',t:'طاولة الشغل اليدوي',c:'إيدين تشتغل على مهلها، والوقت يمشي على كيفه.'},
    {img:'chandelier',t:'ثريا معلّقة',c:'تفاصيل صغيرة تلمع، وتخلّي المكان كله أحلى.'},
    {img:'page',t:'كتيّب فنّ الفراغ',c:'صفحة بيضة تنتظرچ تكتبين بيها يومچ بطريقتچ.'},
    {img:'booklet',t:'صفحات من الكتيّب',c:'كل صفحة باب صغير، نفتحه على مهلنا.'}
  ];
  var N=frames.length, STEP=360/N, idx=0, rot=0;
  var ar=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};
  var slots=[], tabs=[];
  frames.forEach(function(f,i){
    var b=document.createElement('button');
    b.type='button'; b.className='bx-slot'; b.dataset.i=i;
    b.setAttribute('aria-label','لقطة '+ar(i+1)+': '+f.t);
    b.innerHTML='<span class="bx-slotin"><span class="bx-pic"><img src="assets/editorial/'+f.img+'.webp" alt="'+f.t+'" loading="lazy" decoding="async" draggable="false"></span><span class="bx-num" aria-hidden="true">'+ar(i+1)+'</span></span>';
    wheel.appendChild(b); slots.push(b);
    var t=document.createElement('span'); t.className='bx-tab'; t.setAttribute('aria-hidden','true');
    wheel.appendChild(t); tabs.push(t);
  });
  var view=document.getElementById('bxView'), dots=document.getElementById('bxDots');
  frames.forEach(function(){dots.appendChild(document.createElement('i'));});
  function norm(a){a=a%360; if(a>180)a-=360; if(a<-180)a+=360; return a;}
  function layout(active){
    wheel.style.setProperty('--rot',rot+'deg');
    slots.forEach(function(s,i){
      var rel=norm(i*STEP+rot);
      s.style.setProperty('--a',(i*STEP)+'deg');
      s.querySelector('.bx-slotin').style.setProperty('--b',(-i*STEP-rot)+'deg');
      s.classList.toggle('on',i===active);
      s.setAttribute('aria-pressed',i===active?'true':'false');
    });
    tabs.forEach(function(t,i){
      t.style.transform='rotate('+(i*STEP+STEP/2)+'deg) translateY(calc(var(--D) * -0.455))';
    });
  }
  function show(i,animate){
    var f=frames[i];
    view.innerHTML='<div class="'+(animate?'fade':'')+'"><div class="no">لقطة '+ar(i+1)+' من '+ar(N)+'</div><h3>'+f.t+'</h3><p>'+f.c+'</p></div>';
    Array.prototype.forEach.call(dots.children,function(d,k){d.classList.toggle('on',k===i);});
  }
  function go(i,animate){
    i=(i%N+N)%N;
    // rotate so slot i lands at the top; take the shortest way
    var target=-i*STEP;
    var delta=norm(target-rot);
    rot=rot+delta; idx=i;
    layout(idx); show(idx,animate!==false);
  }
  slots.forEach(function(s){s.addEventListener('click',function(e){ if(moved){e.preventDefault();return;} go(+s.dataset.i);});});
  document.getElementById('bxPrev').addEventListener('click',function(){go(idx-1);});
  document.getElementById('bxNext').addEventListener('click',function(){go(idx+1);});
  stage.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){go(idx+1);e.preventDefault();}
    if(e.key==='ArrowRight'){go(idx-1);e.preventDefault();}
  });
  // drag / swipe
  var down=false, sx=0, sy=0, startRot=0, moved=false, horiz=null, pid=null;
  stage.addEventListener('pointerdown',function(e){
    if(e.button!==undefined && e.button!==0) return;
    down=true; moved=false; horiz=null; sx=e.clientX; sy=e.clientY; startRot=rot; pid=e.pointerId;
  });
  stage.addEventListener('pointermove',function(e){
    if(!down) return;
    var dx=e.clientX-sx, dy=e.clientY-sy;
    if(horiz===null && (Math.abs(dx)>8||Math.abs(dy)>8)) horiz=Math.abs(dx)>Math.abs(dy);
    if(!horiz) return;
    moved=true; stage.classList.add('drag');
    try{stage.setPointerCapture(pid);}catch(_){}
    var r=wheel.getBoundingClientRect(); var rad=r.width*0.4;
    rot=startRot + (dx/rad)*(180/Math.PI)*0.9;
    var near=((Math.round(-rot/STEP)%N)+N)%N;
    layout(near);
  });
  function end(e){
    if(!down) return; down=false;
    stage.classList.remove('drag');
    if(moved){
      var near=((Math.round(-rot/STEP)%N)+N)%N;
      go(near);
      setTimeout(function(){moved=false;},60);
    }
  }
  stage.addEventListener('pointerup',end);
  stage.addEventListener('pointercancel',end);
  stage.addEventListener('pointerleave',function(e){ if(down && moved) end(e); else down=false; });
  layout(0); show(0,false);
})();
