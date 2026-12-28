// páginas de vendas dos e-books: afiliado, preço sempre igual ao do checkout, páginas ampliadas e barra do celular
(function(){
  var id=document.body.dataset.id,$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))},ref=new URLSearchParams(location.search).get('ref');
  if(ref)$('a[href*="pay.html?id="],a[href="/produtos/"]').forEach(function(a){var u=new URL(a.getAttribute('href'),location.href);u.searchParams.set('ref',ref);a.href=u.href});
  var K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uc2J1YXprcWZlaGt1ZGhsYWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNTI5OTgsImV4cCI6MjA5MzkyODk5OH0.ZypL6LHbPC_z971EDCTh6pVoA7g4qM6hWSWfWVO9a-M';
  fetch('https://onsbuazkqfehkudhladt.supabase.co/rest/v1/produtos?select=preco&id=eq.'+id,{headers:{apikey:K,Authorization:'Bearer '+K}}).then(function(r){return r.json()}).then(function(l){var v=l&&l[0]&&Number(l[0].preco);if(v)$('[data-preco]').forEach(function(e){e.textContent=v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})})}).catch(function(){});
  var d=document.getElementById('amp'),im=d.querySelector('img'),bs=$('.pgs button'),n=0;
  function ver(i){n=(i+bs.length)%bs.length;var o=bs[n].querySelector('img');im.src=o.src;im.alt=o.alt}
  bs.forEach(function(b,i){b.onclick=function(){ver(i);d.showModal()}});
  d.querySelector('.a').onclick=function(){ver(n-1)};d.querySelector('.p').onclick=function(){ver(n+1)};d.querySelector('.x').onclick=function(){d.close()};d.onclick=function(e){if(e.target===d)d.close()};
  var bar=document.querySelector('.bar'),of=document.querySelector('.of'),he=document.querySelector('.hero .bt');
  function b(){var o=of.getBoundingClientRect();bar.classList.toggle('on',he.getBoundingClientRect().bottom<0&&!(o.top<innerHeight*.8&&o.bottom>80))}
  addEventListener('scroll',b,{passive:true});b();
})();
