/* InfynixHub · alertas de venda: ativar no aparelho, venda de teste e som de dinheiro caindo.
   Usa _supabase (portal.html), /sw.js e a função "integracoes". */
(function () {
  const VAPID = 'BDERGewX8TAkouHnY_wPa4Pc6fGZiLFEryystGQwduNis3huKCAKVrNAoHGPTyCBGB16gYxOV91EdX6JxAKu1aU';
  const SOM = '/assets/som/venda.mp3?v=1', PEDIDO = 'ihub_alertas_pedido', FECHADO = 'ihub_alertas_fechado', ATIVO = 'ihub_alertas_ok';
  const $ = (id) => document.getElementById(id);
  const ler = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const gravar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const aceita = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const instalado = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const chave = (b) => { const r = atob((b + '='.repeat((4 - b.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
  // nenhum passo pode travar a tela: se o celular não responder a tempo, a pessoa recebe uma explicação
  const comTempo = (p, ms) => { let t; return Promise.race([p, new Promise((_, r) => { t = setTimeout(() => r(new Error('tempo')), ms); })]).finally(() => clearTimeout(t)); };

  // ---- som ----
  const som = new Audio(); som.preload = 'none'; som.src = SOM;
  function tocar() { try { som.muted = false; som.currentTime = 0; const p = som.play(); if (p) p.catch(() => {}); } catch (e) {} }
  // o navegador só deixa tocar depois de um toque da pessoa: o primeiro toque na tela já prepara o som
  function preparar() { if (!som.paused) return; som.muted = true; const p = som.play(); if (p) p.then(() => { if (som.muted) { som.pause(); som.currentTime = 0; som.muted = false; } }).catch(() => { som.muted = false; }); }
  if (ler(ATIVO) === '1') window.addEventListener('pointerup', preparar, { once: true });

  // ---- cartão de venda dentro do painel ----
  let sumir = 0;
  function mostrarVenda(titulo, corpo) {
    let c = $('al-venda');
    if (!c) { c = document.createElement('div'); c.id = 'al-venda'; c.setAttribute('role', 'status'); document.body.appendChild(c); }
    c.innerHTML = '<div class="al-moedas" aria-hidden="true">' + Array.from({ length: 14 }, (_, i) => `<i style="left:${4 + i * 7}%;animation-delay:${((i * 37) % 60) / 100}s"></i>`).join('') + '</div><img src="/brand/app/icone-192.png" alt="" width="44" height="44"><div><b></b><p></p></div>';
    c.querySelector('b').textContent = titulo; c.querySelector('p').textContent = corpo;
    c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
    clearTimeout(sumir); sumir = setTimeout(() => c.classList.remove('on'), 6500);
    tocar();
  }
  const EXEMPLO = ['💰 Venda aprovada!', 'R$ 297,00 · Venda de teste\nÉ assim que cada venda vai chegar.'];
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => {
    const d = e.data || {}; if (d.tipo !== 'venda') return;
    if (d.teste) return;                                       // no teste, o cartão e o som já saem do próprio botão
    mostrarVenda(d.titulo || EXEMPLO[0], d.corpo || '');
  });

  // ---- janela ----
  function janela(estado) {
    let j = $('al-janela');
    if (!j) {
      j = document.createElement('div'); j.id = 'al-janela'; j.innerHTML = '<div class="al-cx" role="dialog" aria-modal="true" aria-labelledby="al-t"><button type="button" class="al-x" aria-label="Fechar">×</button><h3 id="al-t"></h3><div id="al-c"></div><div id="al-b"></div></div>'; document.body.appendChild(j);
      j.addEventListener('click', (e) => { if (e.target === j || e.target.closest('.al-x')) fechar(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
    }
    const [titulo, corpo, botoes] = estado; $('al-t').textContent = titulo; $('al-c').innerHTML = corpo; $('al-b').innerHTML = '';
    botoes.forEach(([txt, fn, sec]) => { const b = document.createElement('button'); b.type = 'button'; b.className = sec ? 'al-sec' : 'btn-primary'; b.textContent = txt; b.onclick = fn; $('al-b').appendChild(b); });
    j.classList.add('on');
  }
  function fechar() { const j = $('al-janela'); if (j) j.classList.remove('on'); }
  const lista = (l) => '<ol>' + l.map((x) => `<li>${x}</li>`).join('') + '</ol>';
  const BLOQUEADO = () => ['Falta liberar as notificações', '<p>O celular está bloqueando os avisos da InfynixHub. Para liberar:</p>' + lista(ehIOS() ? ['Abra os <b>Ajustes</b> do iPhone.', 'Toque em <b>Notificações</b> e depois em <b>InfynixHub</b>.', 'Ligue <b>Permitir notificações</b> e volte aqui.'] : instalado() ? ['Segure o dedo no ícone da <b>InfynixHub</b> na tela inicial.', 'Toque em <b>Informações do app</b> e depois em <b>Notificações</b>.', 'Ligue as notificações e volte aqui.'] : ['Toque no ícone ao lado do endereço do site.', 'Abra <b>Permissões</b> e depois <b>Notificações</b>.', 'Escolha <b>Permitir</b> e volte aqui.']), [['Já liberei, tentar de novo', () => ativar()]]];
  const SEM_RESPOSTA = () => ['O celular não respondeu', '<p>O aviso de permissão não apareceu ou foi fechado. Tente mais uma vez. Se não aparecer:</p>' + lista(['Feche o app e abra de novo.', 'Confira se as notificações da <b>InfynixHub</b> estão ligadas no celular.', 'Volte aqui e toque em <b>Tentar de novo</b>.']), [['Tentar de novo', () => ativar()]]];
  const FALHOU = () => ['Não deu para ativar agora', '<p>Pode ser a internet. Espere alguns segundos e tente de novo.</p>', [['Tentar de novo', () => ativar()]]];
  const PRONTO = (chegou) => ['Alertas ativos', `<p>${chegou ? 'Mandamos uma venda de teste para este aparelho.' : 'Este aparelho já recebe um aviso a cada venda aprovada.'}</p><p class="al-peq"><b>Com o app aberto</b>, toca o som de dinheiro. <b>Com o app fechado</b>, toca o som de notificação do seu celular. Para usar o som de dinheiro também com ele fechado, <a href="${SOM}" download="venda-infynixhub.mp3">baixe o som</a> e escolha esse arquivo nas configurações de notificação do app.</p>`, [['Tocar venda de teste', () => testar()], ['Fechar', fechar, 1]]];

  // ---- ativar ----
  async function inscrever() {
    const { data: { session } } = await comTempo(_supabase.auth.getSession(), 10000);
    if (!session?.user) throw new Error('sessao');
    await comTempo(navigator.serviceWorker.register('/sw.js'), 10000);
    const reg = await comTempo(navigator.serviceWorker.ready, 10000);
    let sub = await comTempo(reg.pushManager.getSubscription(), 8000);
    if (!sub) sub = await comTempo(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chave(VAPID) }), 20000);
    const j = sub.toJSON(), t = _supabase.from('push_inscricoes');
    await comTempo(t.delete().eq('endpoint', j.endpoint), 10000);
    const { error } = await comTempo(_supabase.from('push_inscricoes').insert({ user_id: session.user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, user_agent: navigator.userAgent.slice(0, 200) }), 10000);
    if (error) throw error;
    gravar(ATIVO, '1'); gravar(PEDIDO, null);
    const b = $('alertas-banner'); if (b) b.hidden = true;
  }
  async function testar() {
    mostrarVenda(...EXEMPLO);
    try { const r = await comTempo(_supabase.functions.invoke('integracoes', { body: { acao: 'push_teste' } }), 15000); return !!r?.data?.ok; } catch (e) { return false; }
  }
  let rodando = false;
  async function concluir() {
    if (rodando) return; rodando = true;
    janela(['Ativando...', '<p>Ligando os alertas neste aparelho.</p>', []]);
    try { await inscrever(); janela(PRONTO(true)); await testar(); }
    catch (e) { gravar(PEDIDO, null); janela(e?.message === 'sessao' ? ['Entre na sua conta', '<p>Sua sessão terminou. Entre de novo para ativar os alertas.</p>', [['Entrar', () => { location.href = 'login.html?volta=portal.html'; }]]] : FALHOU()); }
    finally { rodando = false; }
  }
  async function ativar() {
    if (rodando) return;
    preparar();
    if (!aceita()) return janela(ehIOS() && !instalado()
      ? ['No iPhone, instale o app antes', lista(['Abra este site no <b>Safari</b>.', 'Toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>.', 'Abra pelo ícone e ative os alertas (iOS 16.4 ou mais novo).']), [['Entendi', fechar]]]
      : ['Este navegador não aceita alertas', '<p>Abra a InfynixHub pelo Chrome ou instale o app.</p>', [['Baixar o app', () => { location.href = '/app/'; }]]]);
    if (Notification.permission === 'denied') return janela(BLOQUEADO());
    if (Notification.permission === 'granted') return concluir();
    gravar(PEDIDO, String(Date.now()));                        // se o celular reabrir o app no meio, a ativação continua sozinha
    janela(['Toque em Permitir', '<p>O celular vai perguntar se a InfynixHub pode enviar notificações. Toque em <b>Permitir</b>.</p>', []]);
    let perm; try { perm = await comTempo(Notification.requestPermission(), 20000); } catch (e) { perm = Notification.permission; }
    if (perm === 'granted') return concluir();
    if (rodando) return;
    janela(perm === 'denied' ? BLOQUEADO() : SEM_RESPOSTA());
  }
  const pedidoRecente = () => Date.now() - Number(ler(PEDIDO) || 0) < 600000;
  const retomar = () => { if (aceita() && Notification.permission === 'granted' && pedidoRecente()) concluir(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) retomar(); });

  // menu "Alertas de venda": se já está ativo, abre a janela com o teste
  async function inscrito() { if (!aceita() || Notification.permission !== 'granted') return false; const reg = await comTempo(navigator.serviceWorker.getRegistration(), 5000); return !!(reg && await comTempo(reg.pushManager.getSubscription(), 5000)); }
  window.ativarAlertas = ativar;
  window.abrirAlertas = async () => { const d = $('pDropdown'); if (d) d.classList.remove('active'); let ok = false; try { ok = await inscrito(); } catch (e) {} ok ? janela(PRONTO(false)) : ativar(); };
  window.fecharBannerAlertas = () => { gravar(FECHADO, '1'); const b = $('alertas-banner'); if (b) b.hidden = true; };
  (async () => {
    if (aceita() && Notification.permission === 'granted' && pedidoRecente()) return concluir();
    let ok = false; try { ok = await inscrito(); } catch (e) {}
    const b = $('alertas-banner'); if (b && !ok && ler(FECHADO) !== '1') b.hidden = false;
  })();
})();
