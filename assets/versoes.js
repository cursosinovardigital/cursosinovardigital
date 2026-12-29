// Versões em inglês dos nossos produtos: um cartão só na vitrine, com link para a versão em inglês.
// Para ligar uma versão: cadastre o produto em dólar e cole o código dele em id. Sem id, o link não aparece no site publicado.
(function(){
  var V={
    'be590ea2-ddad-43e1-9261-717517e5197f':{id:'b3aaa888-4829-4abf-9642-7f38a25ee63b',u:'/en/money-under-control/',c:'/brand/capas/en/money-under-control.webp',p:17,n:"Money Under Control in 30 Days",d:"One short task a day to see your spending, deal with debt and start saving. With a ready-made spreadsheet."},
    'db92afc9-c1f1-44da-8bb7-e93af5eb1522':{id:'a2b6e98f-4c1b-4054-987d-2f3bb6a59f5d',u:'/en/300-ai-prompts/',c:'/brand/capas/en/300-ai-prompts.webp',p:17,n:"300 AI Prompts to Sell More",d:"Copy, fill in the brackets and paste into ChatGPT, Gemini or Claude: ads, Instagram, messages, emails and sales pages."},
    'f6a20f71-74a4-4ebd-9b93-e739820a334e':{id:'0518d99a-2e98-4a2d-8c6e-2f7f6dc7801a',u:'/en/extra-income-with-ai/',c:'/brand/capas/en/extra-income-with-ai.webp',p:17,n:"Extra Income with AI: 20 Services",d:"20 services you can offer using AI, each with steps, a ready-made prompt, a first message and the price math."},
    '61bfe48c-4bb3-4bcb-b3a9-188632f02db4':{id:'c368ff00-2113-4ba6-92cb-3cd8e4112cd8',u:'/en/goal-planner-2027/',c:'/brand/capas/en/goal-planner-2027.webp',p:17,n:"Goal Planner 2027",d:"From your year down to this Tuesday: goals, 12 months, 53 weeks and habits. To print or fill in on a tablet."},
    'd202c283-c1af-4ab9-b22b-c41157a8c266':{id:'4a8292e4-a8e1-46ec-a2d8-f503ccddb33f',u:'/en/new-economy-code/',c:'/brand/capas/en/new-economy-code.webp',p:17,n:"The New Economy Code",d:"Turn what you know into your first digital product: 7 decisions, a 30-day plan and a sales simulator."},
    '899fef14-cc74-4071-a461-afd0735ba8d5':{id:'fb04f223-c2c6-4bb3-9780-ea7ac65ca2fa',u:'/en/animal-x-ray/',c:'/brand/capas/en/animal-x-ray.webp',p:17,n:"The Animal X-Ray Manual",d:"Understand, train and calm your dog or cat without shouting. With a 14-day plan for fireworks season."}
  },local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),ing={};
  Object.keys(V).forEach(function(k){if(V[k].id)ing[V[k].id]=1});
  var T={pt:'Versão em inglês',en:'Portuguese version',es:'Versión en inglés'},L=(document.documentElement.lang||'pt').slice(0,2);
  window.InfxEN={todas:V,texto:T[L]||T.pt,
    de:function(id){var v=V[id];return v&&(v.id||local)?v:null},
    semRepetir:function(l){return (l||[]).filter(function(p){return !ing[p.id]})},
    link:function(id,cls){var v=this.de(id);if(!v)return '';var r=window.InfxRef;return '<a class="'+(cls||'ven')+'" hreflang="en" href="'+v.u+(r?'?ref='+r:'')+'">'+this.texto+'</a>'}};
  // nas páginas de venda em português: um link discreto embaixo do botão de compra
  addEventListener('DOMContentLoaded',function(){
    if(L!=='pt'||location.pathname.indexOf('/produtos/')!==0)return;
    var b=document.querySelector('.hero a[href*="pay.html?id="]');if(!b)return;
    var id=(b.getAttribute('href').match(/id=([0-9a-f-]{36})/)||[])[1],h=InfxEN.link(id,'ven-p'),d=document.querySelector('.hero .fa,.hero .microcopy');
    if(h&&d)d.insertAdjacentHTML('afterend','<p style="margin-top:14px;font-size:15.5px;font-weight:600">'+h.replace('class="ven-p"','style="display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:underline;text-underline-offset:4px"')+'</p>');
  });
})();
