(function(){
  var stage=document.getElementById('swStage'); if(!stage) return;
  var wheel=document.getElementById('swWheel');
  var btn=document.getElementById('swSpin'), hub=document.getElementById('swHub');
  var result=document.getElementById('swResult');
  var KEY='bndn-ny2027-spin';
  var WA='https://wa.me/9647892957772';
  var API='https://script.google.com/macros/s/AKfycbwOv2L53GbzO6rN0OzW2RnunS5tbhKHEvK3hgtypgiUeIktBhM56ZB_UTN3WoS436sC/exec';
  var BOOK='../birthday/daleel-sanatich-aljadeeda.pdf';
  var N=8, STEP=360/N, rot=0, spinning=false, spins=0, locked=false;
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
  var CAP_NAME_MAX=28, CAP_LETTER_MAX=240;
  var paperImg=null, paperWait=null;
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
  function loadPaper(){
    if(paperImg) return Promise.resolve(paperImg);
    if(paperWait) return paperWait;
    paperWait=new Promise(function(resolve){
      var im=new Image();
      im.onload=function(){ paperImg=im; resolve(im); };
      im.onerror=function(){ resolve(null); };
      im.src='assets/paper.jpg';
    });
    return paperWait;
  }
  function waitFonts(){
    var ready=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();
    return ready.then(function(){
      if(!document.fonts||!document.fonts.load) return;
      return Promise.all([
        document.fonts.load('700 72px Sultani'),
        document.fonts.load('700 48px Sultani'),
        document.fonts.load('500 36px "IBM Plex Sans Arabic"'),
        document.fonts.load('400 34px "IBM Plex Sans Arabic"'),
        document.fonts.load('400 28px "IBM Plex Sans Arabic"')
      ]).catch(function(){});
    });
  }
  function breakWord(ctx, word, maxWidth){
    if(ctx.measureText(word).width<=maxWidth) return [word];
    var out=[], cur='';
    for(var i=0;i<word.length;i++){
      var next=cur+word.charAt(i);
      if(cur && ctx.measureText(next).width>maxWidth){ out.push(cur); cur=word.charAt(i); }
      else cur=next;
    }
    if(cur) out.push(cur);
    return out;
  }
  function wrapText(ctx, text, maxWidth){
    var paras=String(text||'').replace(/\r/g,'').split('\n');
    var lines=[];
    paras.forEach(function(para){
      var words=para.trim().split(/\s+/).filter(Boolean);
      if(!words.length){ lines.push(''); return; }
      var line='';
      words.forEach(function(word){
        breakWord(ctx, word, maxWidth).forEach(function(piece, pi){
          if(pi>0){ if(line) lines.push(line); line=piece; return; }
          var test=line? (line+' '+piece) : piece;
          if(!line || ctx.measureText(test).width<=maxWidth) line=test;
          else { lines.push(line); line=piece; }
        });
      });
      if(line) lines.push(line);
    });
    return lines.length?lines:[''];
  }
  function tilePaper(ctx, img, w, h){
    if(!img) return;
    var tw=420, th=Math.round(img.height*(tw/img.width));
    ctx.save();
    ctx.globalAlpha=.42;
    for(var y=0;y<h;y+=th){
      for(var x=0;x<w;x+=tw) ctx.drawImage(img, x, y, tw, th);
    }
    ctx.restore();
  }
  function drawStamp(ctx, x, y, w, h){
    var off=document.createElement('canvas');
    off.width=w; off.height=h;
    var s=off.getContext('2d');
    s.fillStyle='#fffaf4';
    s.fillRect(0,0,w,h);
    s.strokeStyle='rgba(200,164,107,.85)';
    s.lineWidth=2;
    s.strokeRect(10,10,w-20,h-20);
    s.strokeStyle='rgba(107,33,42,.22)';
    s.lineWidth=1;
    s.strokeRect(16,16,w-32,h-32);
    s.fillStyle='#6b212a';
    s.font='700 34px Sultani, serif';
    s.direction='rtl';
    s.textAlign='center';
    s.textBaseline='middle';
    s.fillText('٢٠٢٧', w/2, h/2-6);
    s.fillStyle='#8a5a50';
    s.font='500 13px "IBM Plex Sans Arabic", sans-serif';
    s.fillText('كبسولة', w/2, h/2+24);
    s.globalCompositeOperation='destination-out';
    var r=5.5, step=15;
    for(var px=8; px<=w-8; px+=step){ s.beginPath(); s.arc(px, 0, r, 0, Math.PI*2); s.fill(); s.beginPath(); s.arc(px, h, r, 0, Math.PI*2); s.fill(); }
    for(var py=8; py<=h-8; py+=step){ s.beginPath(); s.arc(0, py, r, 0, Math.PI*2); s.fill(); s.beginPath(); s.arc(w, py, r, 0, Math.PI*2); s.fill(); }
    ctx.save();
    ctx.translate(x+w/2, y+h/2);
    ctx.rotate(-0.09);
    ctx.shadowColor='rgba(89,40,30,.16)';
    ctx.shadowBlur=10;
    ctx.shadowOffsetY=3;
    ctx.drawImage(off, -w/2, -h/2);
    ctx.restore();
  }
  function drawSeal(ctx, cx, cy, r){
    ctx.save();
    var g=ctx.createRadialGradient(cx-r*0.28, cy-r*0.32, r*0.12, cx, cy, r);
    g.addColorStop(0,'#8d4450'); g.addColorStop(.55,'#6b212a'); g.addColorStop(1,'#4d161d');
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fillStyle=g; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r-7, 0, Math.PI*2); ctx.strokeStyle='rgba(243,226,196,.45)'; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r-13, 0, Math.PI*2); ctx.strokeStyle='rgba(60,15,20,.28)'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#f3e2c4';
    ctx.font='700 26px Sultani, serif';
    ctx.direction='rtl';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText('٢٠٢٧', cx, cy+1);
    ctx.restore();
  }
  function drawCapsuleCard(canvas, name, letter){
    var W=1080, H=1350;
    canvas.width=W; canvas.height=H;
    var ctx=canvas.getContext('2d');
    return Promise.all([waitFonts(), loadPaper()]).then(function(pair){
      var paper=pair[1];
      ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle='#faf4ec';
      ctx.fillRect(0,0,W,H);
      tilePaper(ctx, paper, W, H);
      ctx.fillStyle='rgba(250,244,236,.28)';
      ctx.fillRect(0,0,W,H);

      // vintage postcard frame
      ctx.strokeStyle='rgba(200,164,107,.92)';
      ctx.lineWidth=3;
      ctx.strokeRect(46,46,W-92,H-92);
      ctx.strokeStyle='rgba(107,33,42,.18)';
      ctx.lineWidth=1.5;
      ctx.strokeRect(62,62,W-124,H-124);
      ctx.strokeStyle='rgba(200,164,107,.45)';
      ctx.setLineDash([7,9]);
      ctx.lineWidth=1.4;
      ctx.strokeRect(78,78,W-156,H-156);
      ctx.setLineDash([]);

      drawStamp(ctx, 108, 108, 132, 168);
      drawSeal(ctx, W-168, 176, 58);

      ctx.direction='rtl';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillStyle='#6b212a';
      ctx.font='700 36px Sultani, serif';
      ctx.fillText('كبسولة ٢٠٢٧  ·  منّي إلّي', W/2, 292);

      ctx.strokeStyle='rgba(200,164,107,.85)';
      ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(250, 328); ctx.lineTo(500, 328); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(580, 328); ctx.lineTo(830, 328); ctx.stroke();
      ctx.fillStyle='#c8a46b';
      ctx.font='400 22px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('✦', W/2, 328);

      var salute='إلى '+name+'،';
      ctx.fillStyle='#6b212a';
      ctx.font='700 54px Sultani, serif';
      var saluteLines=wrapText(ctx, salute, 820);
      var sy=392;
      saluteLines.forEach(function(line){ ctx.fillText(line, W/2, sy); sy+=66; });

      var bodyTop=sy+28, bodyBottom=1088, bodyMax=820;
      var size=44, lines=[], lh=0;
      while(size>=26){
        ctx.font='400 '+size+'px "IBM Plex Sans Arabic", sans-serif';
        lines=wrapText(ctx, letter, bodyMax);
        lh=Math.round(size*1.92);
        if(lines.length*lh <= (bodyBottom-bodyTop)) break;
        size-=1;
      }
      ctx.fillStyle='#231c1a';
      ctx.font='400 '+size+'px "IBM Plex Sans Arabic", sans-serif';
      var blockH=lines.length*lh;
      var y=bodyTop+Math.max(0, ((bodyBottom-bodyTop)-blockH)/2)+lh/2;
      lines.forEach(function(line){
        ctx.fillText(line, W/2, y);
        y+=lh;
      });

      ctx.fillStyle='#8a5a50';
      ctx.font='400 26px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('بداية ٢٠٢٧', W/2, 1168);
      ctx.fillStyle='#6b212a';
      ctx.font='500 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('بندن  ·  \u2066thebndn.com\u2069', W/2, 1224);
      return canvas;
    });
  }
  function capsuleReady(rec){
    return rec && typeof rec.capsuleName==='string' && rec.capsuleName && typeof rec.capsuleLetter==='string' && rec.capsuleLetter;
  }
  function persistCapsule(i, name, letter){
    var rec=loadWin()||{idx:i, at:new Date().toISOString()};
    rec.idx=i;
    rec.capsuleName=name;
    rec.capsuleLetter=letter;
    rec.capsuleAt=new Date().toISOString();
    saveWin(rec);
    return rec;
  }
  function showCapsulePreview(name, letter){
    var form=result.querySelector('[data-capsule]');
    var preview=result.querySelector('[data-cap-preview]');
    var canvas=result.querySelector('[data-cap-canvas]');
    var msg=result.querySelector('.sw-cap-msg');
    if(!preview||!canvas) return Promise.resolve();
    if(form) form.hidden=true;
    preview.hidden=false;
    if(msg) msg.textContent='دا نرسم بطاقتچ…';
    return drawCapsuleCard(canvas, name, letter).then(function(){
      canvas.setAttribute('aria-label','بطاقة كبسولة ٢٠٢٧ إلى '+name);
      if(msg) msg.textContent='';
    }).catch(function(){
      if(msg) msg.textContent='ما قدرت أرسم البطاقة هسه. جرّبي مرة ثانية.';
      if(form) form.hidden=false;
      preview.hidden=true;
    });
  }
  function bindCapsule(i, rec){
    rec=rec||{};
    var form=result.querySelector('[data-capsule]'); if(!form) return;
    var nameEl=form.querySelector('[name="capName"]');
    var letterEl=form.querySelector('[name="capLetter"]');
    var countEl=form.querySelector('[data-cap-count]');
    var go=form.querySelector('[type="submit"]');
    var msg=form.querySelector('.sw-cap-msg');
    var preview=result.querySelector('[data-cap-preview]');
    var dl=result.querySelector('[data-cap-dl]');
    var edit=result.querySelector('[data-cap-edit]');
    function say(t){ if(msg) msg.textContent=t||''; }
    function refreshCount(){
      if(countEl) countEl.textContent=ar(letterEl.value.length)+' / '+ar(CAP_LETTER_MAX);
    }
    function bad(el, t){
      nameEl.removeAttribute('aria-invalid'); letterEl.removeAttribute('aria-invalid');
      el.setAttribute('aria-invalid','true'); say(t); el.focus({preventScroll:true});
    }
    if(typeof rec.capsuleName==='string') nameEl.value=rec.capsuleName;
    if(typeof rec.capsuleLetter==='string') letterEl.value=rec.capsuleLetter;
    refreshCount();
    letterEl.addEventListener('input', refreshCount);
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var nm=nameEl.value.trim().replace(/\s+/g,' ');
      var lt=letterEl.value.trim().replace(/[ \t]+\n/g,'\n');
      if(nm.length<2) return bad(nameEl,'اكتبي اسمچ.');
      if(lt.length<2) return bad(letterEl,'اكتبي رسالتچ لنفسچ.');
      if(lt.length>CAP_LETTER_MAX) lt=lt.slice(0,CAP_LETTER_MAX);
      nameEl.removeAttribute('aria-invalid'); letterEl.removeAttribute('aria-invalid');
      go.disabled=true; say('دا نصمّم بطاقتچ…');
      persistCapsule(i, nm, lt);
      showCapsulePreview(nm, lt).then(function(){ go.disabled=false; });
    });
    if(dl) dl.addEventListener('click', function(){
      var canvas=result.querySelector('[data-cap-canvas]'); if(!canvas) return;
      dl.disabled=true;
      function done(){ dl.disabled=false; }
      function fallback(){
        try{
          var a=document.createElement('a');
          a.href=canvas.toDataURL('image/png');
          a.download='كبسولة-٢٠٢٧.png';
          a.click();
        }catch(_){}
        done();
      }
      if(canvas.toBlob){
        canvas.toBlob(function(blob){
          if(!blob) return fallback();
          var url=URL.createObjectURL(blob);
          var a=document.createElement('a');
          a.href=url; a.download='كبسولة-٢٠٢٧.png'; a.click();
          setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
          done();
        }, 'image/png');
      } else fallback();
    });
    if(edit) edit.addEventListener('click', function(){
      if(preview) preview.hidden=true;
      form.hidden=false;
      say('');
      nameEl.focus({preventScroll:true});
    });
    if(capsuleReady(rec)) showCapsulePreview(rec.capsuleName, rec.capsuleLetter);
  }
  function renderCapsule(i, rec){
    var p=PRIZES[i];
    rec=rec||{};
    result.innerHTML='<div class="sw-card sw-done win capsule" id="swCard" data-prize="'+i+'">'+
      '<div class="sw-k">هديتچ الفورية · خانة '+ar(i+1)+' من '+ar(N)+'</div>'+
      '<h3>'+esc(p.title)+'</h3><p class="sw-sub">'+esc(p.desc)+'</p>'+
      '<form class="sw-capsule" data-capsule novalidate>'+
        '<label class="sw-f"><span>اسمچ</span><input type="text" name="capName" autocomplete="given-name" maxlength="'+CAP_NAME_MAX+'" placeholder="مثلاً: سارة"></label>'+
        '<label class="sw-f"><span>رسالتچ لنفسچ في ٢٠٢٧</span>'+
          '<textarea name="capLetter" rows="4" maxlength="'+CAP_LETTER_MAX+'" placeholder="اكتبي لنفسچ شي تحبّين تتذكرينه بنهاية ٢٠٢٧..."></textarea>'+
          '<span class="sw-cap-count" data-cap-count>٠ / '+ar(CAP_LETTER_MAX)+'</span>'+
        '</label>'+
        '<button type="submit">صمّمي بطاقتچ</button>'+
        '<p class="sw-cap-msg" role="status" aria-live="polite"></p>'+
      '</form>'+
      '<div class="sw-cap-preview" data-cap-preview hidden>'+
        '<canvas data-cap-canvas width="1080" height="1350" role="img" aria-label="معاينة بطاقة كبسولة ٢٠٢٧"></canvas>'+
        '<div class="sw-cap-actions">'+
          '<button type="button" class="sw-cap-dl" data-cap-dl>حمّلي البطاقة (PNG)</button>'+
          '<button type="button" class="sw-cap-edit" data-cap-edit>عدّلي الرسالة</button>'+
        '</div>'+
      '</div></div>';
    bindCapsule(i, rec);
  }

  // saved: win record to restore (page reload); otherwise a new code is used
  function render(i, saved){
    var p=PRIZES[i];
    saved=saved||{};
    // only «گيم أوفر» lets her spin again
    var again=p.kind==='again'?'<button type="button" class="sw-again" data-again>فرّي مرة ثانية</button>':'';
    if(p.kind==='capsule'){
      renderCapsule(i, saved);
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

  window.BNDN_SPIN={spin:spin, under:slotUnderPointer, locked:function(){return locked;}, prizes:PRIZES.map(function(p){return p.title;}), drawCapsule:drawCapsuleCard};
})();
