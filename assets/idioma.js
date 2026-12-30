/* Idioma das telas da conta (login, minhas compras e área do aluno): português, inglês e espanhol.
   O idioma vem do endereço (?lang=en) ou da página de volta. Sem nada, português.
   Uso: InfxLng.junta([[pt,en,es],...]); InfxLng.t('texto'); InfxLng.pagina() troca o que já está escrito na tela. */
(function(){
  var q=new URLSearchParams(location.search),v=q.get('volta')||'',m=(q.get('lang')||'').match(/^(en|es)$/)||(q.get('lang')?null:v.match(/^(en|es)\//)||v.match(/[?&]lang=(en|es)\b/));
  var g=m?m[1]:'pt',n={pt:0,en:1,es:2}[g],D={};
  if(n)document.documentElement.lang=g;
  function t(s){var x=D[s];return n&&x?x[n]:s}
  // coloca o idioma num endereço nosso, sem mexer no resto
  function com(u,l){l=l||g;u=u.replace(/([?&])lang=(pt|en|es)(&|$)/,function(_,a,b,c){return c?a:''});return l==='pt'?u:u+(u.indexOf('?')<0?'?':'&')+'lang='+l}
  window.InfxLng={g:g,t:t,com:com,pedido:q.has('lang'),data:{pt:'pt-BR',en:'en-US',es:'es'}[g],
    junta:function(l){l.forEach(function(x){D[x[0]]=x})},
    // troca os textos conhecidos dentro de um pedaço da tela
    troca:function(raiz){
        if(!n)return;
        var w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())if(!/^(SCRIPT|STYLE)$/.test(w.currentNode.parentNode.tagName))a.push(w.currentNode);
        a.forEach(function(x){var k=x.nodeValue.trim();if(k&&D[k])x.nodeValue=x.nodeValue.replace(k,function(){return D[k][n]})});
        raiz.querySelectorAll('[placeholder],[title],[aria-label]').forEach(function(e){['placeholder','title','aria-label'].forEach(function(k){var s=e.getAttribute(k);if(s&&D[s])e.setAttribute(k,D[s][n])})});
    },
    pagina:function(){
      if(n){
        document.title=t(document.title);
        this.troca(document.body);
      }
      // seletor de idioma
      document.querySelectorAll('[data-lng]').forEach(function(e){
        e.className='lng';e.setAttribute('role','navigation');e.setAttribute('aria-label',{pt:'Idioma',en:'Language',es:'Idioma'}[g]);
        ['pt','en','es'].forEach(function(l){var x=document.createElement('a'),p=new URLSearchParams(location.search),vo=p.get('volta');p.set('lang',l);if(vo&&!/^(en|es)\//.test(vo))p.set('volta',com(vo,l));
          x.href=location.pathname+'?'+p;x.textContent=l.toUpperCase();x.lang=l;if(l===g)x.setAttribute('aria-current','true');e.append(x)});
      });
    }};
})();
