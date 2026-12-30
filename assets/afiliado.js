const sb=supabase.createClient('https://onsbuazkqfehkudhladt.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uc2J1YXprcWZlaGt1ZGhsYWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNTI5OTgsImV4cCI6MjA5MzkyODk5OH0.ZypL6LHbPC_z971EDCTh6pVoA7g4qM6hWSWfWVO9a-M');
const t=InfxLng.t,G=InfxLng.g,PT=G==='pt',com=InfxLng.com,tr=e=>InfxLng.troca(e),fr=(s,o)=>t(s).replace(/\{(\w)\}/g,(m,k)=>o[k]);
const $=i=>document.getElementById(i),BASE=location.origin+'/',pid=new URLSearchParams(location.search).get('p')||'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const din=(v,m)=>Number(v||0).toLocaleString(PT||G==='es'&&(m||'BRL').toUpperCase()==='BRL'?'pt-BR':InfxLng.data,{style:'currency',currency:(m||'BRL').toUpperCase()});
// mesma conta feita no servidor quando a venda é registrada
const ganho=p=>{const v=Number(p.preco||0),t=Math.min(v,Math.round((v*.079+1)*100)/100);return Math.max(0,Math.round((v-t)*Number(p.comissao_afiliado||0))/100)};
let eu=null,nome=null,meus=new Set(),L=[],MAT={};
const pag=p=>com('/divulgar.html?p='+encodeURIComponent(p.id));
const usd=p=>String(p.moeda||'BRL').toUpperCase()==='USD';
const dono=p=>eu&&p.produtor_id===eu.id;
function links(p){
  // o link leva o nome do afiliado (?ref=victor); o código só entra se o nome não puder ser carregado
  const r=!eu||dono(p)?'':nome||eu.id;let v;
  try{v=new URL(p.url_pagina||'x:',BASE);if(!p.url_pagina||v.origin!==location.origin)throw 0}catch(e){v=new URL(p.link_nome?'produto?p='+p.link_nome:'produto.html?id='+p.id,BASE)}
  // produtos da casa têm endereço de pagamento com o nome: /checkout/nome-do-produto/
  const cs=(p.url_pagina||'').match(/^produtos\/([a-z0-9-]+)\/$/),c=new URL(cs?'checkout/'+cs[1]+'/':p.link_nome?'checkout/?p='+p.link_nome:'pay.html?id='+p.id,BASE);if(usd(p)&&p.url_pagina){c.href=v.href;c.hash='buy'} // em dólar, o pagamento fica na própria página do produto
  const pub=v.href;if(r){v.searchParams.set('ref',r);c.searchParams.set('ref',r)}
  return{v:v.href,c:c.href,pub};
}
const txt=(x,p,l)=>x.replaceAll('{link}',l.v).replaceAll('{preco}',usd(p)?'$'+Number(p.preco):Number(p.preco||0).toLocaleString('pt-BR',{style:'currency',currency:(p.moeda||'BRL').toUpperCase()}));
function partes(p){
  const l=links(p),m=MAT[p.id],A=[['post','Post'],['por-dentro','Por dentro'],['story','Story'],['capa','Capa']];
  const wa='https://wa.me/?text='+encodeURIComponent(m?txt(m.wa,p,l):p.nome+'\n'+l.v);
  const links_=`<div><h4>Link da página de vendas</h4><p>${dono(p)?'Este produto é seu: a venda não gera comissão, porque o valor já fica com você.':'Use este na maioria das vezes. A pessoa conhece o produto antes de pagar.'}</p><div class="lk"><input readonly value="${esc(l.v)}" aria-label="Link da página de vendas"><button class="bt p" type="button" data-copia="${esc(l.v)}">Copiar link</button><a class="bt" href="${esc(wa)}" target="_blank" rel="noopener">Enviar no WhatsApp</a></div></div>
  <div><h4>Link direto para o pagamento</h4><p>Para quem já decidiu comprar.</p><div class="lk s"><input readonly value="${esc(l.c)}" aria-label="Link direto para o pagamento"><button class="bt" type="button" data-copia="${esc(l.c)}">Copiar link</button></div></div>
  ${nome&&!dono(p)?`<form id="fnome"><h4>Seu nome no link</h4><p>É o que aparece no fim dos seus links. Use letras, números e hífen, de 3 a 30 caracteres. Os links que você já enviou continuam valendo.</p><div class="lk s"><input name="n" value="${esc(nome)}" maxlength="30" autocapitalize="none" autocomplete="off" spellcheck="false" aria-label="Seu nome no link"><button class="bt">Salvar nome</button></div><p class="msg" id="mnome" aria-live="polite" style="margin-top:10px"></p></form>`:''}
  <div><h4>Usar o seu próprio domínio</h4><p>Se quiser, compre um domínio só seu, como seudominio.com.br, e faça ele abrir o seu link. É opcional, e o domínio é pago direto à empresa que vende.</p><ol class="pas"><li>Compre o domínio na empresa que preferir.</li><li>No painel dela, procure por Redirecionamento ou Encaminhamento de domínio.</li><li>Cole como destino o link da página de vendas que está aqui em cima e salve.</li><li>Abra o seu domínio em outro aparelho e veja se o produto aparece. Pode levar algumas horas para começar a funcionar.</li></ol></div>`;
  const material=`${m?`<div><h4>Para quem indicar</h4><p>${esc(m.quem)}</p></div>
  <div><h4>Imagens</h4><p>${m.imgs?'Baixe e use junto com os textos.':'No story, coloque a figurinha de link no espaço livre de baixo. As imagens não mostram o preço, porque ele pode mudar.'}</p><div class="arts">${(m.imgs||A).map(a=>m.imgs?`<figure><div class="q"><img src="${a[0]}" alt="${esc(p.nome)}" loading="lazy"></div><a class="bt" href="${a[0]}" download>${t(a[1])}</a></figure>`:`<figure><div class="q"><img src="${m.pasta+a[0]}.jpg" alt="${fr('{a} de {b}',{a:t(a[1]),b:esc(p.nome)})}" loading="lazy"></div><a class="bt" href="${m.pasta+a[0]}.jpg" download="${m.arq}-${a[0]}.jpg">Baixar ${a[1].toLowerCase()}</a></figure>`).join('')}</div></div>
  <div><h4>Textos</h4><p>Mude com as suas palavras. O aviso de comissão precisa continuar no texto.</p>${usd(p)?(G==='en'?'':'<p>O produto é em inglês, então os textos prontos também são.</p>'):PT?'':'<p>O produto é em português, então os textos prontos também são.</p>'}<div class="tx"><div><b>WhatsApp</b><p>${esc(txt(m.wa,p,l))}</p><button class="bt" type="button" data-copia="${esc(txt(m.wa,p,l))}">Copiar texto</button></div><div><b>Legenda para o Instagram</b><p>${esc(txt(m.ig,p,l))}</p><button class="bt" type="button" data-copia="${esc(txt(m.ig,p,l))}">Copiar legenda</button></div><div><b>Sequência de stories</b><ol>${m.st.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><button class="bt" type="button" data-copia="${esc(m.st.join('\n\n'))}">Copiar sequência</button></div><div><b>Não prometa</b><ul class="li">${m.nao.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div></div></div>`:'<div><h4>Material</h4><p>O dono deste produto ainda não enviou imagens nem textos. Use a página de vendas como base.</p></div>'}`;
  return{links:links_,material};
}
// ferramentas que medem o pagamento e as landing pages quando a pessoa chega pelo link do afiliado
const FER=[['meta_pixel','Meta Pixel','Mostra quais anúncios do Instagram e do Facebook trazem vendas.'],['google_analytics','Google Analytics','Mostra as visitas, os pagamentos iniciados e as compras.'],['google_ads','Google Ads','Registra cada compra como conversão nas suas campanhas.']];
function ferramentas(p,lig){
  return `<div><h4>Ferramentas</h4><p>${dono(p)?'Elas medem o pagamento e as landing pages dos seus produtos.':'Quando a pessoa chega pelo seu link, a sua ferramenta mede o pagamento deste produto. Nas suas landing pages, ela mede também as visitas.'} Você conecta uma vez e vale para todos os produtos que divulga.</p><div class="fer">${FER.map(([k,n,t])=>`<div><div><b>${n}</b><p>${t}</p></div><span class="sit${lig.has(k)?' on':''}">${lig.has(k)?'Conectado':'Não conectado'}</span><a class="bt${lig.has(k)?'':' p'}" href="/portal.html?aba=apps&app=${k}" aria-label="${lig.has(k)?'Configurar':'Conectar'} ${n}">${lig.has(k)?'Configurar':'Conectar'}</a></div>`).join('')}</div></div>
  <div><h4>Como conectar</h4><ol class="pas"><li>Copie o código na sua ferramenta. O botão Conectar mostra onde ele fica.</li><li>Cole no painel, em Apps e Integrações, e salve.</li><li>Abra o seu link em outro aparelho e confira se a visita ao pagamento apareceu na ferramenta.</li></ol></div>`;
}
function landing(p,pgs){
  return `<div><h4>Sua landing page</h4><p>Crie uma página sua para divulgar este produto, sem programar. Ela já vem com capa, preço, garantia e perguntas. ${dono(p)?'':'Os botões levam ao pagamento com o seu código, e o aviso de comissão fica no rodapé.'}</p><a class="bt p" href="/paginas.html?nova=1&produto=${p.id}">Criar landing page</a></div>
  ${pgs.length?`<div><h4>Suas páginas deste produto</h4><div class="fer">${pgs.map(g=>{const u=BASE+'p/?s='+g.slug;return `<div><div><b>${esc(g.titulo)}</b><p>${g.visitas||0} ${g.visitas===1?'visita':'visitas'}</p></div><span class="sit${g.publicada?' on':''}">${g.publicada?'No ar':'Rascunho'}</span><span class="dois">${g.publicada?`<button class="bt" type="button" data-copia="${esc(u)}">Copiar link</button>`:''}<a class="bt" href="/paginas.html?editar=${g.id}">Editar</a></span></div>`}).join('')}</div></div>`:''}`;
}

let tm;function avisa(x){$('av').textContent=t(x);$('av').classList.add('on');clearTimeout(tm);tm=setTimeout(()=>$('av').classList.remove('on'),2200)}
async function copia(c){try{await navigator.clipboard.writeText(c)}catch(e){const x=document.createElement('textarea');x.value=c;x.style.cssText='position:fixed;opacity:0';document.body.append(x);x.select();const k=document.execCommand('copy');x.remove();if(!k)return avisa('Não deu para copiar. Selecione o texto e copie.')}avisa('Copiado')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.copia!==undefined)copia(b.dataset.copia)});
document.addEventListener('focusin',e=>{if(e.target.matches('.lk input'))e.target.select()});
const ST={approved:'Aprovada',paga:'Aprovada',pago:'Aprovada',aprovada:'Aprovada',aprovado:'Aprovada',pending:'Aguardando pagamento',pendente:'Aguardando pagamento',in_process:'Em análise',refunded:'Reembolsada',charged_back:'Contestada',cancelled:'Cancelada',rejected:'Recusada'};
const vz=x=>`<p class="vz">${t(x)}</p>`;
async function conta(){
  const {data:{session}}=await sb.auth.getSession();eu=session?.user||null;
  if(eu){try{const r=await sb.rpc('meu_link');nome=(r.data&&r.data.nome)||null}catch(e){}}
  if(eu){$('bConta').textContent=t('Meu painel');$('bConta').href='/portal.html';const v=document.querySelector('.volta');if(v&&PT){v.href='/portal.html?aba=afiliado';v.textContent='← Produtos que divulgo'}}
}
async function tabela(produto){
  // só data, produto, situação e comissão: o afiliado não recebe dados do comprador
  const q=sb.rpc('minhas_comissoes',produto?{p_produto:produto}:{});
  const v=await q.order('created_at',{ascending:false}).limit(50),l=v.data||[];
  $('tv').innerHTML=v.error?vz('Não foi possível carregar as vendas agora. Atualize a página em instantes.'):l.length?`<table><thead><tr><th>Data</th>${produto?'':'<th>Produto</th>'}<th>Situação</th><th>Comissão</th></tr></thead><tbody>${l.map(x=>`<tr><td>${new Date(x.created_at).toLocaleDateString(InfxLng.data)}</td>${produto?'':`<td>${esc((L.find(p=>p.id===x.produto_id)||{}).nome||'Produto')}</td>`}<td>${esc(ST[String(x.status||'').toLowerCase()]||x.status||'-')}</td><td>${din(x.comissao_afiliado,x.moeda)}</td></tr>`).join('')}</tbody></table>`:vz('Ainda não há vendas pelo seu link. Quando alguém comprar, a venda aparece aqui.');tr($('tv'));
}
const CAMPOS='id,nome,preco,moeda,capa_url,url_pagina,comissao_afiliado,produtor_id,tipo_produto,descricao_vitrine,descricao,link_nome',vale=p=>p&&Number(p.comissao_afiliado)>0&&String(p.tipo_produto||'').toLowerCase()!=='servico'&&!/^\s*teste\b/i.test(p.nome||'');
// lista: cada produto abre a página dele
function item(p){
  const tem=meus.has(p.id)||dono(p);
  return `<article class="pr"><div class="cab"><div class="im">${p.capa_url?`<img src="${esc(p.capa_url)}" alt="" loading="lazy">`:''}</div><div><h3>${esc(p.nome)}</h3><p class="g">Você recebe <b>${din(ganho(p),p.moeda)}</b> por venda</p><p class="d">${fr('Preço {a}. Comissão de {b}% depois da taxa.',{a:din(p.preco,p.moeda),b:Number(p.comissao_afiliado).toLocaleString(InfxLng.data)})}</p></div><a class="bt${tem?' p':''}" href="${pag(p)}" aria-label="${t(tem?'Abrir link e material de':'Ver produto')} ${esc(p.nome)}">${tem?'Link e material':'Ver produto'}</a></div></article>`;
}
async function paginaLista(){
  if(pid){location.replace(com('/divulgar.html?p='+encodeURIComponent(pid)));return}
  await conta();if(eu&&PT){location.replace('/portal.html?aba=afiliado');return}
  // o painel completo é em português: em inglês e espanhol, a pessoa vê aqui os produtos e as vendas dela
  if(eu){const a=await sb.from('afiliacoes').select('produto_id').eq('user_id',eu.id);meus=new Set((a.data||[]).map(x=>x.produto_id))}
  if(!PT){$('aviso').hidden=false;if(!eu)$('bConta').href=com('/login.html?volta='+encodeURIComponent(com('afiliado.html')))}
  const r=await sb.from('produtos').select(CAMPOS).eq('status','Ativo').gt('comissao_afiliado',0);
  if(r.error){$('lista').innerHTML=vz('Não foi possível carregar os produtos agora. Atualize a página em instantes.');return}
  L=(r.data||[]).filter(vale).sort((a,b)=>(usd(a)-usd(b))*(PT?1:-1)||ganho(b)-ganho(a));
  $('lista').innerHTML=L.length?L.map(item).join(''):vz('Nenhum produto aberto para afiliados no momento.');tr($('lista'));
  if(eu){$('vendas').hidden=false;tabela();InfxPaypal.saldo($('ppl'),sb,eu.id,true)}
}
// página própria de um produto
async function paginaProduto(){
  const erro=(h,x)=>$('prod').innerHTML=`<h1>${t(h)}</h1><p class="ds">${t(x)}</p>`;
  if(!/^[0-9a-f-]{36}$/i.test(pid))return erro('Produto não encontrado','O link está incompleto. Volte para a lista e escolha um produto.');
  await conta();if(!eu)$('bConta').href=com('/login.html?volta='+encodeURIComponent(com('divulgar.html?p='+pid)));
  const [r,m,f]=await Promise.all([sb.from('produtos').select(CAMPOS).eq('id',pid).eq('status','Ativo').maybeSingle(),fetch('/afiliados/material.json?v=2').then(x=>x.json()).catch(()=>({})),eu?sb.from('afiliacoes').select('produto_id').eq('user_id',eu.id):{data:[]}]);
  if(r.error)return erro('Não foi possível abrir','Atualize a página em instantes.');
  const p=r.data;if(!vale(p))return erro('Produto fora do programa','Este produto não está aberto para afiliados no momento. Volte para a lista e escolha outro.');
  L=[p];MAT=m;meus=new Set((f.data||[]).map(x=>x.produto_id));document.title=fr('Divulgar {b} | InfynixHub',{b:p.nome});
  const pr=links(p),tem=()=>eu&&(meus.has(p.id)||dono(p));
  $('prod').innerHTML=`<div class="cb">${p.capa_url?`<img src="${esc(p.capa_url)}" alt="${fr('Capa de {b}',{b:esc(p.nome)})}">`:'<span></span>'}<div><h1>${esc(p.nome)}</h1><p class="ds">${esc(InfxTR.prod(p).descricao_vitrine||p.descricao||'')}</p><p class="gn">Você recebe <b>${din(ganho(p),p.moeda)}</b> por venda</p><div class="ax" id="ax">${!eu?`<a class="bt p" href="${com('/login.html?volta='+encodeURIComponent(com('divulgar.html?p='+p.id)))}">Entrar e pegar meu link</a>`:tem()?'<a class="bt p" href="#material">Ver meu link</a>':'<button class="bt p" type="button" id="afi">Pegar meu link</button>'}<a class="bt" href="${esc(pr.pub)}" target="_blank" rel="noopener">Ver página de vendas</a></div><p class="msg" id="msg" aria-live="polite" style="margin-top:12px"></p></div></div>
  <div class="ft"><div><span>Preço do produto</span><b>${din(p.preco,p.moeda)}</b></div><div><span>Sua comissão</span><b>${fr('{b}% depois da taxa',{b:Number(p.comissao_afiliado).toLocaleString(InfxLng.data)})}</b></div><div><span>Validade do clique</span><b>30 dias</b></div><div><span>Quem recebe</span><b>Último link clicado</b></div></div>`;tr($('prod'));
  const mostra=async()=>{
    const c=partes(p),A=[['links','Links',c.links],['material','Material',c.material]];
    // landing page e ferramentas ficam no painel, que é em português
    if(PT&&!usd(p))A.push(['landing','Landing page',landing(p,[])],['ferramentas','Ferramentas',ferramentas(p,new Set())]);
    if(!dono(p))A.push(['vendas','Vendas','<div><h4>Suas vendas deste produto</h4><div id="tv"><p class="vz">Carregando as vendas...</p></div></div>']);
    $('material').hidden=false;
    $('mt').innerHTML=`<div class="abas" role="tablist" aria-label="Partes da página">${A.map(([k,n])=>`<button type="button" role="tab" id="t-${k}" aria-controls="a-${k}">${n}</button>`).join('')}</div>${A.map(([k,n,h])=>`<div class="cor corp" role="tabpanel" id="a-${k}" aria-labelledby="t-${k}">${h}</div>`).join('')}`;
    tr($('material'));
    const abre=(k,foco)=>{if(!A.some(a=>a[0]===k))k='links';A.forEach(([x])=>{const on=x===k;$('t-'+x).setAttribute('aria-selected',on);$('t-'+x).tabIndex=on?0:-1;$('a-'+x).hidden=!on});if(foco)$('t-'+k).focus()};
    abre(location.hash.slice(1));
    document.querySelector('.abas').onclick=e=>{const b=e.target.closest('button');if(b){const k=b.id.slice(2);abre(k);history.replaceState(null,'','#'+k)}};
    document.querySelector('.abas').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const n=A.findIndex(a=>$('t-'+a[0]).tabIndex===0);abre(A[(n+d+A.length)%A.length][0],1)};
    const fn=$('fnome');if(fn)fn.onsubmit=async e=>{
      e.preventDefault();const b=fn.querySelector('button'),m=$('mnome');b.disabled=true;m.textContent='';
      const {data,error}=await sb.rpc('meu_link',{p_novo:fn.n.value});b.disabled=false;
      if(error||!data||!data.nome){m.className='msg e';m.textContent=t({em_uso:'Este nome já está em uso. Escolha outro.',curto:'Use pelo menos 3 letras ou números.',limite:'Você já usou 5 nomes. Volte para um deles.'}[data&&data.erro]||'Não foi possível salvar agora. Tente de novo em instantes.');return}
      nome=data.nome;await mostra();avisa('Nome salvo. Seus links já mudaram.');
    };
    if(!dono(p))tabela(p.id);
    if(!PT||usd(p))return;
    const [g,x]=await Promise.all([sb.from('paginas').select('id,slug,titulo,publicada,visitas').eq('user_id',eu.id).eq('produto_id',p.id).order('updated_at',{ascending:false}),sb.from('apps_integracoes').select('app_nome,ativo').eq('user_id',eu.id)]);
    $('a-landing').innerHTML=landing(p,g.data||[]);$('a-ferramentas').innerHTML=ferramentas(p,new Set((x.data||[]).filter(y=>y.ativo).map(y=>y.app_nome)));
  };
  if(tem())mostra();
  const b=$('afi');if(b)b.onclick=async()=>{
    b.disabled=true;$('msg').className='msg';$('msg').textContent='';
    const {error}=await sb.from('afiliacoes').insert({user_id:eu.id,produto_id:p.id});
    if(error&&error.code!=='23505'){b.disabled=false;$('msg').className='msg e';$('msg').textContent=t('Não foi possível criar o seu link agora. Tente de novo em instantes.');return}
    meus.add(p.id);b.outerHTML=`<a class="bt p" href="#material">${t('Ver meu link')}</a>`;$('msg').textContent=t('Pronto! O seu link está logo abaixo.');mostra();$('material').scrollIntoView({block:'start'});
  };
}
// endereços do topo e do rodapé no idioma escolhido
if(!PT){const U={'/':`/${G}/`,'/ajuda.html':`/${G}/ajuda.html`,'/termos/':G==='en'?'/en/terms/':'/es/terminos/','/termos/#s6':(G==='en'?'/en/terms/':'/es/terminos/')+'#s6','/privacidade/':G==='en'?'/en/privacy/':'/es/privacidad/','/afiliado.html':com('/afiliado.html')};document.querySelectorAll('a[href]').forEach(a=>{const h=U[a.getAttribute('href')];if(h)a.href=h})}
document.body.dataset.pagina==='produto'?paginaProduto():paginaLista();
