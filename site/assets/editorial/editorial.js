(function(){
  var stage=document.getElementById('bxStage'); if(!stage) return;
  var wheel=stage.querySelector('.bx-wheel');
  var view=document.getElementById('bxView'), dots=document.getElementById('bxDots');
  var ctl=stage.parentNode.querySelector('.bx-reel-ctl'), hint=stage.parentNode.querySelector('.bx-reel-hint');
  var frames=[], N=0, STEP=45, idx=0, rot=0, slots=[], tabs=[];
  var ar=function(n){return String(n).replace(/d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function norm(a){a=a%360; if(a>180)a-=360; if(a<-180)a+=360; return a;}

  function build(list){
    frames=list; N=frames.length; STEP=360/Math.max(N,1); idx=0; rot=0;
    slots.forEach(function(s){s.remove();}); tabs.forEach(function(t){t.remove();});
    slots=[]; tabs=[]; dots.innerHTML='';
    // spread fewer artworks evenly: at least 6 positions on the wheel, repeating real works if needed
    var P=N<6?6:N, positions=[];
    for(var k=0;k<P;k++) positions.push(k%N);
    STEP=360/P;
    positions.forEach(function(fi,i){
      var f=frames[fi];
      var b=document.createElement('button');
      b.type='button'; b.className='bx-slot'; b.dataset.i=i; b.dataset.f=fi;
      b.setAttribute('aria-label','عمل '+ar(fi+1)+': '+f.work+' — '+f.artist);
      b.innerHTML='<span class="bx-slotin"><span class="bx-pic"><img src="'+esc(f.src)+'" alt="'+esc(f.work+' — '+f.artist)+'" decoding="async" draggable="false"></span><span class="bx-num" aria-hidden="true">'+ar(fi+1)+'</span></span>';
      wheel.appendChild(b); slots.push(b);
      var t=document.createElement('span'); t.className='bx-tab'; t.setAttribute('aria-hidden','true');
      wheel.appendChild(t); tabs.push(t);
    });
    N=slots.length;
    frames.forEach(function(){dots.appendChild(document.createElement('i'));});
    slots.forEach(function(s){s.addEventListener('click',function(e){ if(moved){e.preventDefault();return;} go(+s.dataset.i);});});
    layout(0); show(0,false);
  }
  function layout(active){
    wheel.style.setProperty('--rot',rot+'deg');
    var af=slots[active]?slots[active].dataset.f:null;
    slots.forEach(function(s,i){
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
    var f=frames[+slots[i].dataset.f], fi=+slots[i].dataset.f;
    var meta=[f.kind,f.work].filter(Boolean).map(esc).join(' · ');
    view.innerHTML='<div class="'+(animate?'fade':'')+'"><div class="no">عمل '+ar(fi+1)+' من '+ar(frames.length)+'</div>'+
      '<h3>'+esc(f.artist)+'</h3>'+(meta?'<p class="bx-kind">'+meta+'</p>':'')+(f.desc?'<p>'+esc(f.desc)+'</p>':'')+
      '<a class="btn cream bx-art-link" href="../artists/artist/?c='+encodeURIComponent(f.artist)+'">شوفي ملف '+esc(f.artist)+'</a></div>';
    Array.prototype.forEach.call(dots.children,function(d,k){d.classList.toggle('on',k===fi);});
  }
  function go(i,animate){
    if(!N) return;
    i=(i%N+N)%N;
    var target=-i*STEP;
    var delta=norm(target-rot);
    rot=rot+delta; idx=i;
    layout(idx); show(idx,animate!==false);
  }
  document.getElementById('bxPrev').addEventListener('click',function(){go(idx-1);});
  document.getElementById('bxNext').addEventListener('click',function(){go(idx+1);});
  stage.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){go(idx+1);e.preventDefault();}
    if(e.key==='ArrowRight'){go(idx-1);e.preventDefault();}
  });
  var down=false, sx=0, sy=0, startRot=0, moved=false, horiz=null, pid=null;
  stage.addEventListener('pointerdown',function(e){
    if(e.button!==undefined && e.button!==0) return;
    down=true; moved=false; horiz=null; sx=e.clientX; sy=e.clientY; startRot=rot; pid=e.pointerId;
  });
  stage.addEventListener('pointermove',function(e){
    if(!down||!N) return;
    var dx=e.clientX-sx, dy=e.clientY-sy;
    if(horiz===null && (Math.abs(dx)>8||Math.abs(dy)>8)) horiz=Math.abs(dx)>Math.abs(dy);
    if(!horiz) return;
    moved=true; stage.classList.add('drag');
    try{stage.setPointerCapture(pid);}catch(_){}
    var r=wheel.getBoundingClientRect(); var rad=r.width*0.4;
    rot=startRot + (dx/rad)*(180/Math.PI)*0.9;
    layout(((Math.round(-rot/STEP)%N)+N)%N);
  });
  function end(e){
    if(!down) return; down=false;
    stage.classList.remove('drag');
    if(moved&&N){
      go(((Math.round(-rot/STEP)%N)+N)%N);
      setTimeout(function(){moved=false;},60);
    }
  }
  stage.addEventListener('pointerup',end);
  stage.addEventListener('pointercancel',end);
  stage.addEventListener('pointerleave',function(e){ if(down && moved) end(e); else down=false; });

  /* ---- real community artists: same source as /artists/ and /gallery/ ---- */
  function empty(msg){
    if(ctl) ctl.hidden=true; if(hint) hint.hidden=true;
    view.innerHTML='<div><h3>'+esc(msg)+'</h3><p>إذا إنتِ فنانة، اعرضي أعمالچ ويانا.</p><a class="btn cream bx-art-link" href="../account/#artist">إنتِ فنانة؟ اعرضي أعمالچ</a></div>';
  }
  view.innerHTML='<div><p>لحظة، نجيب أعمال الفنانات…</p></div>';
  var api=window.BNDN_ACCOUNTS_API||'';
  if(!api){ empty('أعمال الفنانات مو متاحة هسه.'); return; }
  function call(action, body){ body=body||{}; body.action=action; return fetch(api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(function(r){return r.json();}); }
  call('gallery').then(function(g){
    var items=(g&&g.ok?g.items:[]).filter(function(x){return String(x.artist||'').trim();}).slice(0,8);
    if(!items.length){ empty('بعد ماكو فنانات معروضات.'); return; }
    var profs={};
    return Promise.all(items.map(function(x){
      var name=String(x.artist).trim();
      var p=profs[name]||(profs[name]=call('artist_public',{name:name}).then(function(r){return r&&r.ok?r:null;},function(){return null;}));
      var im=call('art_img',{id:x.id}).then(function(r){return r&&r.ok?r.data:null;},function(){return null;});
      return Promise.all([p,im]).then(function(res){
        var r=res[0], pr=(r&&r.profile)||{}, w=null;
        if(r) (r.works||[]).forEach(function(k){ if(k.id===x.id) w=k; });
        return {src:res[1], artist:(pr.name||name), kind:pr.kind||'', work:(w&&w.title)||x.title||'', desc:(w&&w.note)||x.note||''};
      });
    })).then(function(list){
      list=list.filter(function(f){return f.src;});
      if(!list.length){ empty('بعد ماكو فنانات معروضات.'); return; }
      build(list);
    });
  }).catch(function(){ empty('ما كدرنا نجيب أعمال الفنانات هسه.'); });
})();
