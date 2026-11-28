/* مدة الانتظار بعد الضغط على الفقاعة قبل ما تنفجر. غيّريها من هنا فقط. */
var POP_DELAY_MS = 60000;
/* مسافة الحركة اللي بعدها تُعتبر سحب (مو ضغطة). أكبر من اهتزاز لمسة الموبايل. */
var TAP_SLOP_PX = 24;

/* فقاعات الشهادات: تطفو بهدوء، تنسحب باللمس أو الماوس، وتكمل بزخم ونابض ناعم.
   لا يوجد أي رسم لإصبع أو يد. */
(function(){
  function init(stage, opts){
    opts = opts || {};
    var shape = opts.shape || 'rect';              // 'rect' | 'circle'
    var items = [].slice.call(stage.querySelectorAll('.bw-bub'));
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = stage.clientWidth, H = 0, z = 10;
    var B = items.map(function(el, i){
      return {el: el, x:0, y:0, hx:0, hy:0, vx:0, vy:0, w:0, h:0, rot:0, drag:false,
              ph: Math.random()*6.28, f1: .5+Math.random()*.4, f2: .4+Math.random()*.4, amp: 4+Math.random()*3,
              tx:0, ty:0, lx:0, ly:0, lt:0, ox:0, oy:0, tilt: ((i%3)-1)*1.2,
              pop:0, dead:false, sc:1, popStart:0, sx:0, sy:0, st:0, mv:0, arm:false};
    });

    function size(){
      var len;
      B.forEach(function(b){
        len = b.el.textContent.replace(/\s+/g,' ').trim().length;
        if(shape==='circle'){
          var d = Math.min(W-16, Math.round(138 + len*0.78));
          b.el.style.width = b.el.style.height = d+'px';
        }else{
          b.el.style.width = Math.min(W-24, len>120 ? 288 : (len>70 ? 262 : 232))+'px';
        }
        b.w = b.el.offsetWidth; b.h = b.el.offsetHeight;
      });
    }
    function hit(a, x, y, w, h, gap){
      if(shape==='circle'){
        var dx = (a.x+a.w/2) - (x+w/2), dy = (a.y+a.h/2) - (y+h/2);
        var m = a.w/2 + w/2 + gap; return dx*dx+dy*dy < m*m;
      }
      return !(x+w+gap <= a.x || a.x+a.w+gap <= x || y+h+gap <= a.y || a.y+a.h+gap <= y);
    }
    function layout(){
      W = stage.clientWidth; size();
      var placed = [], y0 = 8;
      B.forEach(function(b, i){
        var side = (i%2===0);
        var jit = (i*37)%28;
        var x = side ? W - b.w - 6 - jit : 6 + jit;
        x = Math.max(4, Math.min(W-b.w-4, x));
        var y = y0;
        for(;;){
          var ok = true;
          for(var k=0;k<placed.length;k++){ if(hit(placed[k], x, y, b.w, b.h, 8)){ ok=false; break; } }
          if(ok) break; y += 6;
        }
        b.x = b.hx = x; b.y = b.hy = y; placed.push(b);
        y0 = y + 26;
        H = Math.max(H, y + b.h);
      });
      H += 40; stage.style.height = H+'px';
      draw(0);
    }

    function draw(t){
      B.forEach(function(b){
        if(b.dead) return;
        var fx = reduce||b.drag ? 0 : Math.sin(t*b.f1+b.ph)*b.amp;
        var fy = reduce||b.drag ? 0 : Math.cos(t*b.f2+b.ph*1.3)*b.amp*1.2;
        b.el.style.transform = 'translate3d('+(b.x+fx).toFixed(2)+'px,'+(b.y+fy).toFixed(2)+'px,0) rotate('+(b.rot+b.tilt*(b.drag?0:1)).toFixed(2)+'deg) scale('+(b.drag?1.04:b.sc).toFixed(3)+')';
      });
    }

    var vis = true;
    if('IntersectionObserver' in window){ new IntersectionObserver(function(en){ vis = en[0].isIntersecting; }, {rootMargin:'300px'}).observe(stage); }
    var last = performance.now();
    function frame(now){
      var dt = Math.min(.04, (now-last)/1000); last = now; var t = now/1000;
      if(!vis){ requestAnimationFrame(frame); return; }
      B.forEach(function(b){
        if(b.dead) return;
        if(b.pop===2){ var k=Math.min(1,(now-b.popStart)/320); b.sc = 1+.14*(1-Math.pow(1-k,3)); }
        if(b.drag){
          // يلحق الإصبع بنعومة (نابض)
          var px = b.x, py = b.y;
          b.x += (b.tx-b.x)*Math.min(1, dt*18); b.y += (b.ty-b.y)*Math.min(1, dt*18);
          var ivx = (b.x-px)/Math.max(dt,.001), ivy = (b.y-py)/Math.max(dt,.001);
          b.vx = b.vx*.6 + ivx*.4; b.vy = b.vy*.6 + ivy*.4;
        }else{
          b.vx += (b.hx-b.x)*0.10*dt; b.vy += (b.hy-b.y)*0.10*dt;   // شدّ ضعيف جداً نحو مكانها
          var f = Math.exp(-1.6*dt); b.vx *= f; b.vy *= f;
          b.x += b.vx*dt; b.y += b.vy*dt;
        }
        // جدران ناعمة
        if(b.x < 2){ b.x = 2; b.vx = Math.abs(b.vx)*.5; }
        if(b.x > W-b.w-2){ b.x = W-b.w-2; b.vx = -Math.abs(b.vx)*.5; }
        if(b.y < 2){ b.y = 2; b.vy = Math.abs(b.vy)*.5; }
        if(b.y > H-b.h-2){ b.y = H-b.h-2; b.vy = -Math.abs(b.vy)*.5; }
        var tr = Math.max(-7, Math.min(7, b.vx*0.012));
        b.rot += (tr-b.rot)*Math.min(1, dt*6);
      });
      // تصادم ناعم بين الفقاعات
      for(var i=0;i<B.length;i++) for(var j=i+1;j<B.length;j++){
        var a=B[i], c=B[j], pa, pc;
        if(a.dead||c.dead||a.pop===2||c.pop===2) continue;
        pa = a.drag?0:(c.drag?1:.5); pc = c.drag?0:(a.drag?1:.5);
        if(a.drag && c.drag) continue;
        var ox, oy, nx, ny;
        if(shape==='circle'){
          var dx=(c.x+c.w/2)-(a.x+a.w/2), dy=(c.y+c.h/2)-(a.y+a.h/2), d=Math.sqrt(dx*dx+dy*dy)||1, m=a.w/2+c.w/2+4;
          if(d>=m) continue; nx=dx/d; ny=dy/d; ox=oy=(m-d);
          var push=(m-d)*.35;
          a.x-=nx*push*pa*2; a.y-=ny*push*pa*2; c.x+=nx*push*pc*2; c.y+=ny*push*pc*2;
          a.vx-=nx*push*pa*3; a.vy-=ny*push*pa*3; c.vx+=nx*push*pc*3; c.vy+=ny*push*pc*3;
        }else{
          var ovx=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x)+4, ovy=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y)+4;
          if(ovx<=0||ovy<=0) continue;
          if(ovx<ovy){ var s=(a.x+a.w/2<c.x+c.w/2)?1:-1; var p=ovx*.3;
            a.x-=s*p*pa*2; c.x+=s*p*pc*2; a.vx-=s*p*pa*3; c.vx+=s*p*pc*3; }
          else{ var s2=(a.y+a.h/2<c.y+c.h/2)?1:-1; var p2=ovy*.3;
            a.y-=s2*p2*pa*2; c.y+=s2*p2*pc*2; a.vy-=s2*p2*pa*3; c.vy+=s2*p2*pc*3; }
        }
      }
      draw(t);
      requestAnimationFrame(frame);
    }

    /* —— الانفجار الناعم: لمعة خفيفة ثم قطرات صغيرة تتبدد —— */
    function schedulePop(b){
      if(b.pop!==0) return;
      b.pop = 1;
      var delay = Math.max(0, POP_DELAY_MS), lead = Math.min(1400, delay*.5);
      b.t1 = setTimeout(function(){ if(!b.dead) b.el.classList.add('bw-shimmer'); }, delay-lead);
      b.t2 = setTimeout(function(){ burst(b); }, delay);
    }
    function cancelArm(b){
      if(b.pop!==1 || !b.arm) return;
      b.arm = false; b.pop = 0;
      if(b.t1) clearTimeout(b.t1);
      if(b.t2) clearTimeout(b.t2);
      b.el.classList.remove('bw-shimmer');
    }
    function burst(b){
      if(b.pop===2||b.dead) return;
      b.pop = 2; b.popStart = performance.now(); b.drag = false;
      b.el.classList.remove('bw-shimmer'); b.el.classList.add('bw-popping');
      var cx = b.x + b.w/2, cy = b.y + b.h/2, r = Math.min(b.w,b.h)/2, n = 18;
      for(var k=0;k<n;k++){
        var d = document.createElement('i'); d.className = 'bw-drop';
        var sz = 4 + Math.random()*6, ang = (k/n)*6.283 + Math.random()*.4, dist = r*(.75 + Math.random()*.7);
        d.style.cssText = 'width:'+sz+'px;height:'+sz+'px;left:'+(cx-sz/2)+'px;top:'+(cy-sz/2)+'px';
        stage.appendChild(d);
        var dx = Math.cos(ang)*dist, dy = Math.sin(ang)*dist + 14 + Math.random()*16;
        if(d.animate && !reduce){
          var an = d.animate([{transform:'translate(0,0) scale(1)',opacity:.95},{transform:'translate('+(dx*.7)+'px,'+(dy*.6)+'px) scale(.9)',opacity:.8,offset:.45},{transform:'translate('+dx+'px,'+dy+'px) scale(.25)',opacity:0}],{duration:750+Math.random()*450,easing:'cubic-bezier(.15,.7,.3,1)',fill:'forwards'});
          an.onfinish = (function(el){ return function(){ el.remove(); }; })(d);
        }else{ setTimeout((function(el){ return function(){ el.remove(); }; })(d), 400); }
      }
      setTimeout(function(){ b.dead = true; b.el.style.display = 'none'; }, 380);
    }

    B.forEach(function(b){
      var el = b.el, pid = null, offx=0, offy=0;
      el.addEventListener('pointerdown', function(e){
        if(pid!==null || b.pop===2) return;
        pid = e.pointerId; try{ el.setPointerCapture(pid); }catch(_){}
        var r = stage.getBoundingClientRect();
        offx = e.clientX - r.left - b.x; offy = e.clientY - r.top - b.y;
        b.sx = e.clientX; b.sy = e.clientY; b.st = performance.now(); b.mv = 0;
        b.tx = b.x; b.ty = b.y; b.drag = true; b.vx = b.vy = 0;
        el.style.zIndex = ++z; el.classList.add('bw-is-drag'); e.preventDefault();
        if(b.pop===0){ b.arm = true; schedulePop(b); }
      });
      el.addEventListener('pointermove', function(e){
        if(e.pointerId!==pid) return;
        b.mv = Math.max(b.mv, Math.hypot(e.clientX-b.sx, e.clientY-b.sy));
        if(b.mv >= TAP_SLOP_PX) cancelArm(b);
        var r = stage.getBoundingClientRect();
        b.tx = Math.max(2, Math.min(W-b.w-2, e.clientX - r.left - offx));
        b.ty = Math.max(2, Math.min(H-b.h-2, e.clientY - r.top - offy));
      });
      function end(e){
        if(e.pointerId!==pid) return;
        pid = null; b.drag = false; el.classList.remove('bw-is-drag');
        if(b.mv >= TAP_SLOP_PX) cancelArm(b);
        b.arm = false;   // الضغطة ثبتت العدّ؛ سحب لاحق ما يلغيه
        var m = 1500; b.vx = Math.max(-m, Math.min(m, b.vx)); b.vy = Math.max(-m, Math.min(m, b.vy));
        b.hx = Math.max(2,Math.min(W-b.w-2,b.x+b.vx*.6)); b.hy = Math.max(2,Math.min(H-b.h-2,b.y+b.vy*.6));
      }
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('lostpointercapture', function(e){ if(pid!==null) end(e); });
    });

    var rt; window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ if(stage.clientWidth!==W) layout(); }, 150); });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function(){ layout(); requestAnimationFrame(function(n){ last=n; frame(n); }); });
    window.__bubbles = B;
  }
  window.BndnBubbles = { init: init };
})();
