(function(){
'use strict';
var $ = BA.$;
async function boot(){
  if (!BA.ready) { $('state').textContent = 'المعرض قريباً 🤍'; return; }
  var r = await BA.call('gallery', {token: undefined});
  if (!r.ok) { $('state').textContent = BA.msg(r.why); return; }
  if (!r.items.length) { $('state').textContent = 'بعد ماكو أعمال منشورة. كوني أول وحدة 🤍'; return; }
  $('state').hidden = true;
  var G = $('grid');
  r.items.forEach(function(a){
    var el = document.createElement('figure'); el.className = 'art';
    el.innerHTML = '<div class="ph"></div><figcaption><b></b><span class="by"></span><p></p></figcaption>';
    el.querySelector('b').textContent = a.title; el.querySelector('.by').textContent = a.artist;
    var p = el.querySelector('p'); if (a.note) p.textContent = a.note; else p.remove();
    G.appendChild(el);
    BA.call('art_img', {id: a.id}).then(function(x){ if (x.ok) { var i = new Image(); i.alt = a.title; i.src = x.data; i.onload = function(){ el.querySelector('.ph').appendChild(i); el.classList.add('in'); }; } });
  });
}
boot();
})();
