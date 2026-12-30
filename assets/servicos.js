/* Páginas de serviço: um vídeo por vez e a conversa de exemplo */
(function(){
  var vs=[].slice.call(document.querySelectorAll('.vv video'));
  vs.forEach(function(v){v.addEventListener('play',function(){vs.forEach(function(o){if(o!==v)o.pause()})})});
  var bs=[].slice.call(document.querySelectorAll('.cv-esc button')),cs=[].slice.call(document.querySelectorAll('.cv-conv'));
  bs.forEach(function(b,i){b.addEventListener('click',function(){bs.forEach(function(x,j){x.setAttribute('aria-pressed',i===j?'true':'false')});cs.forEach(function(c,j){c.hidden=i!==j;c.classList.remove('ok')})})});
  cs.forEach(function(c){var b=c.querySelector('.apr button');if(b)b.addEventListener('click',function(){c.classList.add('ok')})});
})();
