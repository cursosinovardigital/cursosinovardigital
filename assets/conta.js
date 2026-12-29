/* Conta em todas as áreas: foto, nível do jogo e faixa de premiação de quem está logado.
   Foto: a que a pessoa enviou no perfil; sem ela, a do Google; sem nenhuma, a inicial do nome. */
(function(){
  'use strict';
  const SB='https://onsbuazkqfehkudhladt.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uc2J1YXprcWZlaGt1ZGhsYWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNTI5OTgsImV4cCI6MjA5MzkyODk5OH0.ZypL6LHbPC_z971EDCTh6pVoA7g4qM6hWSWfWVO9a-M';
  const le=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},grava=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const sessao=()=>{const s=le('sb-onsbuazkqfehkudhladt-auth-token');return s&&s.user?s:s&&s.currentSession&&s.currentSession.user?s.currentSession:null};
  const lang=(document.documentElement.lang||'pt').slice(0,2),T={pt:['Meu painel','Meu perfil','Nível'],en:['My dashboard','My profile','Level'],es:['Mi panel','Mi perfil','Nivel']}[lang]||['Meu painel','Meu perfil','Nível'];
  let C=null;
  const css=document.createElement('style');css.textContent=`
.cx-f{--s:36px;position:relative;display:inline-grid;place-items:center;flex:none;width:var(--s);height:var(--s);border-radius:50%;background:conic-gradient(var(--cx,#FF5A1F) calc(var(--p,100)*1%),rgba(140,140,150,.35) 0);vertical-align:middle;line-height:1;font-style:normal}
.cx-f>i{position:absolute;inset:2px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#FF5A1F;color:#fff;font:700 calc(var(--s)*.42)/1 system-ui,sans-serif}
.cx-f>i>img{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover;border-radius:50%;margin:0!important;border:0!important}
.cx-f>b{position:absolute;right:-4px;bottom:-4px;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:9px;display:grid;place-items:center;background:#111114;color:#fff;border:1.5px solid var(--cx,#FF5A1F);font:800 9.5px/1 system-ui,sans-serif;letter-spacing:0}
.cx-f.fx1{--cx:#C9D1DC}.cx-f.fx2{--cx:#FFC145}.cx-f.fx3{--cx:#9CC7F0}.cx-f.fx4{--cx:#A9F0FF}
.cx-f.fx2,.cx-f.fx3,.cx-f.fx4{box-shadow:0 0 14px -2px var(--cx)}
.cx-l{display:inline-flex!important;align-items:center;gap:9px}.cx-l>.cx-f{--s:28px;margin:-6px 0 -6px -6px}
@media(max-width:520px){nav:has(.lng)>.cx-l{font-size:0!important;gap:0;padding:0!important;min-width:44px;min-height:44px;justify-content:center;background:none!important;border:0!important;box-shadow:none!important}nav:has(.lng)>.cx-l>.cx-f{--s:34px;margin:0}}
.cx-c{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;text-decoration:none;flex:none}
`;document.head.append(css);
  function face(tam){
    const s=document.createElement('span');s.className='cx-f fx'+(C.faixa||0);if(tam)s.style.setProperty('--s',tam+'px');if(C.nivel)s.style.setProperty('--p',C.pct==null?100:C.pct);
    const i=document.createElement('i');i.textContent=(C.nome||'?').trim().charAt(0).toUpperCase();
    if(C.foto){const m=new Image();m.alt='';m.referrerPolicy='no-referrer';m.decoding='async';m.onerror=()=>m.remove();m.onload=()=>{if(i.firstChild&&i.firstChild.nodeType===3)i.firstChild.data='';i.style.background='#1b1b20'};m.src=C.foto;i.append(m)}
    s.append(i);if(C.nivel){const b=document.createElement('b');b.textContent=C.nivel;b.title=T[2]+' '+C.nivel;s.append(b)}
    s.setAttribute('role','img');s.setAttribute('aria-label',(C.nome||'')+(C.nivel?', '+T[2]+' '+C.nivel:''));return s;
  }
  function pinta(){
    if(!C)return;
    document.querySelectorAll('[data-foto]').forEach(e=>e.replaceChildren(face(+e.dataset.foto||36)));
    document.querySelectorAll('[data-conta]').forEach(e=>{const a=document.createElement('a');a.className='cx-c';a.href=e.dataset.conta||'/perfil.html';a.title=T[1];a.append(face(36));e.replaceChildren(a)});
    // botão de conta no topo das páginas públicas
    if(!document.querySelector('.nav-r>.btn[data-criar],.nav-r>.btn.cx-l'))document.querySelectorAll('.nav-r>.nav-login').forEach(l=>{const a=document.createElement('a');a.className='cx-c';a.href='/portal.html';a.title=T[0];a.dataset.nav='1';a.append(face(34));l.replaceWith(a)});
    document.querySelectorAll('.nav-r>.cx-c[data-nav]').forEach(a=>a.replaceChildren(face(34)));
    document.querySelectorAll('header .cta[href*="portal.html"],header nav>a[href$="portal.html"]:last-child,#bConta,.nav-r>.btn[data-criar]').forEach(a=>{
      const ant=a.querySelector('.cx-f');if(ant){ant.replaceWith(face(28));return}
      if(a.matches('.btn[data-criar]')){a.removeAttribute('data-criar');a.href='/portal.html';a.addEventListener('click',e=>{e.stopImmediatePropagation()},true);a.textContent=T[0];const l=a.parentNode.querySelector('.nav-login');if(l)l.remove()}
      if(a.id==='bConta'){a.textContent=T[0];a.href='/portal.html'}
      a.classList.add('cx-l');a.prepend(face(28));
    });
  }
  function base(){
    const s=sessao();if(!s){C=null;return null}
    const m=s.user.user_metadata||{},g=le('ihub_conta'),v=g&&g.id===s.user.id?g:{};
    C={id:s.user.id,nome:v.nome||m.full_name||m.name||String(s.user.email||'').split('@')[0],foto:v.foto||m.avatar_url||m.picture||'',nivel:v.nivel||0,pct:v.pct,faixa:v.faixa||0};return s;
  }
  async function busca(){
    const s=base();if(!s)return;pinta();
    if(!s.access_token||(s.expires_at&&s.expires_at*1000<Date.now()+5000))return;
    const H={apikey:KEY,Authorization:'Bearer '+s.access_token},id=encodeURIComponent(s.user.id);
    try{
      const r=await fetch(`${SB}/rest/v1/perfis?id=eq.${id}&select=nome_completo,foto_url`,{headers:H});
      if(r.ok&&C&&C.id===s.user.id){const p=(await r.json())[0]||{},m=s.user.user_metadata||{};muda({nome:p.nome_completo||C.nome,foto:p.foto_url||m.avatar_url||m.picture||''})}
    }catch(e){}
  }
  function muda(n){if(!C&&!base())return;const a=JSON.stringify(C);Object.assign(C,n);if(JSON.stringify(C)===a&&le('ihub_conta'))return;grava('ihub_conta',C);pinta()}
  window.InfxConta={pinta,muda,busca,face,dados:()=>C};
  addEventListener('infynix-nivel',e=>{const p=e.detail;if(!p||!p.nivel)return;const b=p.nivel_base||0,x=p.prox_nivel;muda({nivel:p.nivel,pct:x?Math.max(0,Math.min(100,Math.round((p.xp-b)/(x-b)*100))):100})});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',busca);else busca();
})();
