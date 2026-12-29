/* Meta Pixel da InfynixHub (site institucional). Não roda no checkout/portal: lá vale o Pixel de cada produtor. */
(function () {
  var ID = '1888398622184321';
  if (window.fbq) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  // idioma da página (pt-BR, en, es): permite separar públicos e conversões por idioma no Gerenciador
  var idioma = (document.documentElement.lang || 'pt-BR').toLowerCase().slice(0, 2);
  // páginas com link de download: sem coleta automática de cliques, para os links não saírem daqui
  if (window.InfxPixelSemAuto) fbq('set', 'autoConfig', false, ID);
  fbq('init', ID);
  fbq('track', 'PageView', { idioma: idioma });
  // clique no WhatsApp = contato (objetivo dos anúncios de conversa)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"],a[href*="api.whatsapp.com"],[data-wa]');
    if (a) fbq('track', 'Contact', { idioma: idioma, content_name: (a.textContent || '').trim().slice(0, 60) || 'WhatsApp' });
    var c = e.target.closest && e.target.closest('a[href*="login.html"]');
    if (c && /criar=1/.test(c.getAttribute('href') || '')) fbq('track', 'Lead', { idioma: idioma, content_name: 'Criar conta' });
  }, true);
})();
