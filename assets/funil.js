// painel "Caminho até a compra": totais por produto, do contador de visitas e das vendas aprovadas
(function(){
  var dias=7,vez=0,NOMES={youtube:'YouTube',instagram:'Instagram',tiktok:'TikTok',facebook:'Facebook',google:'Google',whatsapp:'WhatsApp',direto:'Link direto',outro:'Outros sites'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function dica(p){
    if(p.compras||p.pagina<30)return p.pagina<30&&!p.compras?'Ainda são poucas visitas para tirar conclusão.':'';
    if(p.checkout<p.pagina*.05)return 'As pessoas abrem a página, mas quase ninguém vai para o pagamento. Vale rever o texto e a oferta.';
    if(p.pagar<p.checkout*.2)return 'As pessoas chegam ao pagamento e param ali. Vale rever o preço e o que aparece no checkout.';
    return 'As pessoas começam a pagar, mas não concluem. Veja as vendas pendentes.'}
  function linha(n,v,antes,frase,topo){return '<div class="fn-et"><span>'+n+'</span><span class="fn-tr"><i style="width:'+(topo?Math.min(100,v/topo*100):0)+'%"></i></span><span class="fn-n">'+v.toLocaleString('pt-BR')+'</span><span class="fn-pc">'+(antes&&v<=antes?Math.round(v/antes*100)+'% '+frase:'')+'</span></div>'}
  window.carregarFunil=async function(){
    var el=document.getElementById('fn-lista'),eu=++vez;if(!el)return;
    try{
      var r=await window._sbFunil.rpc('meu_funil',{p_dias:dias});if(eu!==vez)return;if(r.error)throw r.error;
      var l=r.data||[];
      try{localStorage.setItem('infx_meus',l.map(function(p){return p.produto_id}).join(','))}catch(e){}
      l.forEach(function(p){['pagina','checkout','pagar','compras'].forEach(function(k){p[k]=Number(p[k])||0})});
      if(dias===7){var t=document.getElementById('fn-total');if(t)t.textContent=l.reduce(function(s,p){return s+p.pagina},0).toLocaleString('pt-BR')}
      var c=l.filter(function(p){return p.pagina+p.checkout+p.pagar+p.compras>0}).sort(function(a,b){return b.pagina+b.checkout-a.pagina-a.checkout});
      if(!c.length){el.innerHTML='<div class="fn-vazio">Nenhuma visita neste período. Assim que alguém abrir a página de um produto seu, ela aparece aqui.</div>';return}
      el.innerHTML=c.map(function(p){
        var topo=Math.max(p.pagina,p.checkout,p.pagar,p.compras),o=Object.entries(p.origens||{}).sort(function(a,b){return b[1]-a[1]}).map(function(x){return (NOMES[x[0]]||'Outros sites')+' '+Number(x[1]).toLocaleString('pt-BR')}).join(' · '),d=dica(p);
        return '<div class="fn-p"><div class="fn-nome">'+esc(p.nome)+'</div>'+linha('Abriram a página',p.pagina,0,'',topo)+linha('Foram ao pagamento',p.checkout,p.pagina,'da página',topo)+linha('Começaram a pagar',p.pagar,p.checkout,'do pagamento',topo)+linha('Compraram',p.compras,p.pagar,'de quem começou',topo)+(o?'<div class="fn-or">De onde vieram: '+o+'</div>':'')+(d?'<div class="fn-dica">'+d+'</div>':'')+'</div>'}).join('');
    }catch(e){if(eu===vez)el.innerHTML='<div class="fn-vazio">Não foi possível carregar agora. Toque em Atualizar para tentar de novo.</div>'}
  };
  document.querySelectorAll('.fn-dias button').forEach(function(b){b.onclick=function(){dias=+b.dataset.d;document.querySelectorAll('.fn-dias button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});carregarFunil()}});
  // guarda quais produtos são meus já na entrada, para as minhas visitas não contarem
  if(window._sbFunil)window._sbFunil.auth.onAuthStateChange(function(ev,s){if(s&&(ev==='INITIAL_SESSION'||ev==='SIGNED_IN'))setTimeout(carregarFunil,1500)});
})();
