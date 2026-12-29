/* Real e dólar nunca são somados. Vendas pela Stripe guardam "Stripe (USD)" em metodo_pagamento; produtos têm a coluna moeda. */
(function(){
  const n=(v,l)=>Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
  const usd=x=>!!x&&(String(x.moeda||'').toUpperCase()==='USD'||/\(USD\)/i.test(String(x.metodo_pagamento||'')));
  // valor de um item, na moeda dele
  const de=(x,v)=>(usd(x)?'US$ ':'R$ ')+n(v);
  const par=(lista,campo)=>{const f=typeof campo==='function'?campo:v=>v[campo];return(lista||[]).reduce((a,v)=>{a[usd(v)?'usd':'brl']+=Number(f(v)||0);return a},{brl:0,usd:0})};
  // R$ na frente; o dólar, quando houver, numa segunda linha menor. Só números: seguro em innerHTML.
  const texto=(brl,us)=>us>0?(brl>0?`R$ ${n(brl)}<span class="v-usd">+ US$ ${n(us)}</span>`:`US$ ${n(us)}`):`R$ ${n(brl)}`;
  const soma=(lista,campo)=>{const p=par(lista,campo);return texto(p.brl,p.usd)};
  const media=(lista,campo)=>{const u=(lista||[]).filter(usd),b=(lista||[]).filter(v=>!usd(v));return texto(b.length?par(b,campo).brl/b.length:0,u.length?par(u,campo).usd/u.length:0)};
  // idioma da versão: os produtos em dólar são os em inglês. Só textos fixos: seguro em innerHTML.
  const idioma=p=>usd(p)?'Em inglês · US$':'Em português · R$';
  const selo=p=>`<span class="v-idi${usd(p)?' en':''}">${idioma(p)}</span>`;
  window.Moeda={usd,de,par,texto,soma,media,idioma,selo};
  const s=document.createElement('style');s.textContent='.v-usd{display:block;font-size:max(12px,.5em);line-height:1.3;letter-spacing:0;margin-top:4px;font-weight:700;white-space:nowrap}.v-idi{display:inline-block;flex:none;padding:4px 9px;border-radius:7px;background:#0F7A4A;color:#fff;font-size:11.5px;font-weight:700;line-height:1.3;letter-spacing:0;text-transform:none;white-space:nowrap;vertical-align:middle}.v-idi.en{background:#2456C7}';document.head.appendChild(s);
})();
