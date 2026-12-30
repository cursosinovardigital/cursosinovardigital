// link de afiliado: guarda quem indicou (?ref=) por 30 dias neste navegador. Vale o último link clicado.
// O ref pode ser o nome do afiliado (ref=victor) ou o código antigo. InfxRef: o que vai nos links. InfxRefId(): o código, para registrar a venda.
(function(){
  var C='infx_ref',P='infx_ref_p',D=30*864e5,ok=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,nome=/^[a-z0-9]+(-[a-z0-9]+)*$/;
  var U='https://onsbuazkqfehkudhladt.supabase.co/rest/v1/rpc/afiliado_do_link',K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uc2J1YXprcWZlaGt1ZGhsYWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNTI5OTgsImV4cCI6MjA5MzkyODk5OH0.ZypL6LHbPC_z971EDCTh6pVoA7g4qM6hWSWfWVO9a-M';
  function le(c){try{var g=JSON.parse(localStorage.getItem(c)||'null');if(g&&g.r&&Date.now()-g.t<D&&g.t<=Date.now()+6e4)return g;if(g)localStorage.removeItem(c)}catch(e){}return null}
  function poe(c,g){try{g?localStorage.setItem(c,JSON.stringify(g)):localStorage.removeItem(c)}catch(e){}}
  function ler(){var g=le(C);return g&&ok.test(g.r)?g.r:null}
  function guarda(x,t){poe(C,{r:x,t:t||Date.now()});poe(P)}
  var r=(new URLSearchParams(location.search).get('ref')||'').trim(),n=null;
  if(ok.test(r))guarda(r);
  else{r=r.toLowerCase();n=r.length>=3&&r.length<=30&&nome.test(r)?{r:r,t:Date.now()}:null;if(n)poe(P,n);else n=le(P)}
  window.InfxRef=n?n.r:ler();
  // o nome só passa a valer depois de confirmado; nome que não existe não apaga a indicação anterior
  var pronto=!n?Promise.resolve(ler()):fetch(U,{method:'POST',headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'},body:JSON.stringify({p_nome:n.r})}).then(function(x){if(!x.ok)throw 0;return x.json()}).then(function(id){if(ok.test(id||''))guarda(id,n.t);else{poe(P);window.InfxRef=ler()}return ler()}).catch(function(){return ler()});
  window.InfxRefId=function(){return Promise.race([pronto,new Promise(function(f){setTimeout(function(){f(ler())},5000)})])};
  window.InfxGuardaRef=function(x){if(ok.test(x||'')){guarda(x);window.InfxRef=x;pronto=Promise.resolve(x)}};
})();
