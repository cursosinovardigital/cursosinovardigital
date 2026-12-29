// link de afiliado: guarda o código (?ref=) por 30 dias neste navegador. Vale o último link clicado.
(function(){
  var C='infx_ref',D=30*864e5,ok=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function ler(){try{var g=JSON.parse(localStorage.getItem(C)||'null');if(g&&ok.test(g.r)&&Date.now()-g.t<D&&g.t<=Date.now()+6e4)return g.r;if(g)localStorage.removeItem(C)}catch(e){}return null}
  var r=new URLSearchParams(location.search).get('ref');
  if(r&&ok.test(r)){try{localStorage.setItem(C,JSON.stringify({r:r,t:Date.now()}))}catch(e){}}else r=null;
  window.InfxRef=r||ler();
  window.InfxGuardaRef=function(x){if(ok.test(x||'')){try{localStorage.setItem(C,JSON.stringify({r:x,t:Date.now()}))}catch(e){}window.InfxRef=x}};
})();
