/* Premiações: placas por valor vendido (só vendas aprovadas). As placas são imagens em /brand/premios/. */
(function(){
  'use strict';
  const FX=[{n:'Bronze',min:0},{n:'Prata',min:1e4,m:'prata'},{n:'Ouro',min:1e5,m:'ouro'},{n:'Platina',min:5e5,m:'platina'},{n:'Diamante',min:1e6,m:'diamante'}];
  const TXT={1e4:'R$ 10 mil',1e5:'R$ 100 mil',5e5:'R$ 500 mil',1e6:'R$ 1 milhão'};
  const PONTOS={ouro:[[24,33],[73,22],[52,38],[91,12]],platina:[[22,30],[70,20],[80,36],[8,88],[55,57]],diamante:[[20,28],[33,41],[70,17],[83,32],[63,43],[45,31],[9,10],[92,86]]};
  const brl=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  let D={total:0,vendas:0,conquistas:{}},carregou=false;
  const faixa=t=>FX.reduce((a,x,i)=>t>=x.min?i:a,0);
  const nome=()=>{let n='';try{n=localStorage.getItem('ihub_placa_nome')||''}catch(e){}const c=window.InfxConta&&InfxConta.dados();return n||(c&&c.nome)||'Seu nome'};
  const brilhos=m=>(PONTOS[m]||[]).map(([x,y],i)=>`<i class="pm-b" style="left:${x}%;top:${y}%;--d:${(i*.47).toFixed(2)}s;--z:${i%3?1:1.5}"></i>`).join('');
  const placa=(m,g)=>`<div class="pm-pl ${m}${g?' g':''}"><img src="/brand/premios/placa-${m}.webp" alt="Placa ${m}" width="576" height="755" loading="lazy" decoding="async"><span class="pm-nm">${esc(nome())}</span><s style="--u:url(/brand/premios/placa-${m}.webp)"></s>${brilhos(m)}</div>`;
  const simb=(i,c='')=>FX[i].m?`<span class="pm-sb ${c}"><img src="/brand/premios/simbolo-${FX[i].m}.webp" alt="Símbolo ${FX[i].n}" width="320" height="218"><s style="--u:url(/brand/premios/simbolo-${FX[i].m}.webp)"></s></span>`:`<span class="pm-sb ${c}"><img src="/brand/infynix-logo-static.svg" alt="" width="320" height="196"></span>`;
  function prog(){const f=faixa(D.total),p=FX[f+1],a=FX[f].min;return{f,p,pct:p?Math.max(0,Math.min(100,(D.total-a)/(p.min-a)*100)):100}}
  const barra=pct=>`<div class="pm-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(pct)}"><i style="width:${pct.toFixed(1)}%"></i></div>`;
  function desenha(){
    const {f,p,pct}=prog(),el=document.getElementById('premios-raiz'),fx=document.getElementById('premio-faixa');
    if(window.InfxConta&&carregou)InfxConta.muda({faixa:f});
    const ul=document.getElementById('user-level');if(ul&&carregou){ul.textContent=FX[f].n;ul.className='user-level pm-fx'+f;ul.removeAttribute('style')}
    if(fx&&carregou){fx.hidden=false;fx.innerHTML=`${simb(p?f+1:f)}<div class="pm-fx-t"><b>${p?`Próxima premiação: ${p.n}, ${TXT[p.min]} vendidos`:'Você chegou à placa Diamante'}</b>${barra(pct)}<small>${p?`${brl(D.total)} vendidos. Faltam ${brl(p.min-D.total)}.`:`${brl(D.total)} vendidos.`}</small></div><button type="button" class="pm-bt" onclick="abrirPremios()">Ver premiações</button>`}
    if(!el)return;
    el.innerHTML=`<div class="pm-topo"><div class="pm-atual">${simb(f,'gr')}<div><small>Sua faixa</small><h2>${FX[f].n}</h2></div></div><div class="pm-meta"><b>${brl(D.total)} vendidos</b>${barra(pct)}<p>${p?`Faltam ${brl(p.min-D.total)} para ${p.n==='Prata'?'o selo Prata':'a placa '+p.n}.`:'Você conquistou todas as placas.'}</p></div></div>
      <div class="pm-gr">${[2,3,4].map(i=>{const x=FX[i],ok=D.total>=x.min,dt=D.conquistas[x.min];return `<article class="pm-c${ok?' ok':''}"><button type="button" class="pm-ver" data-i="${i}" aria-label="Ver a placa ${x.n}">${placa(x.m)}</button><h3>${x.n}</h3><p>${TXT[x.min]} vendidos</p>${ok?`<span class="pm-ok">Conquistada${dt?' em '+new Date(dt).toLocaleDateString('pt-BR'):''}</span>`:barra(Math.min(100,D.total/x.min*100))+`<small>Faltam ${brl(x.min-D.total)}</small>`}</article>`}).join('')}</div>
      <div class="pm-selo${D.total>=1e4?' ok':''}">${simb(1)}<div><h3>Selo Prata</h3><p>Aparece na sua foto e no painel ao chegar a R$ 10 mil vendidos.</p></div></div>
      <div class="pm-pe"><label for="pm-nome">Nome na placa</label><div><input id="pm-nome" maxlength="28" value="${esc(nome())}" autocomplete="off"><button type="button" class="pm-bt" id="pm-salva">Salvar nome</button></div><p>Contam as vendas em reais aprovadas dos seus produtos e as feitas pelo seu link de afiliado, pelo valor cheio. Vendas canceladas ou reembolsadas não contam. A placa é digital: ao conquistar, você baixa a imagem com o seu nome.</p></div>`;
    el.querySelectorAll('.pm-ver').forEach(b=>b.onclick=()=>abre(+b.dataset.i));
    el.querySelector('#pm-salva').onclick=()=>{const n=el.querySelector('#pm-nome').value.trim();try{n?localStorage.setItem('ihub_placa_nome',n):localStorage.removeItem('ihub_placa_nome')}catch(e){}desenha()};
  }
  function abre(i){
    const x=FX[i],ok=D.total>=x.min,d=document.createElement('dialog');d.className='pm-dl';
    d.innerHTML=`<button type="button" class="pm-x" aria-label="Fechar">✕</button>${placa(x.m,1)}<p>${ok?'Conquistada. Parabéns!':`Prévia. Faltam ${brl(x.min-D.total)} para conquistar.`}</p>${ok?'<button type="button" class="pm-bt cheio">Baixar imagem</button>':''}`;
    document.body.append(d);d.showModal();const f=()=>{d.close();d.remove()};d.querySelector('.pm-x').onclick=f;d.onclick=e=>{if(e.target===d)f()};d.oncancel=()=>d.remove();
    const pl=d.querySelector('.pm-pl');if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches)pl.onpointermove=e=>{const r=pl.getBoundingClientRect();pl.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*14}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*10}deg)`};
    const b=d.querySelector('.cheio');if(b)b.onclick=()=>baixa(x);
  }
  async function baixa(x){
    const im=new Image();im.src=`/brand/premios/placa-${x.m}.webp`;await im.decode();try{await document.fonts.load('40px "Infynix Marca"')}catch(e){}
    const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');const bg=g.createRadialGradient(540,560,80,540,675,950);bg.addColorStop(0,'#26262d');bg.addColorStop(1,'#08080a');g.fillStyle=bg;g.fillRect(0,0,1080,1350);
    const w=960,h=w*im.height/im.width,l=60,t=(1350-h)/2;g.drawImage(im,l,t,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let s=46;do{g.font=`600 ${s}px system-ui,sans-serif`;s-=2}while(g.measureText(nome()).width>w*.62&&s>18);g.fillText(nome(),540,t+h*.85);
    const a=document.createElement('a');a.download=`placa-${x.m}-infynixhub.png`;a.href=c.toDataURL('image/png');a.click();
  }
  window.abrirPremios=()=>nav('premios',document.querySelector('[onclick*="nav(\'premios\'"]'));
  window.carregarPremios=async function(){desenha();try{const r=await _supabase.rpc('minhas_premiacoes');if(r.error)throw r.error;D=r.data||D;carregou=true;desenha()}catch(e){console.warn('premiações',e);const el=document.getElementById('premios-raiz');if(el&&!carregou)el.innerHTML='<p class="pm-erro">Não foi possível carregar as premiações agora. Atualize a página em instantes.</p>'}};
  window.InfxPremios={faixas:FX,dados:()=>D,_ver:abre,_põe:v=>{D=v;carregou=true;desenha()}};
})();
