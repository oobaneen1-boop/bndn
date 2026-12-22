(function(){
  var stage=document.getElementById('swStage'); if(!stage) return;
  var wheel=document.getElementById('swWheel');
  var btn=document.getElementById('swSpin'), hub=document.getElementById('swHub');
  var result=document.getElementById('swResult');
  var KEY='bndn-ny2027-spin';
  var WA='https://wa.me/9647892957772';
  var API='https://script.google.com/macros/s/AKfycbwOv2L53GbzO6rN0OzW2RnunS5tbhKHEvK3hgtypgiUeIktBhM56ZB_UTN3WoS436sC/exec';
  var BOOK='../birthday/daleel-sanatich-aljadeeda.pdf';
  var N=8, STEP=360/N, rot=0, spinning=false, spins=0, lastIntention=-1, locked=false;
  var PRIZES=[
    {label:'جلسة مجانية<br>٣٠ دقيقة', title:'جلسة مجانية ٣٠ دقيقة', desc:'جلسة فردية مجانية ويا بنين لمدة نص ساعة. راسليها على الواتساب حتى تحجزين موعدچ.', kind:'session'},
    {label:'جلسة مجانية<br>٤٥ دقيقة', title:'جلسة مجانية ٤٥ دقيقة', desc:'جلسة فردية مجانية ويا بنين لمدة ٤٥ دقيقة. راسليها على الواتساب حتى تحجزين موعدچ.', kind:'session'},
    {label:'تخفيض على<br>علمودك', title:'تخفيض على علمودك', desc:'تخفيض خاص إذا حابّة تشتركين بخدمة علمودك.', kind:'prize'},
    {label:'كتيّب بندن<br>المجاني', title:'كتيّب بندن المجاني', desc:'كتيّبچ المجاني جاهز هسه، حمّليه مباشرة من هنا.', kind:'booklet'},
    {label:'دعوة مجانية<br>لصديقتچ ويّاچ', title:'دعوة مجانية لصديقتچ ويّاچ', desc:'تجيبين أعز صديقة إلچ مجاناً بالورشة الجاية ويا بندن.', kind:'prize'},
    {label:'كبسولة<br>٢٠٢٧', title:'كبسولة ٢٠٢٧', desc:'اكتبي رسالة قصيرة لنفسچ ببداية ٢٠٢٧، وتنحفظلچ فوراً كبطاقة فنية باسمچ.', kind:'capsule'},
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
  var CODE_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var CLAIM_OK='تم تثبيت هديتچ ✓ احتفظي بالكود ونتواصل وياچ على إيميلچ';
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
  function ensureWin(i, intentionIdx){
    var w=loadWin();
    if(!w || w.idx!==i){
      w={idx:i, intentionIdx:(typeof intentionIdx==='number'?intentionIdx:null), at:new Date().toISOString()};
    } else if(typeof intentionIdx==='number'){
      w.intentionIdx=intentionIdx;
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
  function capsuleReady(rec){
    return !!(rec && typeof rec.capsuleName==='string' && rec.capsuleName.trim() && typeof rec.capsuleText==='string' && rec.capsuleText.trim());
  }
  function clipName(s){ return String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,32); }
  function clipText(s){ return String(s==null?'':s).replace(/\r/g,'').trim().slice(0,240); }
  function loadImg(src){
    return new Promise(function(resolve){
      var img=new Image();
      img.onload=function(){ resolve(img); };
      img.onerror=function(){ resolve(null); };
      img.src=src;
    });
  }
  function wrapCanvas(ctx, text, maxWidth){
    var paras=String(text||'').replace(/\r/g,'').split('\n');
    var lines=[];
    paras.forEach(function(para){
      var words=para.trim().split(/\s+/).filter(Boolean);
      if(!words.length){ lines.push(''); return; }
      var line=words[0];
      if(ctx.measureText(line).width>maxWidth){
        var chunk='';
        for(var c=0;c<line.length;c++){
          var next=chunk+line.charAt(c);
          if(chunk && ctx.measureText(next).width>maxWidth){ lines.push(chunk); chunk=line.charAt(c); }
          else chunk=next;
        }
        line=chunk;
      }
      for(var i=1;i<words.length;i++){
        var word=words[i], test=line+' '+word;
        if(ctx.measureText(test).width<=maxWidth){ line=test; continue; }
        if(line) lines.push(line);
        if(ctx.measureText(word).width<=maxWidth){ line=word; continue; }
        var bit='';
        for(var k=0;k<word.length;k++){
          var piece=bit+word.charAt(k);
          if(bit && ctx.measureText(piece).width>maxWidth){ lines.push(bit); bit=word.charAt(k); }
          else bit=piece;
        }
        line=bit;
      }
      if(line) lines.push(line);
    });
    return lines;
  }
  function drawStamp(ctx, x, y, w, h, stampImg){
    var off=document.createElement('canvas');
    off.width=w; off.height=h;
    var o=off.getContext('2d');
    if(stampImg){
      o.drawImage(stampImg, 0, 0, w, h);
      o.globalCompositeOperation='source-in';
      o.fillStyle='#fffaf4';
      o.fillRect(0,0,w,h);
      o.globalCompositeOperation='source-over';
    } else {
      o.fillStyle='#fffaf4';
      o.fillRect(0,0,w,h);
      o.strokeStyle='rgba(107,33,42,.35)';
      o.lineWidth=3;
      o.strokeRect(4,4,w-8,h-8);
    }
    o.fillStyle='#6b212a';
    o.font='700 34px Sultani, serif';
    o.direction='rtl';
    o.textAlign='center';
    o.textBaseline='middle';
    o.fillText('٢٠٢٧', w/2, h/2+2);
    ctx.save();
    ctx.translate(x+w/2, y+h/2);
    ctx.rotate(-7*Math.PI/180);
    ctx.shadowColor='rgba(89,40,30,.16)';
    ctx.shadowBlur=10;
    ctx.shadowOffsetY=3;
    ctx.drawImage(off, -w/2, -h/2);
    ctx.restore();
  }
  function paintCapsule(canvas, name, text){
    var W=1080, H=1350;
    canvas.width=W; canvas.height=H;
    var ctx=canvas.getContext('2d');
    ctx.direction='rtl';
    return Promise.all([
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
      document.fonts ? document.fonts.load('700 64px Sultani') : Promise.resolve(),
      document.fonts ? document.fonts.load('600 40px "IBM Plex Sans Arabic"') : Promise.resolve(),
      document.fonts ? document.fonts.load('400 36px "IBM Plex Sans Arabic"') : Promise.resolve(),
      loadImg('assets/paper.jpg'),
      loadImg('assets/editorial/stamp-port.png')
    ]).then(function(pack){
      var paper=pack[4], stampImg=pack[5];
      ctx.fillStyle='#faf4ec';
      ctx.fillRect(0,0,W,H);
      if(paper){
        var pat=ctx.createPattern(paper,'repeat');
        if(pat){ ctx.save(); ctx.globalAlpha=.55; ctx.fillStyle=pat; ctx.fillRect(0,0,W,H); ctx.restore(); }
      }
      ctx.fillStyle='#f7efe4';
      ctx.fillRect(0,0,W,H);
      if(paper){
        var pat2=ctx.createPattern(paper,'repeat');
        if(pat2){ ctx.save(); ctx.globalAlpha=.42; ctx.fillStyle=pat2; ctx.fillRect(0,0,W,H); ctx.restore(); }
      }
      ctx.strokeStyle='rgba(107,33,42,.18)';
      ctx.lineWidth=2;
      ctx.strokeRect(36,36,W-72,H-72);
      ctx.strokeStyle='rgba(200,164,107,.78)';
      ctx.lineWidth=2;
      ctx.strokeRect(52,52,W-104,H-104);
      ctx.strokeStyle='rgba(107,33,42,.12)';
      ctx.lineWidth=1.5;
      ctx.strokeRect(68,68,W-136,H-136);

      drawStamp(ctx, 92, 96, 148, 186, stampImg);

      ctx.save();
      ctx.translate(W-168, 188);
      ctx.rotate(8*Math.PI/180);
      ctx.beginPath();
      ctx.arc(0,0,62,0,Math.PI*2);
      ctx.setLineDash([7,6]);
      ctx.strokeStyle='rgba(107,33,42,.42)';
      ctx.lineWidth=2.5;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle='#6b212a';
      ctx.font='500 22px "IBM Plex Sans Arabic", sans-serif';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.direction='rtl';
      ctx.fillText('بداية', 0, -12);
      ctx.fillText('٢٠٢٧', 0, 16);
      ctx.restore();

      ctx.fillStyle='#7a6258';
      ctx.font='500 28px "IBM Plex Sans Arabic", sans-serif';
      ctx.direction='rtl';
      ctx.textAlign='center';
      ctx.textBaseline='alphabetic';
      ctx.fillText('كبسولة ٢٠٢٧ · منّي إلّي', W/2, 250);

      ctx.strokeStyle='rgba(200,164,107,.85)';
      ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(250, 286); ctx.lineTo(500, 286); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(580, 286); ctx.lineTo(830, 286); ctx.stroke();
      ctx.fillStyle='#c8a46b';
      ctx.font='400 22px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('✦', W/2, 294);

      var right=W-128, maxW=W-256;
      ctx.fillStyle='#6b212a';
      ctx.font='700 46px Sultani, serif';
      ctx.direction='rtl';
      ctx.textAlign='right';
      ctx.fillText('إلى '+name+'،', right, 370);

      var bodySize=36, lineH=62, top=440, bottom=1100;
      var lines, guard=0;
      do {
        ctx.font='400 '+bodySize+'px "IBM Plex Sans Arabic", sans-serif';
        lines=wrapCanvas(ctx, text, maxW);
        lineH=Math.round(bodySize*1.78);
        if(top+lines.length*lineH<=bottom) break;
        bodySize-=2;
        guard++;
      } while(bodySize>=26 && guard<8);
      ctx.fillStyle='#231c1a';
      ctx.direction='rtl';
      ctx.textAlign='right';
      lines.forEach(function(line, idx){
        ctx.fillText(line, right, top+idx*lineH);
      });

      var dateY=1164;
      ctx.strokeStyle='rgba(107,33,42,.38)';
      ctx.setLineDash([8,7]);
      ctx.lineWidth=2;
      roundRect(ctx, W/2-118, dateY-28, 236, 52, 26);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle='#6b212a';
      ctx.font='500 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.textAlign='center';
      ctx.direction='rtl';
      ctx.fillText('بداية ٢٠٢٧', W/2, dateY+8);

      ctx.fillStyle='#7a6258';
      ctx.font='400 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.textAlign='center';
      ctx.direction='rtl';
      ctx.fillText('بندن · thebndn.com', W/2, 1248);
      return canvas;
    });
  }
  function roundRect(ctx, x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x+r,y);
    ctx.arcTo(x+w,y,x+w,y+h,r);
    ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);
    ctx.arcTo(x,y,x+w,y,r);
    ctx.closePath();
  }
  function downloadCapsule(name, text, btn){
    var canvas=document.createElement('canvas');
    if(btn){ btn.disabled=true; btn.textContent='دا نجهّز البطاقة…'; }
    paintCapsule(canvas, name, text).then(function(){
      function done(){
        if(btn){ btn.disabled=false; btn.textContent='حمّلي البطاقة'; }
      }
      if(canvas.toBlob){
        canvas.toBlob(function(blob){
          if(!blob){ done(); return; }
          var url=URL.createObjectURL(blob);
          var a=document.createElement('a');
          a.href=url; a.download='كبسولة-٢٠٢٧-بندن.png';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
          done();
        }, 'image/png');
      } else {
        var a=document.createElement('a');
        a.href=canvas.toDataURL('image/png'); a.download='كبسولة-٢٠٢٧-بندن.png';
        document.body.appendChild(a); a.click(); a.remove();
        done();
      }
    }, function(){
      if(btn){ btn.disabled=false; btn.textContent='حمّلي البطاقة'; }
    });
  }
  function capsulePreviewHtml(name, text){
    return '<figure class="sw-cap-preview" data-cap-preview>'+
      '<div class="sw-cap-in">'+
        '<span class="sw-cap-stamp" aria-hidden="true">٢٠٢٧</span>'+
        '<span class="sw-cap-post" aria-hidden="true">بداية<br>٢٠٢٧</span>'+
        '<p class="sw-cap-k">كبسولة ٢٠٢٧ · منّي إلّي</p>'+
        '<div class="sw-cap-orn" aria-hidden="true"><i>✦</i></div>'+
        '<p class="sw-cap-to">إلى '+esc(name)+'،</p>'+
        '<blockquote class="sw-cap-msg">'+esc(text)+'</blockquote>'+
        '<span class="sw-cap-date">بداية ٢٠٢٧</span>'+
        '<p class="sw-cap-foot">بندن · <span class="ltr">thebndn.com</span></p>'+
      '</div></figure>';
  }
  function bindCapsule(i, rec){
    rec=rec||{};
    var form=result.querySelector('[data-capsule]');
    if(form){
      var name=form.querySelector('[name="capsuleName"]');
      var text=form.querySelector('[name="capsuleText"]');
      var count=form.querySelector('[data-count]');
      var go=form.querySelector('[type="submit"]');
      var msg=form.querySelector('.sw-claim-msg');
      function say(t){ if(msg) msg.textContent=t||''; }
      function tick(){
        if(!count||!text) return;
        count.textContent=ar(text.value.length)+' / '+ar(240);
      }
      if(text){ text.addEventListener('input', tick); tick(); }
      form.addEventListener('submit', function(e){
        e.preventDefault();
        var nm=clipName(name.value), tx=clipText(text.value);
        name.removeAttribute('aria-invalid'); text.removeAttribute('aria-invalid');
        if(nm.length<2){ name.setAttribute('aria-invalid','true'); say('اكتبي اسمچ.'); name.focus({preventScroll:true}); return; }
        if(!tx){ text.setAttribute('aria-invalid','true'); say('اكتبي رسالتچ لنفسچ.'); text.focus({preventScroll:true}); return; }
        rec.capsuleName=nm; rec.capsuleText=tx; rec.capsuleAt=new Date().toISOString();
        rec.idx=i;
        delete rec._editCapsule;
        saveWin(rec);
        go.disabled=true; say('دا أصمّم بطاقتچ…');
        render(i, rec);
      });
    }
    var dl=result.querySelector('[data-cap-dl]');
    if(dl) dl.addEventListener('click', function(){
      downloadCapsule(clipName(rec.capsuleName), clipText(rec.capsuleText), dl);
    });
    var edit=result.querySelector('[data-cap-edit]');
    if(edit) edit.addEventListener('click', function(){
      rec._editCapsule=true;
      render(i, rec);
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
  // saved: win record to restore (page reload); otherwise a new intention/code is used
  function render(i, saved){
    var p=PRIZES[i];
    saved=saved||{};
    // only «گيم أوفر» lets her spin again
    var again=p.kind==='again'?'<button type="button" class="sw-again" data-again>فرّي مرة ثانية</button>':'';
    if(p.kind==='capsule'){
      var editing=!!saved._editCapsule;
      var ready=capsuleReady(saved) && !editing;
      var capBody;
      if(ready){
        capBody=capsulePreviewHtml(clipName(saved.capsuleName), clipText(saved.capsuleText))+
          '<div class="sw-cap-actions">'+
            '<button type="button" class="sw-dl" data-cap-dl>حمّلي البطاقة</button>'+
            '<button type="button" class="sw-cap-edit" data-cap-edit>عدّلي الرسالة</button>'+
          '</div>';
      } else {
        var nm=clipName(saved.capsuleName||'');
        var tx=clipText(saved.capsuleText||'');
        capBody='<form class="sw-capsule" data-capsule novalidate>'+
          '<label class="sw-f"><span>اسمچ</span><input type="text" name="capsuleName" autocomplete="given-name" maxlength="32" placeholder="مثلاً: سارة" value="'+esc(nm)+'"></label>'+
          '<label class="sw-f"><span>رسالتچ لنفسچ في ٢٠٢٧</span>'+
            '<textarea name="capsuleText" rows="4" maxlength="240" placeholder="اكتبي لنفسچ شي تحبّين تتذكرينه بنهاية ٢٠٢٧...">'+esc(tx)+'</textarea>'+
            '<span class="sw-count" data-count>'+ar(tx.length)+' / '+ar(240)+'</span>'+
          '</label>'+
          '<button type="submit">صمّمي بطاقتچ</button>'+
          '<p class="sw-claim-msg" role="status" aria-live="polite"></p>'+
        '</form>';
      }
      result.innerHTML='<div class="sw-card sw-done capsule" id="swCard" data-prize="'+i+'">'+
        '<div class="sw-k">هديتچ الفورية · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
        '<h3>'+esc(p.title)+'</h3><p class="sw-sub">'+esc(p.desc)+'</p>'+
        capBody+'</div>';
      bindCapsule(i, saved);
      return null;
    }
    if(p.kind==='intention'){
      var k;
      if(typeof saved.intentionIdx==='number'&&saved.intentionIdx>=0&&saved.intentionIdx<INTENTIONS.length){ k=saved.intentionIdx; }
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
      bindCopy('[data-copy]','بطاقة نية ٢٠٢٧ من بندن:\n'+text,'انسخي بطاقتچ','اننسخت ✓');
      return k;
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
    var k=render(i, rec||{});
    if(rec){
      if(typeof k==='number') rec.intentionIdx=k;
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

  window.BNDN_SPIN={spin:spin, under:slotUnderPointer, locked:function(){return locked;}, prizes:PRIZES.map(function(p){return p.title;}), intentions:INTENTIONS.slice(), paintCapsule:paintCapsule};
})();
