/* Botão de menu no celular e tablet, para as páginas com <header class="nav"> */
(function(){
  var nav=document.querySelector('header.nav');if(!nav)return;
  var ul=nav.querySelector('ul'),dir=nav.querySelector('.nav-r');if(!ul||!dir)return;
  var li=function(a){var i=document.createElement('li');i.className='so-mb';i.appendChild(a);ul.appendChild(i)};
  var en=nav.querySelector('.nav-login,.nav-r .lg');
  if(en){var c=en.cloneNode(true);c.removeAttribute('class');li(c);c.addEventListener('click',function(e){if(en.getAttribute('href')==='#entrar'){e.preventDefault();en.click()}})}
  var nomes={'pt-BR':'Português',en:'English',es:'Español'};
  [].forEach.call(nav.querySelectorAll('.lang a:not([aria-current])'),function(a){var c=a.cloneNode(true);c.textContent=nomes[a.lang]||a.textContent;li(c)});
  var b=document.createElement('button');b.type='button';b.className='nav-mb';b.setAttribute('aria-label','Menu');b.setAttribute('aria-expanded','false');
  ul.id=ul.id||'menu-site';b.setAttribute('aria-controls',ul.id);
  var ico=function(x){b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="'+(x?'M6 6l12 12M18 6L6 18':'M4 7h16M4 12h16M4 17h16')+'"/></svg>'};
  var abre=function(x){nav.classList.toggle('aberto',x);b.setAttribute('aria-expanded',x?'true':'false');ico(x)};
  ico(false);dir.appendChild(b);
  b.addEventListener('click',function(){abre(!nav.classList.contains('aberto'))});
  ul.addEventListener('click',function(e){if(e.target.closest('a'))abre(false)});
  document.addEventListener('click',function(e){if(!nav.contains(e.target))abre(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('aberto')){abre(false);b.focus()}});
  addEventListener('resize',function(){if(getComputedStyle(b).display==='none')abre(false)});
})();
