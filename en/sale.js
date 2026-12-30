// páginas de venda em inglês: ampliar páginas, barra do celular e compra em dólar pela Stripe
(function(){
  var $=function(s){return [].slice.call(document.querySelectorAll(s))},g=function(i){return document.getElementById(i)};
  var d=g('amp'),im=d.querySelector('img'),bs=$('.pgs button'),n=0;
  function ver(i){n=(i+bs.length)%bs.length;var o=bs[n].querySelector('img');im.src=o.src;im.alt=o.alt}
  bs.forEach(function(b,i){b.onclick=function(){ver(i);d.showModal()}});
  d.querySelector('.a').onclick=function(){ver(n-1)};d.querySelector('.p').onclick=function(){ver(n+1)};d.querySelector('.x').onclick=function(){d.close()};d.onclick=function(e){if(e.target===d)d.close()};
  var bar=document.querySelector('.bar'),of=g('buy'),he=document.querySelector('.hero .bt');
  function b(){var o=of.getBoundingClientRect();bar.classList.toggle('on',he.getBoundingClientRect().bottom<0&&!(o.top<innerHeight*.8&&o.bottom>80))}
  addEventListener('scroll',b,{passive:true});b();
  var v=(window.InfxEN&&InfxEN.todas[document.body.dataset.pt])||{},f=g('f'),em=g('em'),er=g('er'),go=g('go'),t=go.textContent,K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uc2J1YXprcWZlaGt1ZGhsYWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNTI5OTgsImV4cCI6MjA5MzkyODk5OH0.ZypL6LHbPC_z971EDCTh6pVoA7g4qM6hWSWfWVO9a-M';
  // Meta: quem viu o produto e quem foi pagar (a compra é registrada em /en/thanks.html)
  function meta(ev,x){if(!window.fbq||!v.id)return;var o={content_ids:[v.id],content_name:v.n,content_type:'product',value:v.p,currency:'USD'};if(x)o.num_items=1;fbq('track',ev,o)}
  addEventListener('DOMContentLoaded',function(){meta('ViewContent')});
  // no celular, os botões de compra levam direto ao formulário, e não ao começo da lista
  var cx=of.querySelector('.cx');
  function ir(){cx.style.scrollMarginTop='16px';cx.scrollIntoView({block:'start'})}
  $('a[href="#buy"]').forEach(function(a){a.addEventListener('click',function(e){if(innerWidth<=860){e.preventDefault();ir()}})});
  if(location.hash==='#buy'&&innerWidth<=860)addEventListener('load',ir);
  // ao tocar no e-mail, já deixa a conexão com o pagamento pronta
  em.addEventListener('focus',function(){['https://checkout.stripe.com','https://js.stripe.com'].forEach(function(u){var l=document.createElement('link');l.rel='preconnect';l.href=u;document.head.appendChild(l)});fetch('https://onsbuazkqfehkudhladt.supabase.co/functions/v1/stripe-checkout',{method:'OPTIONS'}).catch(function(){})},{once:true});
  f.onsubmit=function(e){
    e.preventDefault();er.textContent='';var m=em.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)){er.textContent='Please enter a valid email. Your receipt goes there.';em.focus();return}
    if(!v.id){er.textContent='Sales in dollars open soon. Nothing was charged.';return}
    meta('InitiateCheckout',1);try{InfxVisita(v.id,'pagar')}catch(e){}
    go.disabled=true;go.textContent='Opening secure payment…';
    InfxRefId().then(function(af){return fetch('https://onsbuazkqfehkudhladt.supabase.co/functions/v1/stripe-checkout',{method:'POST',headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},body:JSON.stringify({produto_id:v.id,email:m,afiliado_id:af||null,retorno_url:location.origin+'/en/thanks.html?b='+v.u.split('/')[2]})})})
    .then(function(r){return r.json().then(function(j){if(!r.ok||!j.url)throw 0;location.href=j.url})})
    .catch(function(){er.textContent='The payment page didn’t open. Nothing was charged. Please try again in a minute.';go.disabled=false;go.textContent=t});
  };
})();
