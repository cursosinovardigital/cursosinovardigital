/* abre e fecha as categorias do topo: mouse, toque e teclado */
(function(){
  var ul=document.querySelector('.nav .mn');if(!ul)return;
  var its=[].slice.call(ul.querySelectorAll('li.tem')),larga=matchMedia('(min-width:1001px)'),mouse=matchMedia('(hover:hover) and (pointer:fine)'),t;
  function abre(li,x){its.forEach(function(o){var on=o===li&&x;o.classList.toggle('ab',on);o.querySelector('button').setAttribute('aria-expanded',on?'true':'false')})}
  its.forEach(function(li){
    var b=li.querySelector('button'),veio=0;
    li.addEventListener('mouseenter',function(){if(larga.matches&&mouse.matches){clearTimeout(t);if(!li.classList.contains('ab')){veio=Date.now();abre(li,true)}}});
    li.addEventListener('mouseleave',function(){if(larga.matches&&mouse.matches)t=setTimeout(function(){abre(li,false)},180)});
    b.addEventListener('click',function(){if(Date.now()-veio<350)return;abre(li,!li.classList.contains('ab'))});
    li.addEventListener('focusout',function(e){if(larga.matches&&e.relatedTarget&&!li.contains(e.relatedTarget))abre(li,false)});
  });
  ul.addEventListener('click',function(e){if(e.target.closest('a'))abre(null)});
  document.addEventListener('click',function(e){if(!ul.contains(e.target))abre(null)});
  document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var o=ul.querySelector('li.ab');if(o&&larga.matches){abre(null);o.querySelector('button').focus()}});
})();
