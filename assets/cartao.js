/* Cartão de produto da página inicial: o que vem dentro de cada material nosso.
   Código do produto: [português, inglês, espanhol]. Só escreva o que o arquivo entrega de verdade.
   Produto de outro produtor (ou sem lista aqui) mostra o tipo do produto. */
(function(){
  var n={en:1,es:2}[(document.documentElement.lang||'pt').slice(0,2)]||0;
  var D={
    'be590ea2-ddad-43e1-9261-717517e5197f':[['Guia em PDF, 44 páginas','Planilha pronta','3 casos resolvidos'],['44-page PDF guide','Ready-made spreadsheet','3 worked examples'],['Guía en PDF, 44 páginas','Hoja de cálculo lista','3 casos resueltos']],
    'db92afc9-c1f1-44da-8bb7-e93af5eb1522':[['E-book em PDF, 62 páginas','300 pedidos prontos','10 exemplos resolvidos'],['61-page PDF','300 numbered prompts','10 worked examples'],['E-book en PDF, 62 páginas','300 pedidos listos','10 ejemplos resueltos']],
    'fda0444b-4a4a-4d7f-ab64-d4a9b5ae077b':[['Guia em PDF, 76 páginas','240 frases com pronúncia','Página para ouvir as frases'],['76-page PDF guide','240 phrases with pronunciation','Page to listen to the phrases'],['Guía en PDF, 76 páginas','240 frases con pronunciación','Página para escuchar las frases']],
    '899fef14-cc74-4071-a461-afd0735ba8d5':[['E-book em PDF, 34 páginas','Protocolo Anti-Fogos de 14 dias','Áudio de fogos e som calmante'],['34-page illustrated PDF','14-day Fireworks Protocol','Fireworks audio and calming sound'],['E-book en PDF, 34 páginas','Protocolo de 14 días para fuegos','Audio de fuegos y sonido calmante']],
    'd202c283-c1af-4ab9-b22b-c41157a8c266':[['Guia em PDF, 65 páginas','Plano de 30 dias','Simulador de venda em planilha'],['65-page PDF guide','30-day plan','Sales simulator spreadsheet'],['Guía en PDF, 65 páginas','Plan de 30 días','Simulador de ventas en hoja de cálculo']],
    '61bfe48c-4bb3-4bcb-b3a9-188632f02db4':[['Planner em PDF, 92 páginas','12 meses e 53 semanas','Para imprimir ou usar no tablet'],['92-page PDF planner','12 months and 53 weeks','Print it or use it on a tablet'],['Planner en PDF, 92 páginas','12 meses y 53 semanas','Para imprimir o usar en la tableta']],
    'f6a20f71-74a4-4ebd-9b93-e739820a334e':[['Guia em PDF, 58 páginas','20 serviços passo a passo','Calculadora de preço em planilha'],['58-page PDF guide','20 services, step by step','Price calculator spreadsheet'],['Guía en PDF, 58 páginas','20 servicios paso a paso','Calculadora de precio en hoja de cálculo']]
  };
  var TIPO={curso:['Curso online','Online course','Curso en línea'],ebook:['E-book para baixar','E-book to download','E-book para descargar'],software:['Programa para baixar','Software to download','Programa para descargar'],mentoria:['Mentoria','Mentoring','Mentoría'],assinatura:['Assinatura','Subscription','Suscripción'],fisico:['Produto físico','Physical product','Producto físico']};
  window.InfxCartao={
    itens:function(p){var t=TIPO[String(p.tipo_produto||'').toLowerCase()];return D[p.id]?D[p.id][n]:t?[t[n]]:[]},
    traduz:function(p){return n===2&&window.InfxTR?InfxTR.prod(p):p}
  };
})();
