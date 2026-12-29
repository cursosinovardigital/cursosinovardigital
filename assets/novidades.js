/* Sino de novidades: mostra o que aconteceu na conta. Uso: <span data-sino></span> no topo da página + este arquivo.
   Os avisos vêm da função minhas_novidades(), que só devolve os da pessoa logada. */
(function(){
  'use strict';
  const alvo=document.querySelector('[data-sino]');if(!alvo)return;
  const SB='https://onsbuazkqfehkudhladt.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uc2J1YXprcWZlaGt1ZGhsYWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNTI5OTgsImV4cCI6MjA5MzkyODk5OH0.ZypL6LHbPC_z971EDCTh6pVoA7g4qM6hWSWfWVO9a-M';
  const css=document.createElement('style');css.textContent=`
.sn{position:relative;display:inline-flex;flex:none}
.sn-b{position:relative;width:38px;height:38px;border-radius:12px;border:1px solid var(--border,#2a2a31);background:var(--surface,#121215);color:var(--text,#f4f4f6);display:grid;place-items:center;cursor:pointer;font-size:15px;padding:0;transition:border-color .2s}
.sn-b::after{content:"";position:absolute;inset:-3px}
.sn-b:hover,.sn-b[aria-expanded=true]{border-color:#FF5A1F}
.sn-n{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#E5322D;color:#fff;font:800 10.5px/18px system-ui,sans-serif;text-align:center}
.sn-p{position:absolute;top:calc(100% + 10px);right:0;z-index:5000;width:340px;max-height:min(440px,calc(100dvh - 90px));overflow:auto;overscroll-behavior:contain;border-radius:16px;border:1px solid var(--border,#2a2a31);background:var(--surface,#121215);color:var(--text,#f4f4f6);box-shadow:0 24px 60px -20px rgba(0,0,0,.6);text-align:left;cursor:default}
.sn-p[hidden],.sn-n[hidden]{display:none}
.sn-h{position:sticky;top:0;padding:14px 16px 10px;background:var(--surface,#121215);font-weight:800;font-size:14.5px;z-index:1}
.sn-i{display:grid;grid-template-columns:32px minmax(0,1fr);gap:11px;padding:11px 16px;border-top:1px solid var(--border,#2a2a31);color:inherit;text-decoration:none}
a.sn-i:hover{background:var(--surface-2,#1a1a1f)}
.sn-i>i{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;font-size:13px;color:var(--c,#FF7A3A);background:color-mix(in srgb,var(--c,#FF7A3A) 16%,transparent)}
.sn-i b{display:block;font-size:13.5px;line-height:1.35;font-weight:700}
.sn-i.nova b::after{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#E5322D;margin-left:7px;vertical-align:middle}
.sn-i span{display:block;font-size:12.5px;line-height:1.45;color:var(--text-2,#c9c9d1);overflow-wrap:anywhere}
.sn-i time{display:block;font-size:11.5px;color:var(--text-2,#a3a3ad);opacity:.8;margin-top:2px}
.sn-v{padding:22px 16px 26px;border-top:1px solid var(--border,#2a2a31);font-size:13.5px;line-height:1.5;color:var(--text-2,#c9c9d1)}
@media(max-width:600px){.sn-p{position:fixed;top:calc(68px + env(safe-area-inset-top));left:12px;right:12px;width:auto}}
`;document.head.append(css);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const cx=el('span','sn'),bt=el('button','sn-b'),n=el('em','sn-n'),p=el('div','sn-p');
  bt.type='button';bt.title='Novidades da conta';bt.setAttribute('aria-label','Novidades da conta');bt.setAttribute('aria-expanded','false');bt.append(el('i','fas fa-bell'),n);
  n.hidden=p.hidden=true;p.setAttribute('role','region');p.setAttribute('aria-label','Novidades da conta');cx.append(bt,p);alvo.replaceChildren(cx);
  let D=null,ult=0;
  const token=()=>{try{const s=JSON.parse(localStorage.getItem('sb-onsbuazkqfehkudhladt-auth-token')||'null'),k=s&&(s.access_token?s:s.currentSession);return k&&(!k.expires_at||k.expires_at*1000>Date.now()+5000)?k.access_token:null}catch(e){return null}};
  const rpc=(f,b)=>{const t=token();return t?fetch(`${SB}/rest/v1/rpc/${f}`,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(b||{})}):Promise.reject(new Error('sem sessão'))};
  const din=i=>(i.usd?'US$ ':'R$ ')+Number(i.valor||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
  const quando=d=>{const m=Math.round((Date.now()-new Date(d))/6e4);if(m<1)return'agora';if(m<60)return`há ${m} min`;if(m<1440)return`há ${Math.floor(m/60)} h`;const x=Math.floor(m/1440);return x===1?'ontem':x<7?`há ${x} dias`:new Date(d).toLocaleDateString('pt-BR')};
  const nome=i=>(i.nome||'Produto removido')+(i.ingles?' (em inglês)':'');
  const prod=i=>i.produto_id&&i.nome?'/produtor.html?id='+encodeURIComponent(i.produto_id):null,COMPRAS='/portal.html?aba=compras';
  const saque={pendente:'Saque pedido',recusado:'Saque recusado',recusada:'Saque recusado',cancelado:'Saque cancelado',cancelada:'Saque cancelado'};
  // tipo: [ícone, cor, título, detalhe, link]
  const TIPOS={
    venda:i=>['fa-dollar-sign','#16C784','Você vendeu '+din(i),nome(i)+(i.extra?' · '+i.extra:''),prod(i)],
    reembolso:i=>['fa-rotate-left','#F0524C','Venda reembolsada: '+din(i),nome(i),prod(i)],
    comissao:i=>['fa-hand-holding-dollar','#16C784','Comissão de '+din(i),nome(i),null],
    compra:i=>['fa-bag-shopping','#4C9BF0','Sua compra foi aprovada',nome(i),COMPRAS],
    ganhou:i=>['fa-gift','#FF7A3A','Você ganhou um acesso grátis',nome(i),COMPRAS],
    liberou:i=>['fa-gift','#9A9AA6','Você liberou um acesso grátis',nome(i)+' · '+(i.extra||''),prod(i)],
    saque:i=>['fa-wallet','#4C9BF0',(saque[i.extra]||'Saque pago')+': '+din(i),'',null],
    afiliado:i=>['fa-user-plus','#A779F2','Novo afiliado no seu produto',nome(i),prod(i)],
    briefing:i=>['fa-clipboard-list','#A779F2','Um cliente enviou o briefing',nome(i)+(i.extra?' · '+i.extra:''),null],
    andamento:i=>['fa-clipboard-check','#4C9BF0','Seu pedido mudou para: '+i.extra,nome(i),COMPRAS]
  };
  function pinta(){
    const q=D?D.novas:0;n.hidden=!q;n.textContent=q>9?'9+':q;bt.setAttribute('aria-label','Novidades da conta'+(q?`: ${q} ${q===1?'nova':'novas'}`:''));
  }
  function lista(falhou){
    p.replaceChildren(el('div','sn-h','Novidades'));
    const its=D?D.itens.filter(i=>TIPOS[i.tipo]):[];
    if(!its.length){p.append(el('div','sn-v',falhou?'Não consegui carregar agora. Tente de novo em instantes.':'Nada por aqui ainda. Vendas, compras, acessos e saques vão aparecer aqui.'));return}
    its.forEach(i=>{const [ic,cor,tit,det,link]=TIPOS[i.tipo](i),a=el(link?'a':'div','sn-i'+(i.nova?' nova':''));if(link)a.href=link;
      const f=el('i','fas '+ic);f.style.setProperty('--c',cor);const d=el('div');d.append(el('b','',tit));if(det)d.append(el('span','',det));const h=el('time','',quando(i.quando));h.dateTime=i.quando;d.append(h);a.append(f,d);p.append(a)});
  }
  async function busca(){try{const r=await rpc('minhas_novidades');if(!r.ok)throw 0;D=await r.json();ult=Date.now();pinta();return true}catch(e){return false}}
  function fecha(){p.hidden=true;bt.setAttribute('aria-expanded','false')}
  bt.addEventListener('click',async e=>{
    e.stopPropagation();if(!p.hidden)return fecha();
    p.hidden=false;bt.setAttribute('aria-expanded','true');const menu=document.getElementById('pDropdown');if(menu)menu.classList.remove('active');
    if(D)lista();else p.replaceChildren(el('div','sn-h','Novidades'),el('div','sn-v','Carregando...'));
    const ok=await busca();lista(!ok);
    if(ok&&D.novas){rpc('marcar_novidades',{p_ate:D.agora}).then(r=>{if(r.ok){D.novas=0;pinta()}}).catch(()=>{})}
  });
  document.addEventListener('click',e=>{if(!cx.contains(e.target))fecha()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden){fecha();bt.focus()}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-ult>6e4)busca()});
  // se a sessão estava vencida, a página renova o acesso logo depois de abrir
  busca().then(ok=>{if(!ok)setTimeout(busca,4000)});
})();
