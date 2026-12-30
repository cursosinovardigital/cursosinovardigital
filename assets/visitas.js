// conta visitas por produto (página, checkout, começou a pagar). Vão só totais do dia: nada que identifique quem visitou.
(function(){
  var U='https://onsbuazkqfehkudhladt.supabase.co/rest/v1/rpc/conta_visita',K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uc2J1YXprcWZlaGt1ZGhsYWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNTI5OTgsImV4cCI6MjA5MzkyODk5OH0.ZypL6LHbPC_z971EDCTh6pVoA7g4qM6hWSWfWVO9a-M';
  var ok=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,vistos={};
  function le(s,c){try{return s.getItem(c)}catch(e){return null}}
  function poe(s,c,v){try{s.setItem(c,v)}catch(e){}}
  function ss(){try{return window.sessionStorage}catch(e){return null}}
  function ls(){try{return window.localStorage}catch(e){return null}}
  function rede(t){t=String(t||'').toLowerCase();
    return /youtu/.test(t)?'youtube':/instagram|^ig$/.test(t)?'instagram':/tiktok|musical_ly|bytedance/.test(t)?'tiktok':/facebook|^fb$|fban|fbav|fb\.com/.test(t)?'facebook':/whatsapp|wa\.me/.test(t)?'whatsapp':/google/.test(t)?'google':''}
  function origem(){
    var o=ss()&&le(ss(),'infx_origem');if(o)return o;
    var q=new URLSearchParams(location.search),h='';try{h=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
    var fora=h&&h!==location.hostname;
    o=rede(q.get('utm_source'))||(fora?rede(h):'')||rede((navigator.userAgent.match(/Instagram|musical_ly|BytedanceWebview|FBAN|FBAV|WhatsApp/i)||[])[0])||(q.get('utm_source')||fora?'outro':'direto');
    if(ss())poe(ss(),'infx_origem',o);return o}
  // uma vez por visita, produto e etapa; o dono do produto não entra na conta
  window.InfxVisita=function(id,etapa){
    id=String(id||'').toLowerCase();if(!ok.test(id)||navigator.webdriver||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return;
    if((le(ls()||{getItem:function(){}},'infx_meus')||'').indexOf(id)>=0)return;
    var c='infx_v_'+etapa+'_'+id;if(vistos[c]||ss()&&le(ss(),c))return;vistos[c]=1;if(ss())poe(ss(),c,'1');
    try{fetch(U,{method:'POST',keepalive:true,headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'},body:JSON.stringify({p_produto:id,p_etapa:etapa,p_origem:origem()})}).catch(function(){})}catch(e){}
  };
  origem();
  function inicio(){
    if(/\/pay(\.html)?$/.test(location.pathname)){InfxVisita(new URLSearchParams(location.search).get('id'),'checkout');return}
    var en=window.InfxEN&&InfxEN.todas&&InfxEN.todas[document.body.dataset.pt];
    if(en&&en.id){InfxVisita(en.id,'pagina');var m=document.getElementById('em');if(m)m.addEventListener('focus',function(){InfxVisita(en.id,'checkout')},{once:true});return}
    var n=0,t=setInterval(function(){var a=document.querySelector('a[href*="pay.html?id="]'),x=a&&a.getAttribute('href').match(/[?&]id=([0-9a-f-]{36})/i);if(x)InfxVisita(x[1],'pagina');if(x||++n>20)clearInterval(t)},500);
  }
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',inicio):inicio();
})();
