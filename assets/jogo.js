/* ===== ARENA InfynixHub =====
   Auto-batalha inspirada em jogos de tabuleiro tático. Personagens e nomes originais.
   O servidor (função "jogo") guarda XP, ouro, time e banco. Aqui ficam o desenho, a loja e a simulação da luta. */
(function () {
  'use strict';
  const ADMIN = '51c757ab-e262-4fa1-9b97-f2abbdc3850e';
  const COLS = 7, ROWS = 8, BANCO = 9;

  // ---------- catálogo ----------
  const CLAS = {
    Hikari: { cor: '#FFD447', nome: 'Hikari', ef: ['cura 2% da vida/s', 'cura 4% da vida/s'], arm: '#E9E3C9', esc: '#A8955A' },
    Kage: { cor: '#B57BFF', nome: 'Kage', ef: ['15% de esquiva', '30% de esquiva'], arm: '#4A3F6B', esc: '#2A2340' },
    Kitsune: { cor: '#FF7A2F', nome: 'Kitsune', ef: ['+20 mana inicial', '+40 mana inicial'], arm: '#F2EDE6', esc: '#C2B19D' },
    Ryu: { cor: '#3FD1C4', nome: 'Ryu', ef: ['+12% de dano', '+30% de dano'], arm: '#B23A3A', esc: '#6E1F24' },
  };
  const CLASSES = {
    Samurai: { cor: '#C0C7D1', ef: ['+20 armadura', '+50 armadura'] },
    Shinobi: { cor: '#8A8F9C', ef: ['+20% de crítico', '+45% de crítico'] },
    Onmyoji: { cor: '#7FD8FF', ef: ['+25% dano de habilidade', '+60% dano de habilidade'] },
    Yumi: { cor: '#C79A5B', ef: ['+20% vel. de ataque', '+45% vel. de ataque'] },
  };
  const HAB = {
    golpe: 'Golpe Trovão: corte forte no alvo',
    salto: 'Salto Sombrio: pula na linha de trás e ataca',
    orbe: 'Orbe Espiritual: explosão em área',
    flecha: 'Flecha Perfurante: tiro triplo no alvo',
    cura: 'Lótus Sagrada: cura o aliado mais ferido',
  };
  const U = {
    kaito:   { nome: 'Kaito',   cla: 'Hikari',  cl: 'Samurai', custo: 1, hp: 650, atk: 50, as: .75, rng: 1, hab: 'golpe' },
    ren:     { nome: 'Ren',     cla: 'Kage',    cl: 'Shinobi', custo: 1, hp: 500, atk: 55, as: .85, rng: 1, hab: 'salto' },
    yuki:    { nome: 'Yuki',    cla: 'Kitsune', cl: 'Onmyoji', custo: 1, hp: 450, atk: 40, as: .7,  rng: 3, hab: 'orbe' },
    daichi:  { nome: 'Daichi',  cla: 'Ryu',     cl: 'Samurai', custo: 1, hp: 720, atk: 46, as: .7,  rng: 1, hab: 'golpe' },
    hana:    { nome: 'Hana',    cla: 'Hikari',  cl: 'Yumi',    custo: 1, hp: 450, atk: 50, as: .8,  rng: 4, hab: 'flecha' },
    kuro:    { nome: 'Kuro',    cla: 'Kage',    cl: 'Yumi',    custo: 1, hp: 450, atk: 52, as: .8,  rng: 4, hab: 'flecha' },
    akane:   { nome: 'Akane',   cla: 'Ryu',     cl: 'Shinobi', custo: 2, hp: 650, atk: 70, as: .9,  rng: 1, hab: 'salto' },
    hayate:  { nome: 'Hayate',  cla: 'Kitsune', cl: 'Yumi',    custo: 2, hp: 560, atk: 62, as: .85, rng: 4, hab: 'flecha' },
    tsubaki: { nome: 'Tsubaki', cla: 'Hikari',  cl: 'Onmyoji', custo: 2, hp: 600, atk: 42, as: .7,  rng: 3, hab: 'cura' },
    gorou:   { nome: 'Gorou',   cla: 'Kage',    cl: 'Samurai', custo: 2, hp: 950, atk: 55, as: .65, rng: 1, hab: 'golpe' },
    raizen:  { nome: 'Raizen',  cla: 'Ryu',     cl: 'Onmyoji', custo: 3, hp: 800, atk: 72, as: .75, rng: 3, hab: 'orbe' },
    mikoto:  { nome: 'Mikoto',  cla: 'Kitsune', cl: 'Shinobi', custo: 3, hp: 820, atk: 88, as: .95, rng: 1, hab: 'salto' },
  };
  const IDS = Object.keys(U);
  const INIMIGOS = ['Ronins da Névoa', 'Clã da Lua Rubra', 'Onis do Vale', 'Guarda de Ferro', 'Sombras de Edo', 'Tengus da Montanha', 'Clã do Lótus Negro', 'Dragões do Abismo'];

  const MISSOES = [
    { tipo: 'produto_criado', ic: '📦', t: 'Crie seu primeiro produto', d: 'Cadastre um produto em Meus Produtos.', xp: '+15 XP · 2 ouro por produto' },
    { tipo: 'produto_imagem', ic: '🖼️', t: 'Coloque uma imagem', d: 'Adicione a capa do produto.', xp: '+10 XP · 1 ouro' },
    { tipo: 'produto_descricao', ic: '✍️', t: 'Escreva a descrição', d: 'Uma descrição com pelo menos 40 caracteres.', xp: '+10 XP · 1 ouro' },
    { tipo: 'produto_entrega', ic: '🚚', t: 'Configure a entrega', d: 'Arquivo, link ou pelo menos uma aula publicada.', xp: '+10 XP · 1 ouro' },
    { tipo: 'produto_afiliados', ic: '🤝', t: 'Abra para afiliados', d: 'Defina uma comissão para afiliados venderem.', xp: '+10 XP · 1 ouro' },
    { tipo: 'produto_publicado', ic: '🚀', t: 'Publique na vitrine', d: 'Coloque o produto à venda no Estúdio.', xp: '+15 XP · 2 ouro' },
    { tipo: 'venda', ic: '💰', t: 'Faça uma venda', d: 'Cada venda aprovada é o que mais faz você evoluir.', xp: '+200 XP + 2 XP por real · 20 ouro' },
    { tipo: 'venda_afiliado', ic: '🔗', t: 'Venda como afiliado', d: 'Uma venda feita pelo seu link de afiliado.', xp: '+120 XP · 12 ouro' },
  ];
  const PROVAS = [
    { missao: 'post_redes', ic: '📣', t: 'Poste seu produto nas redes', d: 'Cole o link do post (Instagram, TikTok, Facebook...).' },
    { missao: 'video_produto', ic: '🎬', t: 'Publique um vídeo do produto', d: 'Cole o link do vídeo (YouTube, Reels, TikTok).' },
    { missao: 'grupo_comunidade', ic: '👥', t: 'Divulgue numa comunidade', d: 'Cole o link da publicação no grupo ou fórum.' },
  ];

  // ---------- utilidades ----------
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rnd = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mult = (e) => Math.pow(1.8, e - 1);
  const estrelas = (e) => '★'.repeat(e);
  function toast(t) { let el = $('.jg-toast'); if (!el) { el = document.createElement('div'); el.className = 'jg-toast'; document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }

  async function api(acao, extra = {}) {
    const { data } = await _supabase.auth.getSession();
    const tok = data && data.session && data.session.access_token;
    if (!tok) throw new Error('Entre na sua conta para jogar.');
    const r = await fetch(SUPABASE_URL + '/functions/v1/jogo', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ acao, ...extra }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || 'Não foi possível falar com o servidor do jogo.');
    return j;
  }

  // ---------- sprites em pixel art (16x16, desenhados no código) ----------
  const CACHE = {};
  function sprite(id, inimigo, quadro) {
    const k = id + (inimigo ? 'i' : 'a') + quadro;
    if (CACHE[k]) return CACHE[k];
    const u = U[id], c = CLAS[u.cla];
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
    const g = cv.getContext('2d');
    const px = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
    const arm = inimigo ? escurecer(c.arm, .45) : c.arm, sombra = inimigo ? escurecer(c.esc, .45) : c.esc;
    const ac = inimigo ? '#FF3B3B' : c.cor, olho = inimigo ? '#FF4040' : '#5FF2FF', visor = '#15161c';
    // armas atrás do corpo
    if (u.cl === 'Yumi') { px(2, 4, 1, 1, '#8B5A2B'); px(1, 5, 1, 7, '#8B5A2B'); px(2, 12, 1, 1, '#8B5A2B'); px(3, 5, 1, 7, '#d9d9d9'); }
    if (u.cl === 'Onmyoji') { px(13, 2, 1, 12, '#8B5A2B'); px(12, 0, 3, 2, ac); px(13, 0, 1, 1, '#fff'); }
    // pernas (2 quadros)
    const pa = quadro ? [3, 2] : [2, 3];
    px(5, 12, 2, pa[0], '#3A3F4B'); px(9, 12, 2, pa[1], '#3A3F4B');
    px(5, 12 + pa[0], 2, 1, '#1b1d24'); px(9, 12 + pa[1], 2, 1, '#1b1d24');
    // tronco
    px(4, 8, 8, 4, arm); px(4, 11, 8, 1, sombra); px(7, 8, 2, 3, ac);
    px(3, 8, 1, 3, sombra); px(12, 8, 1, 3, sombra);
    // cabeça / elmo
    const elmo = u.cl === 'Shinobi' ? sombra : arm;
    px(4, 2, 8, 6, elmo); px(4, 7, 8, 1, sombra);
    px(5, 4, 6, 2, visor); px(6, 4, 1, 1, olho); px(9, 4, 1, 1, olho);
    if (u.cl === 'Samurai') { px(7, 1, 2, 1, ac); px(3, 0, 1, 2, ac); px(4, 1, 1, 1, ac); px(12, 0, 1, 2, ac); px(11, 1, 1, 1, ac); }
    if (u.cl === 'Shinobi') { px(5, 6, 6, 1, visor); px(12, 6, 1, 1, ac); px(13, 7, 1, 1, ac); px(4, 3, 8, 1, ac); }
    if (u.cl === 'Onmyoji') { px(6, 0, 4, 2, visor); px(5, 1, 6, 1, visor); px(7, 2, 2, 1, ac); }
    if (u.cl === 'Yumi') { px(4, 3, 8, 1, ac); px(12, 3, 1, 1, ac); px(13, 4, 1, 1, ac); }
    // armas na frente
    if (u.cl === 'Samurai') { px(13, 2, 1, 7, '#E8EEF5'); px(13, 1, 1, 1, '#fff'); px(12, 9, 3, 1, ac); px(13, 10, 1, 1, '#5a3a1e'); }
    if (u.cl === 'Shinobi') { px(13, 7, 1, 3, '#E8EEF5'); px(13, 10, 1, 1, ac); px(2, 8, 1, 3, '#E8EEF5'); px(2, 11, 1, 1, ac); }
    CACHE[k] = cv; return cv;
  }
  function escurecer(hex, f) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255; const m = (v) => Math.round(v * (1 - f) + 30 * f); return 'rgb(' + m(r) + ',' + m(gg) + ',' + Math.round(b * (1 - f) + 50 * f) + ')'; }
  function miniatura(id, tam) { const cv = document.createElement('canvas'); cv.width = tam; cv.height = tam; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(sprite(id, false, 0), 0, 0, tam, tam); return cv; }

  // ---------- sinergias ----------
  function contarSinergias(lista) {
    const ids = [...new Set(lista.map((u) => u.id))];
    const n = {};
    for (const id of ids) { n[U[id].cla] = (n[U[id].cla] || 0) + 1; n[U[id].cl] = (n[U[id].cl] || 0) + 1; }
    return n;
  }
  const nivelSin = (c) => (c >= 4 ? 2 : c >= 2 ? 1 : 0);

  // ---------- estado ----------
  const S = { perfil: null, time: [], banco: [], ouro: 0, loja: [], sel: null, luta: null, provas: [], tipos: [], hist: [], uid: null, salvando: null };
  let raiz, cv, ctx, cs = 60, ox = 0;

  function lojaNova() {
    const nv = S.perfil ? S.perfil.nivel : 1;
    const pesos = nv <= 2 ? [1, 0, 0] : nv <= 4 ? [.75, .25, 0] : nv <= 6 ? [.55, .35, .1] : [.4, .4, .2];
    const r = Math.random;
    S.loja = Array.from({ length: 5 }, () => { const x = r(); const custo = x < pesos[0] ? 1 : x < pesos[0] + pesos[1] ? 2 : 3; const op = IDS.filter((i) => U[i].custo === custo); return op[Math.floor(r() * op.length)]; });
    guardarLoja();
  }
  const chaveLoja = () => 'infx_loja_' + (S.uid || 'x');
  function guardarLoja() { try { localStorage.setItem(chaveLoja(), JSON.stringify(S.loja)); } catch (e) { /* sem armazenamento */ } }
  function lerLoja() { try { const l = JSON.parse(localStorage.getItem(chaveLoja()) || 'null'); if (Array.isArray(l) && l.length === 5 && l.every((x) => x === null || U[x])) { S.loja = l; return true; } } catch (e) { /* ignora */ } return false; }

  // ---------- montagem da tela ----------
  function montar() {
    raiz = document.getElementById('jogo-raiz');
    if (!raiz || raiz.dataset.ok) return;
    raiz.dataset.ok = '1';
    raiz.innerHTML = `
    <div class="jg">
      <div class="jg-top">
        <div class="jg-nivel"><div><small>Nível</small><b id="jg-nv">1</b></div><div><small>Seu guerreiro</small><span id="jg-nome">Arena InfynixHub</span></div></div>
        <div class="jg-xp"><div class="jg-xp-bar"><i id="jg-xpbar"></i></div><p id="jg-xptxt">Carregando...</p></div>
        <div class="jg-stats"><span class="jg-pill ouro">🪙 <span id="jg-ouro">0</span> ouro</span><span class="jg-pill">⚔️ Fase <span id="jg-fase">1</span></span><span class="jg-pill">🏆 <span id="jg-vd">0V · 0D</span></span><span class="jg-pill">👥 <span id="jg-lim">0/3</span> no tabuleiro</span></div>
      </div>
      <div class="jg-grid">
        <div class="jg-palco">
          <div class="jg-palco-h"><div><h3>Fase <em id="jg-fase2">1</em> · <span id="jg-inimigo">Ronins da Névoa</span></h3><p>Clique num guerreiro e depois numa casa para mover. Os inimigos aparecem em cima.</p></div><button class="jg-btn" id="jg-lutar">⚔️ Lutar</button></div>
          <canvas id="jg-cv"></canvas>
          <div class="jg-info" id="jg-info">Selecione um guerreiro para ver os detalhes.</div>
          <div class="jg-loja">
            <div class="jg-cartas" id="jg-cartas"></div>
            <div class="jg-acoes"><button class="jg-btn sec" id="jg-rolar">🔄 Nova loja · 2 🪙</button><button class="jg-btn sec" id="jg-vender" disabled>Vender</button></div>
          </div>
          <div class="jg-res" id="jg-res"><div><h2 id="jg-res-t">Vitória</h2><p id="jg-res-p"></p><button class="jg-btn" id="jg-res-ok">Continuar</button></div></div>
        </div>
        <div class="jg-lado">
          <div class="jg-box"><h4>Sinergias</h4><div id="jg-sin"></div></div>
          <div class="jg-box"><h4>Como evoluir</h4><p style="margin:0;font-size:13px;color:#b9b9c3;line-height:1.5">Vendas dão o XP de verdade. Criar produto, imagem e descrição também ajudam, mas pouco. Subir de nível libera mais guerreiros no tabuleiro.</p><button class="jg-btn sec" id="jg-coletar" style="width:100%;margin-top:12px">🪙 Coletar ouro das tarefas</button></div>
        </div>
      </div>
      <div class="jg-abas"><button class="on" data-p="missoes">Missões</button><button data-p="hist">Histórico de XP</button><button data-p="roster">Guerreiros</button><button data-p="adm" id="jg-aba-adm" hidden>Aprovar provas</button></div>
      <div class="jg-painel on" id="jg-p-missoes"><div class="jg-missoes" id="jg-missoes"></div></div>
      <div class="jg-painel" id="jg-p-hist"><div class="jg-box"><ul class="jg-hist" id="jg-hist"></ul></div></div>
      <div class="jg-painel" id="jg-p-roster"><div class="jg-roster" id="jg-roster"></div></div>
      <div class="jg-painel" id="jg-p-adm"><div class="jg-adm" id="jg-adm"></div></div>
    </div>`;
    cv = $('#jg-cv'); ctx = cv.getContext('2d');
    cv.addEventListener('click', clique);
    $('#jg-lutar').onclick = lutar;
    $('#jg-rolar').onclick = rolar;
    $('#jg-vender').onclick = vender;
    $('#jg-coletar').onclick = coletar;
    $('#jg-res-ok').onclick = () => { $('#jg-res').classList.remove('on'); S.luta = null; desenhar(); };
    raiz.querySelectorAll('.jg-abas button').forEach((b) => b.onclick = () => {
      raiz.querySelectorAll('.jg-abas button').forEach((x) => x.classList.toggle('on', x === b));
      raiz.querySelectorAll('.jg-painel').forEach((p) => p.classList.toggle('on', p.id === 'jg-p-' + b.dataset.p));
      if (b.dataset.p === 'adm') carregarAdm();
    });
    roster();
    addEventListener('resize', medir);
    medir();
    requestAnimationFrame(laco);
  }

  function medir() {
    if (!cv) return;
    // cabe na largura E na altura da tela: tabuleiro + banco + loja visíveis sem rolar
    const w = Math.min(cv.parentElement.clientWidth - 4, 600);
    const livreH = Math.max(260, (innerHeight || 800) - 250);
    cs = Math.max(28, Math.floor(Math.min(w / 9, livreH / (ROWS + 1.5))));
    ox = cs;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = cs * 9, H = cs * ROWS + Math.round(cs * .5) + cs;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
  }
  const yBanco = () => cs * ROWS + Math.round(cs * .5);

  // ---------- dados ----------
  async function carregar() {
    montar();
    try {
      const { data } = await _supabase.auth.getUser();
      S.uid = data && data.user && data.user.id;
      const j = await api('sync');
      aplicarPerfil(j.perfil);
      S.hist = j.historico || []; S.tipos = j.missoes || [];
      if (!lerLoja()) lojaNova();
      if (S.uid === ADMIN) $('#jg-aba-adm').hidden = false;
      try { const r = await _supabase.from('jogo_provas').select('missao,status,link').eq('user_id', S.uid); S.provas = r.data || []; } catch (e) { S.provas = []; }
      atualizarTudo();
    } catch (e) { $('#jg-xptxt').textContent = e.message; toast(e.message); }
  }
  function aplicarPerfil(p) {
    S.perfil = p; S.ouro = p.ouro; S.time = (p.time || []).filter(Boolean); S.banco = (p.banco || []).filter(Boolean);
  }
  function atualizarTudo() { topo(); cartas(); sinergias(); missoes(); historico(); desenhar(); }

  function topo() {
    const p = S.perfil; if (!p) return;
    $('#jg-nv').textContent = p.nivel;
    const base = p.nivel_base || 0, prox = p.prox_nivel;
    const pct = prox ? Math.min(100, Math.round(((p.xp - base) / (prox - base)) * 100)) : 100;
    $('#jg-xpbar').style.width = pct + '%';
    $('#jg-xptxt').textContent = prox ? `${p.xp} XP · faltam ${prox - p.xp} XP para o nível ${p.nivel + 1}` : `${p.xp} XP · nível máximo`;
    $('#jg-ouro').textContent = S.ouro;
    $('#jg-fase').textContent = p.fase; $('#jg-fase2').textContent = p.fase;
    $('#jg-inimigo').textContent = INIMIGOS[(p.fase - 1) % INIMIGOS.length];
    $('#jg-vd').textContent = `${p.vitorias}V · ${p.derrotas}D`;
    $('#jg-lim').textContent = `${S.time.length}/${p.limite_time}`;
    const nome = (document.querySelector('.user-name') || {}).textContent;
    if (nome && nome.trim()) $('#jg-nome').textContent = nome.trim();
    $('#jg-rolar').disabled = S.ouro < 2 || !!S.luta;
  }

  function cartas() {
    const box = $('#jg-cartas'); box.innerHTML = '';
    S.loja.forEach((id, i) => {
      const d = document.createElement('div');
      if (!id) { d.className = 'jg-carta vazia'; d.innerHTML = '<b>—</b>'; box.appendChild(d); return; }
      const u = U[id];
      d.className = 'jg-carta c' + u.custo;
      d.title = `${u.nome} · ${u.cla} / ${u.cl} · ${HAB[u.hab]}`;
      d.appendChild(miniatura(id, 48));
      d.insertAdjacentHTML('beforeend', `<span class="custo">${u.custo} 🪙</span><b>${u.nome}</b><small>${u.cla} · ${u.cl}</small>`);
      d.onclick = () => comprar(i);
      box.appendChild(d);
    });
  }

  function sinergias() {
    const n = contarSinergias(S.time), box = $('#jg-sin');
    const todos = [...Object.keys(CLAS), ...Object.keys(CLASSES)].sort((a, b) => (n[b] || 0) - (n[a] || 0));
    box.innerHTML = todos.map((t) => {
      const c = n[t] || 0, lv = nivelSin(c), info = CLAS[t] || CLASSES[t];
      const efeito = lv ? info.ef[lv - 1] : info.ef[0] + ' com 2';
      return `<div class="jg-sin${lv ? ' on' : ''}"><i style="background:${info.cor}"></i><span>${t} ${c}/${c >= 2 ? 4 : 2}</span><em>${esc(efeito)}</em></div>`;
    }).join('');
  }

  function missoes() {
    const feitas = new Set(S.tipos);
    let h = MISSOES.map((m) => `<div class="jg-missao${feitas.has(m.tipo) ? ' feita' : ''}"><div class="ic">${feitas.has(m.tipo) ? '✓' : m.ic}</div><div><b>${m.t}</b><p>${m.d}</p><span class="xp">${m.xp}</span>${feitas.has(m.tipo) ? '<span class="jg-tag ok" style="margin-left:6px">Concluída</span>' : ''}</div></div>`).join('');
    h += PROVAS.map((m) => {
      const pr = S.provas.filter((p) => p.missao === m.missao);
      const ap = pr.find((p) => p.status === 'aprovada'), pe = pr.find((p) => p.status === 'pendente'), rc = pr.find((p) => p.status === 'recusada');
      const estado = ap ? '<span class="jg-tag ok">Aprovada</span>' : pe ? '<span class="jg-tag">Em análise</span>' : `${rc ? '<span class="jg-tag no">Recusada, envie outro link</span>' : ''}<div class="prova"><input type="url" placeholder="https://..." data-m="${m.missao}"><button data-m="${m.missao}">Enviar</button></div>`;
      return `<div class="jg-missao${ap ? ' feita' : ''}"><div class="ic">${ap ? '✓' : m.ic}</div><div style="flex:1;min-width:0"><b>${m.t}</b><p>${m.d}</p><span class="xp">+25 XP · 3 ouro quando aprovada</span><br>${estado}</div></div>`;
    }).join('');
    const box = $('#jg-missoes'); box.innerHTML = h;
    box.querySelectorAll('.prova button').forEach((b) => b.onclick = async () => {
      const inp = box.querySelector(`input[data-m="${b.dataset.m}"]`);
      b.disabled = true;
      try { await api('prova', { missao: b.dataset.m, link: inp.value.trim() }); S.provas.push({ missao: b.dataset.m, status: 'pendente' }); missoes(); toast('Prova enviada! Assim que for aprovada, o XP entra.'); }
      catch (e) { toast(e.message); b.disabled = false; }
    });
  }

  function historico() {
    const box = $('#jg-hist');
    box.innerHTML = S.hist.length ? S.hist.map((e) => `<li><span>${esc(e.descricao)}</span><b>+${e.xp} XP</b></li>`).join('') : '<li><span>Ainda sem XP. Comece pelas missões: crie um produto ou faça sua primeira venda.</span></li>';
  }

  function roster() {
    const box = $('#jg-roster'); box.innerHTML = '';
    IDS.slice().sort((a, b) => U[a].custo - U[b].custo).forEach((id) => {
      const u = U[id], d = document.createElement('div'); d.className = 'jg-heroi';
      d.appendChild(miniatura(id, 56));
      d.insertAdjacentHTML('beforeend', `<div><b>${u.nome} <span style="color:#FFC93C;font-size:12px">${u.custo} 🪙</span></b><small>${u.cla} · ${u.cl} · ${u.rng > 1 ? 'à distância' : 'corpo a corpo'}</small><small>${HAB[u.hab]}</small></div>`);
      box.appendChild(d);
    });
  }

  async function carregarAdm() {
    const box = $('#jg-adm'); box.innerHTML = '<div class="jg-carregando">Carregando provas...</div>';
    const r = await _supabase.from('jogo_provas').select('id,user_id,missao,link,status,criado_em').eq('status', 'pendente').order('criado_em', { ascending: true });
    if (r.error) { box.innerHTML = '<div class="jg-carregando">Não foi possível carregar.</div>'; return; }
    if (!r.data.length) { box.innerHTML = '<div class="jg-carregando">Nenhuma prova esperando aprovação.</div>'; return; }
    const nome = (m) => (PROVAS.find((p) => p.missao === m) || {}).t || m;
    box.innerHTML = r.data.map((p) => `<div class="jg-adm-item"><b>${esc(nome(p.missao))}</b><a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">${esc(p.link)}</a><button class="jg-btn" data-id="${p.id}" data-s="aprovada">Aprovar</button><button class="jg-btn sec" data-id="${p.id}" data-s="recusada">Recusar</button></div>`).join('');
    box.querySelectorAll('button').forEach((b) => b.onclick = async () => {
      b.disabled = true;
      const u = await _supabase.from('jogo_provas').update({ status: b.dataset.s }).eq('id', b.dataset.id);
      if (u.error) { toast('Não foi possível salvar.'); b.disabled = false; return; }
      b.closest('.jg-adm-item').remove(); toast(b.dataset.s === 'aprovada' ? 'Aprovada. O XP entra na próxima vez que a pessoa abrir o jogo.' : 'Recusada.');
    });
  }

  // ---------- ações da loja ----------
  async function comprar(i) {
    if (S.luta) return;
    const id = S.loja[i]; if (!id) return;
    if (S.ouro < U[id].custo) return toast('Ouro insuficiente.');
    try { const j = await api('comprar', { id }); S.ouro = j.ouro; S.time = j.time; S.banco = j.banco; S.loja[i] = null; guardarLoja(); S.sel = null; atualizarTudo(); toast(`${U[id].nome} entrou no seu banco.`); }
    catch (e) { toast(e.message); }
  }
  async function rolar() {
    if (S.luta || S.ouro < 2) return;
    try { const j = await api('rolar'); S.ouro = j.ouro; lojaNova(); topo(); cartas(); } catch (e) { toast(e.message); }
  }
  async function vender() {
    if (!S.sel || S.luta) return;
    const lista = S.sel.onde === 'time' ? S.time : S.banco, u = lista[S.sel.i];
    if (!u) return;
    try { await salvarAgora(); const j = await api('vender', { de: S.sel.onde, i: S.sel.i }); S.ouro = j.ouro; S.time = j.time; S.banco = j.banco; S.sel = null; atualizarTudo(); toast(`${U[u.id].nome} vendido.`); }
    catch (e) { toast(e.message); }
  }
  async function coletar() {
    try { const j = await api('resgatar_ouro'); S.ouro = j.ouro; topo(); toast(j.resgatado ? `+${j.resgatado} ouro coletado das suas tarefas!` : 'Nenhum ouro novo. Faça tarefas e vendas para ganhar mais.'); }
    catch (e) { toast(e.message); }
  }

  // ---------- tabuleiro ----------
  const celula = (c, r) => ({ x: ox + c * cs, y: r * cs });
  function noTime(c, l) { return S.time.findIndex((u) => u.p && u.p.c === c && u.p.l === l); }

  function clique(ev) {
    if (S.luta) return;
    const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
    let alvo = null;
    if (y >= yBanco() && y < yBanco() + cs) { const i = Math.floor(x / cs); if (i >= 0 && i < BANCO) alvo = { tipo: 'banco', i }; }
    else { const c = Math.floor((x - ox) / cs), r = Math.floor(y / cs); if (c >= 0 && c < COLS && r >= 4 && r < 8) alvo = { tipo: 'tab', c, l: r - 4 }; }
    if (!alvo) { S.sel = null; info(); desenhar(); return; }

    if (!S.sel) {
      if (alvo.tipo === 'tab') { const i = noTime(alvo.c, alvo.l); if (i >= 0) S.sel = { onde: 'time', i }; }
      else if (S.banco[alvo.i]) S.sel = { onde: 'banco', i: alvo.i };
      info(); desenhar(); return;
    }
    const sel = S.sel; S.sel = null;
    if (sel.onde === 'time') {
      const u = S.time[sel.i];
      if (alvo.tipo === 'tab') {
        const j = noTime(alvo.c, alvo.l);
        if (j === sel.i) { info(); desenhar(); return; }
        if (j >= 0) S.time[j].p = { ...u.p };
        u.p = { c: alvo.c, l: alvo.l };
      } else {
        const b2 = S.banco[alvo.i];
        if (b2) { S.banco[alvo.i] = { id: u.id, e: u.e }; S.time[sel.i] = { id: b2.id, e: b2.e, p: u.p }; }
        else { if (S.time.length <= 1) { toast('O time precisa de pelo menos 1 guerreiro.'); info(); desenhar(); return; } S.time.splice(sel.i, 1); S.banco.push({ id: u.id, e: u.e }); }
      }
    } else {
      const u = S.banco[sel.i];
      if (alvo.tipo === 'tab') {
        const j = noTime(alvo.c, alvo.l);
        if (j >= 0) { const t = S.time[j]; S.time[j] = { id: u.id, e: u.e, p: t.p }; S.banco[sel.i] = { id: t.id, e: t.e }; }
        else {
          if (S.time.length >= S.perfil.limite_time) { toast(`Seu nível permite ${S.perfil.limite_time} guerreiros no tabuleiro. Venda mais para subir de nível.`); info(); desenhar(); return; }
          S.banco.splice(sel.i, 1); S.time.push({ id: u.id, e: u.e, p: { c: alvo.c, l: alvo.l } });
        }
      } else if (alvo.i !== sel.i) {
        if (S.banco[alvo.i]) { const t = S.banco[alvo.i]; S.banco[alvo.i] = u; S.banco[sel.i] = t; }
      }
    }
    topo(); sinergias(); info(); desenhar(); salvarDepois();
  }

  function salvarDepois() { clearTimeout(S.salvando); S.salvando = setTimeout(salvarAgora, 500); }
  async function salvarAgora() {
    if (!S.salvando) return;
    clearTimeout(S.salvando); S.salvando = null;
    try { const j = await api('posicionar', { time: S.time, banco: S.banco }); S.time = j.time; S.banco = j.banco; }
    catch (e) { toast(e.message); }
  }

  function info() {
    const el = $('#jg-info'), vb = $('#jg-vender');
    if (!S.sel) { el.textContent = 'Selecione um guerreiro para ver os detalhes.'; vb.disabled = true; vb.textContent = 'Vender'; return; }
    const u = (S.sel.onde === 'time' ? S.time : S.banco)[S.sel.i], d = U[u.id], m = mult(u.e);
    el.innerHTML = `<b>${d.nome} ${estrelas(u.e)}</b> · ${d.cla} / ${d.cl} · Vida ${Math.round(d.hp * m)} · Ataque ${Math.round(d.atk * m)} · ${HAB[d.hab]}. Clique numa casa para mover.`;
    vb.disabled = false; vb.textContent = `Vender · +${d.custo * Math.pow(3, u.e - 1)} 🪙`;
  }

  // ---------- inimigos da fase ----------
  function inimigosDaFase(fase) {
    const r = rnd(fase * 9973 + 17);
    const n = Math.min(1 + Math.floor(fase / 2), 9);
    const maxCusto = fase < 4 ? 1 : fase < 8 ? 2 : 3;
    const usados = new Set(), lista = [];
    for (let k = 0; k < n; k++) {
      const op = IDS.filter((i) => U[i].custo <= maxCusto);
      const id = op[Math.floor(r() * op.length)];
      let e = 1;
      if (fase >= 6 && r() < (fase - 5) * 0.12) e = 2;
      if (fase >= 14 && r() < (fase - 13) * 0.08) e = 3;
      const longe = U[id].rng > 1;
      let c, l, t = 0;
      do { c = Math.floor(r() * COLS); l = longe ? 2 + Math.floor(r() * 2) : Math.floor(r() * 2); t++; } while (usados.has(c + ',' + l) && t < 50);
      if (usados.has(c + ',' + l)) for (let a = 0; a < 28; a++) { const cc = a % 7, ll = Math.floor(a / 7); if (!usados.has(cc + ',' + ll)) { c = cc; l = ll; break; } }
      usados.add(c + ',' + l);
      lista.push({ id, e, p: { c, l } });
    }
    return lista;
  }

  // ---------- simulação da luta ----------
  function criarLado(lista, lado, hpMul) {
    const n = contarSinergias(lista);
    const lv = (t) => nivelSin(n[t] || 0);
    const b = {
      arm: [0, 20, 50][lv('Samurai')], crit: [0.05, 0.25, 0.5][lv('Shinobi')], amp: [1, 1.25, 1.6][lv('Onmyoji')],
      as: [1, 1.2, 1.45][lv('Yumi')], cura: [0, 0.02, 0.04][lv('Hikari')], esq: [0, 0.15, 0.3][lv('Kage')],
      dano: [1, 1.12, 1.3][lv('Ryu')], mana: [0, 20, 40][lv('Kitsune')],
    };
    return lista.map((u) => {
      const d = U[u.id], m = mult(u.e);
      const r = lado === 'a' ? 4 + u.p.l : 3 - u.p.l;
      const temCla = (t) => d.cla === t || d.cl === t;
      return {
        id: u.id, e: u.e, lado, x: u.p.c + .5, y: r + .5,
        max: Math.round(d.hp * m * hpMul), hp: Math.round(d.hp * m * hpMul), atk: d.atk * m * hpMul, as: d.as * (temCla('Yumi') ? b.as : 1), rng: d.rng, hab: d.hab,
        arm: 15 + (temCla('Samurai') ? b.arm : 0), crit: temCla('Shinobi') ? b.crit : 0.05, amp: temCla('Onmyoji') ? b.amp : 1,
        cura: temCla('Hikari') ? b.cura : 0, esq: temCla('Kage') ? b.esq : 0, dano: temCla('Ryu') ? b.dano : 1,
        mana: temCla('Kitsune') ? b.mana : 0, cd: 0.3 + Math.random() * 0.3, vivo: true, alvo: null, flash: 0, lunge: 0, quadro: 0, qt: Math.random(),
      };
    });
  }

  function lutar() {
    if (S.luta || !S.perfil) return;
    if (!S.time.length) return toast('Coloque pelo menos 1 guerreiro no tabuleiro.');
    salvarAgora();
    const fase = S.perfil.fase;
    const hpMul = 1 + Math.max(0, fase - 8) * 0.05;
    S.sel = null; info();
    S.luta = { t: 0, fase, us: [...criarLado(S.time, 'a', 1), ...criarLado(inimigosDaFase(fase), 'b', hpMul)], proj: [], txt: [], fim: null };
    $('#jg-lutar').disabled = true; topo();
  }

  function dano(alvo, val, fonte, crit) {
    if (!alvo.vivo) return;
    if (fonte && Math.random() < alvo.esq) { S.luta.txt.push({ x: alvo.x, y: alvo.y - .4, t: 'esquiva', c: '#B57BFF', v: 0 }); return; }
    const real = Math.round(val * (100 / (100 + alvo.arm)));
    alvo.hp -= real; alvo.flash = .12; alvo.mana = Math.min(100, alvo.mana + 5);
    S.luta.txt.push({ x: alvo.x + (Math.random() - .5) * .3, y: alvo.y - .4, t: String(real), c: crit ? '#FFC93C' : '#fff', v: 0, g: crit });
    if (alvo.hp <= 0) { alvo.hp = 0; alvo.vivo = false; }
  }

  function habilidade(u, inim, alid) {
    const a = u.alvo;
    S.luta.txt.push({ x: u.x, y: u.y - .7, t: '✦', c: CLAS[U[u.id].cla].cor, v: 0 });
    if (u.hab === 'golpe') dano(a, u.atk * 2.5 * u.amp * u.dano, null, true);
    else if (u.hab === 'flecha') S.luta.proj.push({ x: u.x, y: u.y, alvo: a, val: u.atk * 3 * u.amp * u.dano, cor: '#FFF2B0', big: true, crit: true });
    else if (u.hab === 'salto') {
      const fundo = inim.slice().sort((p, q) => (u.lado === 'a' ? p.y - q.y : q.y - p.y))[0];
      if (fundo) { u.x = fundo.x + (Math.random() - .5) * .6; u.y = fundo.y + (u.lado === 'a' ? -.7 : .7); u.alvo = fundo; dano(fundo, u.atk * 2 * u.amp * u.dano, null, true); }
    } else if (u.hab === 'orbe') {
      S.luta.proj.push({ x: u.x, y: u.y, alvo: a, area: 1.4, val: u.atk * 2.2 * u.amp * u.dano, cor: CLAS[U[u.id].cla].cor, big: true, lado: u.lado });
    } else if (u.hab === 'cura') {
      const f = alid.slice().sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
      if (f) { const v = Math.round(u.atk * 4 * u.amp); f.hp = Math.min(f.max, f.hp + v); S.luta.txt.push({ x: f.x, y: f.y - .4, t: '+' + v, c: '#3DDC97', v: 0 }); }
    }
  }

  function passo(dt) {
    const L = S.luta; if (!L || L.fim) return;
    L.t += dt;
    const vivos = L.us.filter((u) => u.vivo);
    for (const u of vivos) {
      u.qt += dt * 4; u.quadro = Math.floor(u.qt) % 2; u.flash = Math.max(0, u.flash - dt); u.lunge = Math.max(0, u.lunge - dt * 4);
      if (!u.vivo) continue;
      const inim = vivos.filter((v) => v.vivo && v.lado !== u.lado), alid = vivos.filter((v) => v.vivo && v.lado === u.lado);
      if (!inim.length) break;
      if (u.cura) u.hp = Math.min(u.max, u.hp + u.max * u.cura * dt);
      if (!u.alvo || !u.alvo.vivo) u.alvo = inim.reduce((m, v) => (Math.hypot(v.x - u.x, v.y - u.y) < Math.hypot(m.x - u.x, m.y - u.y) ? v : m), inim[0]);
      const a = u.alvo, d = Math.hypot(a.x - u.x, a.y - u.y);
      if (d <= u.rng + 0.15) {
        u.cd -= dt;
        if (u.cd <= 0) {
          u.cd = 1 / u.as; u.lunge = 1;
          if (u.mana >= 100) { u.mana = 0; habilidade(u, inim, alid); }
          else {
            const crit = Math.random() < u.crit, val = u.atk * u.dano * (crit ? 1.8 : 1);
            if (u.rng > 1) L.proj.push({ x: u.x, y: u.y, alvo: a, val, cor: u.lado === 'a' ? CLAS[U[u.id].cla].cor : '#ff5a5a', crit, fonte: u });
            else dano(a, val, u, crit);
            u.mana = Math.min(100, u.mana + 12);
          }
        }
      } else {
        const vel = 1.7 * dt;
        u.x += ((a.x - u.x) / d) * vel; u.y += ((a.y - u.y) / d) * vel;
      }
      // não deixa dois guerreiros em cima um do outro
      for (const o of alid) if (o !== u) { const dx = u.x - o.x, dy = u.y - o.y, dd = Math.hypot(dx, dy); if (dd < .6 && dd > 0.001) { const f = (.6 - dd) * .5; u.x += (dx / dd) * f; u.y += (dy / dd) * f; } }
      u.x = Math.max(.3, Math.min(COLS - .3, u.x)); u.y = Math.max(.3, Math.min(ROWS - .3, u.y));
    }
    for (const p of L.proj) {
      const dx = p.alvo.x - p.x, dy = p.alvo.y - p.y, d = Math.hypot(dx, dy), v = 9 * dt;
      if (d <= v) {
        p.fim = true;
        if (p.area) L.us.filter((o) => o.vivo && o.lado !== p.lado && Math.hypot(o.x - p.alvo.x, o.y - p.alvo.y) <= p.area).forEach((o) => dano(o, p.val, null, false));
        else dano(p.alvo, p.val, p.fonte, p.crit);
      } else { p.x += (dx / d) * v; p.y += (dy / d) * v; }
    }
    L.proj = L.proj.filter((p) => !p.fim);
    for (const t of L.txt) { t.v += dt; t.y -= dt * .8; }
    L.txt = L.txt.filter((t) => t.v < .9);
    const a = L.us.some((u) => u.vivo && u.lado === 'a'), b = L.us.some((u) => u.vivo && u.lado === 'b');
    if (!a || !b || L.t > 45) terminar(a && !b);
  }

  async function terminar(venceu) {
    const L = S.luta; L.fim = venceu ? 'v' : 'd';
    setTimeout(async () => {
      let texto = '';
      try {
        const j = await api('batalha', { fase: L.fase, venceu });
        S.ouro = j.ouro; S.perfil.fase = j.fase; S.perfil.vitorias = j.vitorias; S.perfil.derrotas = j.derrotas;
        texto = venceu ? `+${j.ganho} ouro. Próxima: fase ${j.fase}.` : `+${j.ganho} ouro de consolo. Reorganize o time e tente de novo.`;
      } catch (e) { texto = e.message; }
      lojaNova();
      $('#jg-res-t').textContent = venceu ? 'Vitória!' : 'Derrota';
      $('#jg-res-t').className = venceu ? 'v' : 'd';
      $('#jg-res-p').textContent = texto + ' A loja foi renovada de graça.';
      $('#jg-res').classList.add('on');
      $('#jg-lutar').disabled = false;
      topo(); cartas();
    }, 900);
  }

  // ---------- desenho ----------
  function desenharUnidade(x, y, id, e, inimigo, quadro, extra) {
    const t = cs * .82, px = x - t / 2, py = y - t / 2 - cs * .06;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + cs * .32, cs * .28, cs * .08, 0, 0, 7); ctx.fill();
    ctx.drawImage(sprite(id, inimigo, quadro), px, py, t, t);
    if (extra && extra.flash) { ctx.globalAlpha = .6; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(sprite(id, inimigo, quadro), px, py, t, t); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    if (e > 1) { ctx.fillStyle = '#FFC93C'; ctx.font = `800 ${Math.round(cs * .2)}px Inter Tight, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(estrelas(e), x, py + 2); }
  }

  function desenhar() {
    if (!ctx) return;
    const W = cs * 9, H = yBanco() + cs;
    ctx.clearRect(0, 0, W, H);
    // casas
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const { x, y } = celula(c, r), lado = r < 4;
      ctx.fillStyle = (r + c) % 2 ? (lado ? 'rgba(255,70,70,.06)' : 'rgba(255,255,255,.05)') : (lado ? 'rgba(255,70,70,.03)' : 'rgba(255,255,255,.025)');
      ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2);
    }
    ctx.strokeStyle = 'rgba(255,90,31,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(ox, cs * 4); ctx.lineTo(ox + cs * COLS, cs * 4); ctx.stroke(); ctx.setLineDash([]);
    // banco
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.font = `700 ${Math.max(10, Math.round(cs * .18))}px Inter Tight, sans-serif`; ctx.textAlign = 'left';
    ctx.fillText('BANCO', 4, yBanco() - 6);
    for (let i = 0; i < BANCO; i++) { ctx.fillStyle = 'rgba(255,255,255,.045)'; ctx.fillRect(i * cs + 2, yBanco() + 2, cs - 4, cs - 4); }

    S.banco.forEach((u, i) => {
      const x = i * cs, y = yBanco();
      if (S.sel && S.sel.onde === 'banco' && S.sel.i === i) { ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, cs - 6, cs - 6); }
      desenharUnidade(x + cs / 2, y + cs / 2, u.id, u.e, false, 0);
    });
    if (S.luta) {
      const L = S.luta;
      for (const u of L.us) {
        if (!u.vivo) continue;
        const a = u.alvo, lx = a ? (a.x - u.x) * u.lunge * .18 : 0, ly = a ? (a.y - u.y) * u.lunge * .18 : 0;
        const X = ox + (u.x + lx) * cs, Y = (u.y + ly) * cs;
        desenharUnidade(X, Y, u.id, u.e, u.lado === 'b', u.quadro, { flash: u.flash > 0 });
        const bw = cs * .7, bx = X - bw / 2, by = Y - cs * .55;
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx, by, bw, 5);
        ctx.fillStyle = u.lado === 'a' ? '#3DDC97' : '#ff5a5a'; ctx.fillRect(bx, by, bw * (u.hp / u.max), 5);
        ctx.fillStyle = '#5FB8FF'; ctx.fillRect(bx, by + 5, bw * (u.mana / 100), 2);
      }
      for (const p of L.proj) { ctx.fillStyle = p.cor; const s = p.big ? cs * .16 : cs * .08; ctx.shadowColor = p.cor; ctx.shadowBlur = 10; ctx.fillRect(ox + p.x * cs - s / 2, p.y * cs - s / 2, s, s); ctx.shadowBlur = 0; }
      for (const t of L.txt) { ctx.globalAlpha = 1 - t.v / .9; ctx.fillStyle = t.c; ctx.font = `800 ${Math.round(cs * (t.g ? .3 : .22))}px Inter Tight, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(t.t, ox + t.x * cs, t.y * cs); ctx.globalAlpha = 1; }
      return;
    }
    // prévia dos inimigos
    if (S.perfil) for (const u of inimigosDaFase(S.perfil.fase)) { const { x, y } = celula(u.p.c, 3 - u.p.l); desenharUnidade(x + cs / 2, y + cs / 2, u.id, u.e, true, (Math.floor(performance.now() / 500) + u.p.c) % 2); }
    // meu time
    S.time.forEach((u, i) => {
      if (!u.p) return;
      const { x, y } = celula(u.p.c, 4 + u.p.l);
      if (S.sel && S.sel.onde === 'time' && S.sel.i === i) { ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, cs - 6, cs - 6); }
      desenharUnidade(x + cs / 2, y + cs / 2, u.id, u.e, false, (Math.floor(performance.now() / 420) + i) % 2);
    });
  }

  let ult = 0;
  function laco(t) {
    const dt = Math.min(.05, (t - ult) / 1000 || 0); ult = t;
    if (raiz && raiz.offsetParent !== null) { if (S.luta) passo(dt); desenhar(); }
    requestAnimationFrame(laco);
  }

  window.abrirArena = () => { const el = document.querySelector("[onclick*=\"nav('jogo'\"]"); if (typeof nav === 'function' && el) nav('jogo', el); scrollTo({ top: 0, behavior: 'smooth' }); };
  let _resumo = null;
  window.InfynixJogo = { abrir: carregar, _S: S, _inimigos: inimigosDaFase,
    resumo: () => (_resumo = _resumo || api('sync').then((j) => j.perfil).catch(() => { _resumo = null; return null; })),
    mini: (id, tam) => (U[id] ? miniatura(id, tam) : null),
    nome: (id) => (U[id] ? U[id].nome : '') };
})();
