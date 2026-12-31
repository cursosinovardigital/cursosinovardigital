/* ===== ARENA InfynixHub =====
   Auto-batalha inspirada em jogos de tabuleiro tático. Personagens e nomes originais.
   O servidor (função "jogo") guarda XP, ouro, time e banco. Aqui ficam o desenho, a loja e a simulação da luta. */
(function () {
  'use strict';
  const ADMIN = '51c757ab-e262-4fa1-9b97-f2abbdc3850e';
  const COLS = 7, ROWS = 8, BANCO = 9;

  // ---------- catálogo ----------
  const CLAS = {
    'Aliança': { cor: '#FFD447', nome: 'Aliança', ef: ['cura 2% da vida/s', 'cura 4% da vida/s'] },
    Sombra: { cor: '#B57BFF', nome: 'Sombra', ef: ['15% de esquiva', '30% de esquiva'] },
    'Ancestral': { cor: '#7FD8FF', nome: 'Ancestral', ef: ['+20 mana inicial', '+40 mana inicial'] },
    'Fúria': { cor: '#FF5A3D', nome: 'Fúria', ef: ['+12% de dano', '+30% de dano'] },
  };
  const CLASSES = {
    Guerreiro: { cor: '#C0C7D1', ef: ['+20 armadura', '+50 armadura'] },
    'Ágil': { cor: '#8AE08A', ef: ['+20% de crítico', '+45% de crítico'] },
    Arcano: { cor: '#C08AFF', ef: ['+25% dano de habilidade', '+60% dano de habilidade'] },
    Atirador: { cor: '#C79A5B', ef: ['+20% vel. de ataque', '+45% vel. de ataque'] },
  };
  const HAB = {
    golpe: 'Golpe Brutal: corte forte no alvo',
    salto: 'Salto Sombrio: pula na linha de trás e ataca',
    orbe: 'Orbe Arcano: explosão em área',
    flecha: 'Flecha Perfurante: tiro triplo no alvo',
    cura: 'Luz Sagrada: cura o aliado mais ferido',
  };
  const U = {
    anao:     { nome: 'Anão', cla: 'Ancestral', cl: 'Guerreiro', custo: 1, hp: 720, atk: 46, as: .7,  rng: 1, hab: 'golpe' },
    elfa:     { nome: 'Elfa',  cla: 'Aliança',   cl: 'Atirador',      custo: 1, hp: 450, atk: 52, as: .8,  rng: 4, hab: 'flecha' },
    ladino:   { nome: 'Ladino',         cla: 'Sombra',    cl: 'Ágil',      custo: 1, hp: 500, atk: 55, as: .85, rng: 1, hab: 'salto' },
    orc:      { nome: 'Orc',   cla: 'Fúria',     cl: 'Guerreiro', custo: 2, hp: 950, atk: 58, as: .65, rng: 1, hab: 'golpe' },
    mago:     { nome: 'Mago',           cla: 'Ancestral', cl: 'Arcano',    custo: 2, hp: 560, atk: 50, as: .7,  rng: 3, hab: 'orbe' },
    paladino: { nome: 'Paladino',       cla: 'Aliança',   cl: 'Guerreiro', custo: 3, hp: 1050, atk: 72, as: .75, rng: 1, hab: 'cura' },
    necro:    { nome: 'Necromante',     cla: 'Sombra',    cl: 'Arcano',    custo: 4, hp: 860, atk: 92, as: .8,  rng: 3, hab: 'orbe' },
    drago:    { nome: 'Dragonato',      cla: 'Fúria',     cl: 'Guerreiro', custo: 5, hp: 1550, atk: 125, as: .8, rng: 1, hab: 'golpe' },
  };
  const IDS = Object.keys(U);
  // a loja mostra todos os personagens com custo até o nível dela; subir só acrescenta
  const naLoja = (n) => IDS.filter((i) => U[i].custo <= n), novosNv = (n) => IDS.filter((i) => U[i].custo === n);
  const CUSTO_LOJA = [0, 4, 8, 14, 20];
  const lojaNv = () => (S.perfil && S.perfil.loja_nivel) || 1;
  U.heroi = { nome: 'Herói', cla: 'Aliança', cl: 'Guerreiro', custo: 0, hp: 600, atk: 50, as: .8, rng: 1, hab: 'golpe' };
  const INIMIGOS = ['Bandidos da Névoa', 'Culto da Lua Rubra', 'Horda do Vale', 'Guarda de Ferro', 'Ladrões da Cidade', 'Harpias do Pico', 'Mortos do Pântano', 'Dragões do Abismo'];

  // itens dos personagens: saem dos baús do chefão e dos baús de venda
  const ITU = {
    espada:  { nome: 'Espada de Fogo', d: '+20% de ataque', cor: '#FF7A3A', p: 'M19 3l2 2-9.5 10.5-3-3zM7 12l5 5M8.5 15.5L4 20' },
    escudo:  { nome: 'Escudo Rúnico', d: '+25 de armadura e +10% de vida', cor: '#8FB8E8', p: 'M12 3l8 3v6c0 4.6-3.4 7.7-8 9-4.6-1.3-8-4.4-8-9V6zM12 8v8M8.5 11h7' },
    botas:   { nome: 'Botas do Vento', d: '+20% de velocidade de ataque', cor: '#6FE3C4', p: 'M8 3h6v9l6 3v5H6V10zM6 16h14M2 8h3M1 12h4' },
    cristal: { nome: 'Cristal Arcano', d: '+30% de habilidade e +20 de mana', cor: '#C08AFF', p: 'M12 2l6 7-6 13L6 9zM6 9h12M12 2v20' },
    presa:   { nome: 'Presa Sombria', d: '+20% de crítico', cor: '#FF5F8A', p: 'M7 3h10c1 8-2 14-5 18-3-4-6-10-5-18zM10 8h4' },
    amuleto: { nome: 'Amuleto da Vida', d: 'cura 2% da vida por segundo', cor: '#3DDC97', p: 'M12 20s-7-4.5-7-9.5A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.500C19 15.500 12 20 12 20zM9 4l3 3 3-3' },
  };
  const icoItem = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ITU[k].p}"/></svg>`;
  const mochila = () => Object.entries(INV().mochila || {}).filter(([k, n]) => ITU[k] && n > 0);
  // chefão a cada 5 fases
  const ehChefe = (f) => f % 5 === 0;
  const CHEFES = { anao: 'Rei Anão', elfa: 'Rainha Elfa', ladino: 'Mestre das Sombras', orc: 'Gork, o Esmagador', mago: 'Arquimago Sombrio', paladino: 'Paladino Caído', necro: 'Senhor dos Mortos', drago: 'Dragão Ancião' };
  const nomeFase = (f) => { const c = ehChefe(f) && inimigosDaFase(f)[0]; return c ? 'Chefão: ' + CHEFES[c.id] : INIMIGOS[(f - 1) % INIMIGOS.length]; };
  const JUROS = (o) => Math.min(3, Math.floor((o || 0) / 10));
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
  const mult = (e) => [0, 1, 1.8, 3.24][e];
  let SORTE = Math.random; // na sala ao vivo os dois jogadores usam o mesmo sorteio
  const hyp = (a, b) => Math.sqrt(a * a + b * b), grade = (v) => Math.round(v * 1048576) / 1048576;
  // evolução paga (+1 a +5): +12% de força por nível e aura que muda de cor
  const EVO_MAX = 5, custoEvo = (ev, custo) => [4, 8, 14, 22, 35][ev] + custo * 2, evm = (ev) => 1 + 0.12 * (ev || 0);
  const gastoEvo = (ev, custo) => { let t = 0; for (let i = 0; i < (ev || 0); i++) t += custoEvo(i, custo); return t; };
  const EVCOR = ['', '#3DDC97', '#4FA8FF', '#B57BFF', '#FFB23C', '#FF4F7B'], EVN = ['', 'Desperto', 'Raro', 'Épico', 'Lendário', 'Mítico'];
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
  const IMGS = {};
  ['anao', 'elfa', 'ladino', 'orc', 'mago', 'paladino', 'necro', 'drago'].forEach((id) => { const im = new Image(); im.onload = () => { for (const k in CACHE) if (k.startsWith(id)) delete CACHE[k]; }; im.src = '/assets/arena/herois/' + id + '.png?v=1'; IMGS[id] = im; });
  function sprite(id, inimigo, quadro) {
    const k = id + (inimigo ? 'i' : 'a');
    if (CACHE[k]) return CACHE[k];
    const im = IMGS[id], cv = document.createElement('canvas');
    if (!im || !im.complete || !im.naturalWidth) { cv.width = 1; cv.height = 1; return cv; }
    cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    if (inimigo) {
      // inimigo: virado para o outro lado e com um tom vermelho por cima
      g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(150,0,20,.38)'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over';
    } else g.drawImage(im, 0, 0);
    CACHE[k] = cv; return cv;
  }
  function escurecer(hex, f) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255; const m = (v) => Math.round(v * (1 - f) + 30 * f); return 'rgb(' + m(r) + ',' + m(gg) + ',' + Math.round(b * (1 - f) + 50 * f) + ')'; }
  function miniatura(id, tam) { const cv = document.createElement('canvas'); cv.width = tam; cv.height = tam; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const sp = sprite(id, false, 0), f = tam / Math.max(sp.width, sp.height), w = sp.width * f, h = sp.height * f; g.drawImage(sp, (tam - w) / 2, tam - h, w, h); if (sp.width < 2) setTimeout(() => { const n = miniatura(id, tam); cv.getContext('2d').drawImage(n, 0, 0); }, 400); return cv; }

  // ---------- sinergias ----------
  function contarSinergias(lista) {
    const ids = [...new Set(lista.map((u) => u.id))];
    const n = {};
    for (const id of ids) { n[U[id].cla] = (n[U[id].cla] || 0) + 1; n[U[id].cl] = (n[U[id].cl] || 0) + 1; }
    return n;
  }
  // o Herói também conta: a raça vale como clã e a classe vale como classe
  const HSIN = { humano: 'Aliança', elfo: 'Aliança', anao: 'Ancestral', orc: 'Fúria', guerreiro: 'Guerreiro', mago: 'Arcano', arqueiro: 'Atirador', ladino: 'Ágil' };
  const sinHeroi = () => { const h = heroiDados(); return h ? [HSIN[h.raca], HSIN[h.classe]] : []; };
  // no seu time cada personagem do tabuleiro conta, mesmo repetido
  function contarTime() {
    const n = {}, mais = (t) => { n[t] = (n[t] || 0) + 1; };
    S.time.forEach((u) => { mais(U[u.id].cla); mais(U[u.id].cl); }); sinHeroi().forEach(mais);
    return n;
  }
  function bonusSin(n) {
    const lv = (t) => nivelSin(n[t] || 0);
    return {
      arm: [0, 20, 50][lv('Guerreiro')], crit: [0.05, 0.25, 0.5][lv('Ágil')], amp: [1, 1.25, 1.6][lv('Arcano')],
      as: [1, 1.2, 1.45][lv('Atirador')], cura: [0, 0.02, 0.04][lv('Aliança')], esq: [0, 0.15, 0.3][lv('Sombra')],
      dano: [1, 1.12, 1.3][lv('Fúria')], mana: [0, 20, 40][lv('Ancestral')],
    };
  }
  const ICO = {
    loja: 'M4 8h16l-1.2 11.5H5.2zM8 8a4 4 0 0 1 8 0', time: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.3M18 14.5a6.5 6.5 0 0 1 3.5 5.5',
    pvp: 'M4 4l11 11M15 4h5v5L9 20M4 4v4M4 4h4M4 15l5 5M3 21l3-3M20 20l-4-4M20 15v5h-5',
    heroi: 'M12 3l8 3v6c0 4.6-3.4 7.7-8 9-4.6-1.3-8-4.4-8-9V6z', itens: 'M14.5 4H20v5.5L10 19l-5-5zM4 20l3.5-3.5M8.5 11.5l4 4', sin: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  };
  const ico = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;
  const nivelSin = (c) => (c >= 4 ? 2 : c >= 2 ? 1 : 0);

  // ---------- estado ----------
  const S = { perfil: null, time: [], banco: [], ouro: 0, sel: null, luta: null, provas: [], tipos: [], hist: [], uid: null, salvando: null };
  let raiz, cv, ctx, cs = 60, ox = 0;


  // ---------- montagem da tela ----------
  function montar() {
    raiz = document.getElementById('jogo-raiz');
    if (!raiz || raiz.dataset.ok) return;
    raiz.dataset.ok = '1';
    raiz.innerHTML = `
    <div class="jg">
      <div class="jg-banner">
        <canvas id="jg-ban-cv" aria-hidden="true"></canvas>
        <div class="jg-ban-t"><span class="jg-ban-k">Auto-batalha · temporada 1</span><h2>ARENA <em>INFYNIX</em></h2><p>Recrute heróis, monte o time e avance pelas fases. Cada venda real deixa você mais forte.</p></div>
        <div class="jg-ban-st">
          <div class="jg-nivel"><div class="jg-nv-c"><small>Nível</small><b id="jg-nv">1</b></div><div><small>Seu herói</small><span id="jg-nome">Arena InfynixHub</span></div></div>
          <div class="jg-xp"><div class="jg-xp-bar"><i id="jg-xpbar"></i></div><p id="jg-xptxt">Carregando...</p></div>
          <div class="jg-stats"><span class="jg-pill ouro">🪙 <span id="jg-ouro">0</span></span><span class="jg-pill">⚔️ Fase <span id="jg-fase">1</span></span><span class="jg-pill">🏆 <span id="jg-vd">0V · 0D</span></span><span class="jg-pill">👥 <span id="jg-lim">0/3</span></span></div>
        </div>
      </div>
      <div class="jg-obj" id="jg-obj"></div>
      <div class="jg-grid">
        <div class="jg-palco">
          <div class="jg-palco-h"><div class="jg-duelo" id="jg-duelo" hidden></div><div class="jg-fasebox"><h3>Fase <em id="jg-fase2">1</em> · <span id="jg-inimigo">Bandidos da Névoa</span></h3><p><span id="jg-tema">Cenário</span></p></div><button class="jg-btn jg-lutar" id="jg-lutar">Lutar</button></div>
          <ol class="jg-dica" id="jg-dica"></ol>
          <div class="jg-sinf" id="jg-sinf"></div>
          <div class="jg-arena" id="jg-arena"><canvas id="jg-fora" aria-hidden="true"></canvas><canvas id="jg-cv"></canvas><div class="jg-rcard" id="jg-rcard" hidden></div></div>
          <div class="jg-det" id="jg-det">
            <div class="jg-det-fig" id="jg-det-fig"></div>
            <div class="jg-det-c"><div id="jg-info">Toque num personagem do tabuleiro ou do banco para ver os atributos.</div></div>
            <div class="jg-det-a"><button class="jg-btn jg-evo" id="jg-evoluir" hidden>✦ Evoluir</button><button class="jg-btn sec" id="jg-ver" hidden>Ficha completa</button><button class="jg-btn sec" id="jg-vender" disabled>Vender</button></div>
          </div>
          <div class="jg-res" id="jg-res"><div><h2 id="jg-res-t">Vitória</h2><p id="jg-res-p"></p><div id="jg-res-x"></div><button class="jg-btn" id="jg-res-ok">Continuar</button></div></div>
        </div>
        <aside class="jg-side">
          <div class="jg-tabs">${[['loja', 'Loja'], ['time', 'Time'], ['heroi', 'Herói'], ['itens', 'Itens'], ['sin', 'Sinergias'], ['pvp', 'Duelos']].map(([k, n]) => `<button type="button" data-t="${k}" class="${k === 'loja' ? 'on' : ''}">${ico(k)}<span>${n}</span>${k === 'sin' ? '<i id="jg-sin-n"></i>' : ''}</button>`).join('')}</div>
          <div class="jg-tp on" id="jg-t-loja">
            <div class="jg-tp-h"><b>Recrutar</b><span id="jg-ouro2"></span></div>
            <div class="jg-cartas" id="jg-cartas"></div>
            <div class="jg-acoes"><button class="jg-btn sec" id="jg-subir">⬆ Loja Nv 1</button></div>
            <div class="jg-chances" id="jg-chances"></div>
          </div>
          <div class="jg-tp" id="jg-t-time"><div class="jg-tp-h"><b>Seu time</b><span id="jg-lim2"></span></div><div id="jg-timelista"></div></div>
          <div class="jg-tp" id="jg-t-heroi"><div id="jg-heroi-p"></div></div>
          <div class="jg-tp" id="jg-t-itens"><div id="jg-itens-p"></div></div>
          <div class="jg-tp" id="jg-t-pvp"><div id="jg-pvp"></div></div>
          <div class="jg-tp" id="jg-t-sin"><div id="jg-sin"></div>
            <h4 class="jg-tp-sub">Como funciona</h4><ul class="jg-como"><li><b>Para jogar:</b> recrute na loja, toque no personagem do banco, toque numa casa sua e aperte Lutar.</li><li><b>Loja:</b> os personagens liberados ficam sempre à venda. Subir o <b>nível da loja</b> acrescenta os mais fortes, sem tirar nenhum.</li><li><b>3 iguais</b> viram 1 com mais estrelas (bem mais forte).</li><li><b>Herói:</b> luta junto e não ocupa vaga. A arma dele dá bônus ao time todo.</li><li><b>Vagas no tabuleiro</b> sobem com o seu nível de vendas.</li><li>Perdeu? Os inimigos daquela fase ficam 10% mais fracos a cada derrota (até 30%).</li></ul>
            <button class="jg-btn sec" id="jg-coletar" style="width:100%;margin-top:12px">🪙 Coletar ouro das tarefas</button></div>
        </aside>
      </div>
      <div class="jg-abas"><button class="on" data-p="missoes">Missões</button><button data-p="hist">Histórico de XP</button><button data-p="roster">Personagens</button><button data-p="adm" id="jg-aba-adm" hidden>Aprovar provas</button><button data-p="admjogo" id="jg-aba-admjogo" hidden>⚙️ Admin do jogo</button></div>
      <div class="jg-painel on" id="jg-p-missoes"><div class="jg-box jg-diarias" id="jg-diarias"></div><div class="jg-missoes" id="jg-missoes"></div></div>
      <div class="jg-painel" id="jg-p-hist"><div class="jg-box"><ul class="jg-hist" id="jg-hist"></ul></div></div>
      <div class="jg-painel" id="jg-p-roster"><div class="jg-roster" id="jg-roster"></div></div>
      <div class="jg-painel" id="jg-p-adm"><div class="jg-adm" id="jg-adm"></div></div>
      <div class="jg-painel" id="jg-p-admjogo"><div class="jg-box" id="jg-admjogo"></div></div>
    </div>`;
    cv = $('#jg-cv'); ctx = cv.getContext('2d');
    cv.addEventListener('click', clique);
    ['#jg-info', '#jg-rcard'].forEach((q) => $(q).addEventListener('click', (e) => { const b = e.target.closest('[data-it]'); if (b) usarItem(b.dataset.it); }));
    $('#jg-lutar').onclick = () => lutar();
    $('#jg-subir').onclick = subirLoja;
    $('#jg-vender').onclick = vender;
    $('#jg-coletar').onclick = coletar;
    $('#jg-res-ok').onclick = () => { $('#jg-res').classList.remove('on'); S.luta = null; const d = S.pvp || S.sala; if (d) { S.pvp = null; S.sala = null; barraDuelo(); painelPvp(); atualizarTudo(); } dica(); desenhar(); };
    raiz.querySelectorAll('.jg-abas button').forEach((b) => b.onclick = () => {
      raiz.querySelectorAll('.jg-abas button').forEach((x) => x.classList.toggle('on', x === b));
      raiz.querySelectorAll('.jg-painel').forEach((p) => p.classList.toggle('on', p.id === 'jg-p-' + b.dataset.p));
      if (b.dataset.p === 'adm') carregarAdm();
      if (b.dataset.p === 'admjogo') painelAdmin();
      if (b.dataset.p === 'heroi') heroiPainel();
      if (b.dataset.p === 'itens') lojaItens();
    });
    raiz.querySelectorAll('.jg-tabs button').forEach((b) => b.onclick = () => abaLado(b.dataset.t));
    roster(); banner();
    addEventListener('resize', () => { medir(); banner(); });
    medir();
    requestAnimationFrame(laco);
  }

  function medir() {
    if (!cv) return;
    // o tabuleiro e o banco ocupam quase toda a altura da tela, sem passar da largura
    const w = Math.min(cv.parentElement.clientWidth - 4, 760);
    const livreH = Math.max(430, (innerHeight || 800) - 130);
    cs = Math.max(28, Math.floor(Math.min(w / 9, livreH / (ROWS + 1.5))));
    ox = cs;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = cs * 9, H = cs * ROWS + Math.round(cs * .5) + cs;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
    const fo = $('#jg-fora'); if (fo) { fo.width = fo.clientWidth; fo.height = fo.clientHeight; }
  }
  const yBanco = () => cs * ROWS + Math.round(cs * .5);

  // ---------- dados ----------
  async function carregar() {
    montar();
    try {
      const { data } = await _supabase.auth.getUser();
      S.uid = data && data.user && data.user.id;
      const j = await api('sync');
      aplicarPerfil(j.perfil); setTimeout(avisarPainel, 0);
      S.hist = j.historico || []; S.tipos = j.missoes || [];
      if (S.uid === ADMIN) { $('#jg-aba-adm').hidden = false; $('#jg-aba-admjogo').hidden = false; }
      try { const r = await _supabase.from('jogo_provas').select('missao,status,link').eq('user_id', S.uid); S.provas = r.data || []; } catch (e) { S.provas = []; }
      atualizarTudo();
      if (!heroiDados()) setTimeout(criarHeroi, 600); else if (S.perfil.baus_venda && !CONVITE) setTimeout(bauVenda, 700);
      if (CONVITE && heroiDados()) { const c = CONVITE; CONVITE = ''; abaLado('pvp'); entrarSala(c); }
    } catch (e) { $('#jg-xptxt').textContent = e.message; toast(e.message); }
  }
  // avisa o painel: a barra do topo, a foto e o cartão da Arena seguem este XP
  function avisaNivel(p) { if (p && p.nivel) window.dispatchEvent(new CustomEvent('infynix-nivel', { detail: { nivel: p.nivel, xp: p.xp, nivel_base: p.nivel_base, prox_nivel: p.prox_nivel } })); }
  function aplicarPerfil(p) {
    S.perfil = p; S.ouro = p.ouro; S.time = (p.time || []).filter(Boolean); S.banco = (p.banco || []).filter(Boolean);
    avisaNivel(p);
  }
  function atualizarTudo() { topo(); cartas(); sinergias(); missoes(); historico(); objetivo(); diarias(); heroiPainel(); lojaItens(); info(); desenhar(); }

  function topo() {
    const p = S.perfil; if (!p) return;
    $('#jg-nv').textContent = p.nivel;
    const base = p.nivel_base || 0, prox = p.prox_nivel;
    const pct = prox ? Math.min(100, Math.round(((p.xp - base) / (prox - base)) * 100)) : 100;
    $('#jg-xpbar').style.width = pct + '%';
    $('#jg-xptxt').textContent = prox ? `${p.xp} XP · faltam ${prox - p.xp} XP para o nível ${p.nivel + 1}` : `${p.xp} XP · nível máximo`;
    $('#jg-ouro').textContent = S.ouro;
    $('#jg-fase').textContent = p.fase; $('#jg-fase2').textContent = p.fase;
    $('#jg-inimigo').textContent = nomeFase(p.fase);
    $('#jg-vd').textContent = `${p.vitorias}V · ${p.derrotas}D`;
    $('#jg-lim').textContent = `${S.time.length}/${p.limite_time}`;
    $('#jg-nome').textContent = nomeHeroi();
    const tm = $('#jg-tema'); if (tm) tm.textContent = temaDaFase(p.fase).n;
    const o2 = $('#jg-ouro2'); if (o2) o2.textContent = `🪙 ${S.ouro} ouro`;
  }

  function cartas() {
    const nSin = contarTime();
    const box = $('#jg-cartas'); box.innerHTML = '';
    const ln = lojaNv(), sb = $('#jg-subir'), todos = [...S.time, ...S.banco];
    if (sb) { sb.textContent = ln >= 5 ? '⬆ Loja no máximo' : `⬆ Subir loja para o Nv ${ln + 1} · ${CUSTO_LOJA[ln]} 🪙`; sb.disabled = ln >= 5; }
    const chx = $('#jg-chances'); if (chx) chx.innerHTML = `<b>Loja Nv ${ln}</b> · ${naLoja(ln).length} de ${IDS.length} personagens liberados` + (ln < 5 ? ` <em>· o Nv ${ln + 1} acrescenta ${novosNv(ln + 1).map((i) => U[i].nome).join(' e ')}</em>` : '');
    [...IDS].sort((a, b) => U[a].custo - U[b].custo).forEach((id) => {
      const d = document.createElement('div'), u = U[id];
      if (u.custo > ln) {
        d.className = 'jg-carta trava'; d.title = `${u.nome} · ${HAB[u.hab]}`; d.appendChild(miniatura(id, 48));
        d.insertAdjacentHTML('beforeend', `<span class="custo">🔒 Nv ${u.custo}</span><b>${u.nome}</b><small>${u.cla} · ${u.cl}</small>`);
        d.onclick = () => toast(`${u.nome} é liberado quando a loja chegar ao Nv ${u.custo}.`); box.appendChild(d); return;
      }
      const tem = todos.filter((x) => x && x.id === id && x.e === 1).length;
      const ativa = [u.cla, u.cl].filter((t) => [1, 3].includes(nSin[t] || 0)).map((t) => (nSin[t] === 3 ? 'Dobra ' : 'Ativa ') + t).join(' · ');
      d.className = 'jg-carta c' + u.custo;
      d.title = `${u.nome} · ${u.cla} / ${u.cl} · ${HAB[u.hab]}`;
      d.appendChild(miniatura(id, 48));
      d.insertAdjacentHTML('beforeend', `<span class="custo">${u.custo} 🪙</span><b>${u.nome}</b><small>${u.cla} · ${u.cl}</small>${ativa || tem ? `<small class="ativa">${[tem ? `<i>Você tem ${tem}${tem === 2 ? ' · falta 1 para ★★' : ''}</i>` : '', ativa].filter(Boolean).join(' · ')}</small>` : ''}`);
      if (S.ouro < u.custo) d.classList.add('caro');
      d.onclick = () => comprar(id, true);
      box.appendChild(d);
    });
  }

  function sinergias() {
    const n = contarTime(), box = $('#jg-sin'), faixa = $('#jg-sinf');
    const todos = [...Object.keys(CLAS), ...Object.keys(CLASSES)].sort((a, b) => (n[b] || 0) - (n[a] || 0));
    const ativas = todos.filter((t) => nivelSin(n[t] || 0));
    const estado = (c) => (c >= 4 ? 'Nível máximo' : c === 3 ? 'Ativa · falta 1 para dobrar' : c === 2 ? 'Ativa · faltam 2 para dobrar' : c ? 'Falta 1 para ativar' : 'Faltam 2');
    $('#jg-sin-n').textContent = ativas.length || '';
    faixa.innerHTML = '<span class="jg-sinf-k">Sinergias do time</span>' + (todos.filter((t) => n[t]).map((t) => { const c = n[t]; return `<button type="button" data-s="${t}" class="${nivelSin(c) ? 'on' : ''}" style="--k:${(CLAS[t] || CLASSES[t]).cor}"><i></i>${t} <b>${c}/${c >= 2 ? 4 : 2}</b></button>`; }).join('') || '<em>Junte 2 do mesmo tipo</em>');
    faixa.querySelectorAll('button').forEach((b) => b.onclick = () => { abaLado('sin'); const alvo = box.querySelector(`[data-s="${b.dataset.s}"]`); if (alvo) alvo.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    box.innerHTML = `<div class="jg-tp-h"><b>Sinergias</b><span>${ativas.length} ativa${ativas.length === 1 ? '' : 's'}</span></div><p class="jg-sin-ex"><b>2 do mesmo tipo</b> no tabuleiro ativam o bônus e <b>4</b> dobram. O Herói conta. Quem está no banco não conta.</p>`;
    const hs = sinHeroi();
    todos.forEach((t) => {
      const c = n[t] || 0, lv = nivelSin(c), inf = CLAS[t] || CLASSES[t], d = document.createElement('div');
      d.className = 'jg-sin' + (lv ? ' on' : ''); d.dataset.s = t; d.style.setProperty('--k', inf.cor);
      d.innerHTML = `<div class="jg-sin-h"><b>${t}</b><span class="jg-pts">${[1, 2, 3, 4].map((k) => `<i class="${k <= c ? 'x' : ''}"></i>`).join('')}</span><em>${estado(c)}</em></div><p><span class="${lv === 1 ? 'x' : ''}"><u>2</u>${inf.ef[0]}</span><span class="${lv === 2 ? 'x' : ''}"><u>4</u>${inf.ef[1]}</span></p><div class="jg-sin-q"></div>`;
      const q = d.querySelector('.jg-sin-q');
      const quem = (cv2, nome, x) => { const f = document.createElement('span'); f.className = x ? 'x' : ''; f.append(cv2, nome); q.appendChild(f); };
      if (hs.includes(t)) quem(heroiCanvas(34, 0), 'Herói', true);
      IDS.filter((id) => U[id].cla === t || U[id].cl === t).forEach((id) => { const v = S.time.filter((u) => u.id === id).length; quem(miniatura(id, 34), U[id].nome + (v > 1 ? ` ×${v}` : ''), v > 0); });
      box.appendChild(d);
    });
    if (S.ativas) ativas.filter((t) => !S.ativas.includes(t)).forEach((t) => toast(`Sinergia ${t} ativada: ${(CLAS[t] || CLASSES[t]).ef[nivelSin(n[t]) - 1]}`));
    S.ativas = ativas;
  }

  // trilha dos 3 passos, com o passo de agora aceso
  function dica() {
    const el = $('#jg-dica'), p = S.perfil; if (!el || !p) return;
    const vaga = p.limite_time - S.time.length, barato = 1;
    const k = S.luta || S.pvp || vaga <= 0 ? 3 : S.sel || S.banco.length ? 2 : S.ouro >= barato ? 1 : 3;
    const txt = S.luta ? 'Luta em andamento' : S.sel ? 'Agora toque na casa verde para onde ele vai' : k === 1 ? `Você tem ${vaga} vaga${vaga > 1 ? 's' : ''}: escolha alguém na loja` : k === 2 ? 'Toque em alguém do banco e depois numa casa sua' : 'Time pronto: aperte Lutar';
    el.innerHTML = ['Recrutar', 'Posicionar', 'Lutar'].map((t, i) => `<li class="${i + 1 === k ? 'on' : i + 1 < k ? 'ok' : ''}"${i + 1 === k ? ' aria-current="step"' : ''}><button type="button"><i>${i + 1}</i><span><b>${t}</b>${i + 1 === k ? `<small>${txt}</small>` : ''}</span></button></li>`).join('');
    const ir = (q) => { const e = $(q), y = e.getBoundingClientRect(); if (y.top < 0 || y.top > innerHeight * .6) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    el.querySelectorAll('button').forEach((b, i) => b.onclick = () => { if (i === 0) { abaLado('loja'); ir('#jg-cartas'); } else ir(i === 1 ? '#jg-cv' : '#jg-lutar'); });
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
      const u = U[id], d = document.createElement('button'); d.type = 'button'; d.className = 'jg-heroi'; d.onclick = () => confirmar(fichaGuerreiro(id, 1), 'Fechar', 'Voltar');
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
  async function comprar(id, perguntar) {
    if (S.luta) return;
    if (!U[id] || U[id].custo > lojaNv()) return;
    if (perguntar) {
      const w = fichaGuerreiro(id, 1);
      w.insertAdjacentHTML('beforeend', `<p class="jg-q-p">Recrutar <b>${U[id].nome}</b> por <b>${U[id].custo} 🪙</b>? Você tem ${S.ouro} 🪙.${S.ouro < U[id].custo ? ' <b style="color:#ff6a6a">Ouro insuficiente.</b>' : ''}</p>`);
      if (!(await confirmar(w, `Sim, recrutar · ${U[id].custo} 🪙`, 'Não'))) return;
    }
    if (S.ouro < U[id].custo) return toast('Ouro insuficiente.');
    try { await salvarAgora(); const j = await api('comprar', { id }); S.ouro = j.ouro; S.time = j.time; S.banco = j.banco; if (j.inventario) S.perfil.inventario = j.inventario; if (j.diario) S.perfil.diario = j.diario; S.sel = null; atualizarTudo(); toast(j.fundiu ? `⭐ Três iguais! ${U[id].nome} subiu de estrela.` : `${U[id].nome} entrou no seu banco.`); }
    catch (e) { toast(e.message); }
  }
  async function subirLoja() {
    const ln = lojaNv(); if (ln >= 5) return;
    const custo = CUSTO_LOJA[ln];
    const ok = await confirmar(`<div class="jg-q"><h3>Subir a loja para o Nv ${ln + 1}?</h3><p>Entra na loja: <b>${novosNv(ln + 1).map((i) => `${U[i].nome} (${U[i].custo} 🪙)`).join(' e ')}</b>.</p><p>Os personagens que você já compra continuam lá.</p><p class="custo">Custa ${custo} 🪙 · você tem ${S.ouro} 🪙</p></div>`, `Sim, subir · ${custo} 🪙`, 'Não');
    if (!ok) return;
    try { const j = await api('subir_loja'); S.ouro = j.ouro; S.perfil.ouro = j.ouro; S.perfil.inventario = j.inventario; S.perfil.loja_nivel = j.loja_nivel; topo(); cartas(); objetivo(); toast(`Loja no nível ${j.loja_nivel}! Chegou: ${novosNv(j.loja_nivel).map((i) => U[i].nome).join(' e ')}.`); }
    catch (e) { toast(e.message); }
  }
  async function vender() {
    if (S.sel && S.sel.onde !== 'heroi') { const uu = (S.sel.onde === 'time' ? S.time : S.banco)[S.sel.i]; if (uu && !(await confirmar(`<div class="jg-q"><h3>Vender ${U[uu.id].nome} ${estrelas(uu.e)}?</h3><p class="custo">Você recebe ${U[uu.id].custo * Math.pow(3, uu.e - 1)} 🪙.</p></div>`, 'Sim, vender', 'Não'))) return; }
    if (!S.sel || S.luta || S.sel.onde === 'heroi') return;
    const lista = S.sel.onde === 'time' ? S.time : S.banco, u = lista[S.sel.i];
    if (!u) return;
    try { await salvarAgora(); const j = await api('vender', { de: S.sel.onde, i: S.sel.i }); S.ouro = j.ouro; S.time = j.time; S.banco = j.banco; if (j.inventario) S.perfil.inventario = j.inventario; S.sel = null; atualizarTudo(); toast(`${U[u.id].nome} vendido.`); }
    catch (e) { toast(e.message); }
  }
  async function coletar() {
    try { const j = await api('resgatar_ouro'); S.ouro = j.ouro; topo(); toast(j.resgatado ? `+${j.resgatado} ouro coletado das suas tarefas!` : 'Nenhum ouro novo. Faça tarefas e vendas para ganhar mais.'); }
    catch (e) { toast(e.message); }
  }

  // ---------- tabuleiro ----------
  const celula = (c, r) => ({ x: ox + c * cs, y: r * cs });
  function noTime(c, l) { return S.time.findIndex((u) => u.p && u.p.c === c && u.p.l === l); }

  // o personagem sem a posição, mantendo estrelas e evolução
  const semLugar = (u) => { const { p, ...r } = u; return r; };
  function clique(ev) {
    if (S.luta) return;
    const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
    let alvo = null;
    if (y >= yBanco() && y < yBanco() + cs) { const i = Math.floor(x / cs); if (i >= 0 && i < BANCO) alvo = { tipo: 'banco', i }; }
    else { const c = Math.floor((x - ox) / cs), r = Math.floor(y / cs); if (c >= 0 && c < COLS && r >= 4 && r < 8) alvo = { tipo: 'tab', c, l: r - 4 }; }
    S.riv = null;
    if (!alvo) {
      const c = Math.floor((x - ox) / cs), l = 3 - Math.floor(y / cs), k = S.perfil ? naFrente().findIndex((u) => u.p.c === c && u.p.l === l) : -1;
      S.sel = null; S.riv = k >= 0 ? k : null; info(); desenhar(); if (k >= 0) balaoPers(); return;
    }

    const hp = heroiPos(), ehHeroi = (a) => a.tipo === 'tab' && a.c === hp.c && a.l === hp.l;
    if (!S.sel) {
      if (ehHeroi(alvo)) { S.sel = { onde: 'heroi' }; info(); desenhar(); balaoPers(); return; }
      if (alvo.tipo === 'tab') { const i = noTime(alvo.c, alvo.l); if (i >= 0) S.sel = { onde: 'time', i }; }
      else if (S.banco[alvo.i]) S.sel = { onde: 'banco', i: alvo.i };
      info(); desenhar(); if (S.sel) balaoPers(); return;
    }
    const sel = S.sel; S.sel = null;
    if (sel.onde === 'heroi') {
      if (alvo.tipo !== 'tab') { toast('O Herói fica sempre no tabuleiro e não ocupa vaga.'); info(); desenhar(); return; }
      if (ehHeroi(alvo)) { info(); desenhar(); return; }
      const j = noTime(alvo.c, alvo.l);
      if (j >= 0) S.time[j].p = { c: hp.c, l: hp.l };
      S.perfil.inventario = { ...INV(), heroi_pos: { c: alvo.c, l: alvo.l } };
      info(); desenhar();
      (async () => { try { if (j >= 0) { S.salvando = 1; await salvarAgora(); } const r = await api('heroi_pos', { c: alvo.c, l: alvo.l }); S.perfil.inventario = r.inventario; } catch (e) { toast(e.message); } })();
      return;
    }
    if (ehHeroi(alvo)) {
      if (sel.onde === 'time') { const u = S.time[sel.i], old = { ...u.p }; u.p = { c: hp.c, l: hp.l }; S.perfil.inventario = { ...INV(), heroi_pos: old }; info(); desenhar(); (async () => { try { S.salvando = 1; await salvarAgora(); const r = await api('heroi_pos', old); S.perfil.inventario = r.inventario; } catch (e) { toast(e.message); } })(); return; }
      toast('Essa casa é do Herói. Mova o Herói primeiro.'); info(); desenhar(); return;
    }
    if (sel.onde === 'time') {
      const u = S.time[sel.i];
      if (alvo.tipo === 'tab') {
        const j = noTime(alvo.c, alvo.l);
        if (j === sel.i) { info(); desenhar(); return; }
        if (j >= 0) S.time[j].p = { ...u.p };
        u.p = { c: alvo.c, l: alvo.l };
      } else {
        const b2 = S.banco[alvo.i];
        if (b2) { S.banco[alvo.i] = semLugar(u); S.time[sel.i] = { ...semLugar(b2), p: u.p }; }
        else { if (S.time.length <= 1) { toast('O time precisa de pelo menos 1 guerreiro.'); info(); desenhar(); return; } S.time.splice(sel.i, 1); S.banco.push(semLugar(u)); }
      }
    } else {
      const u = S.banco[sel.i];
      if (alvo.tipo === 'tab') {
        const j = noTime(alvo.c, alvo.l);
        if (j >= 0) { const t = S.time[j]; S.time[j] = { ...semLugar(u), p: t.p }; S.banco[sel.i] = semLugar(t); }
        else {
          if (S.time.length >= S.perfil.limite_time) { toast(`Seu nível permite ${S.perfil.limite_time} guerreiros no tabuleiro. Venda mais para subir de nível.`); info(); desenhar(); return; }
          S.banco.splice(sel.i, 1); S.time.push({ ...semLugar(u), p: { c: alvo.c, l: alvo.l } });
        }
      } else if (alvo.i !== sel.i) {
        if (S.banco[alvo.i]) { const t = S.banco[alvo.i]; S.banco[alvo.i] = u; S.banco[sel.i] = t; }
      }
    }
    topo(); cartas(); sinergias(); info(); desenhar(); salvarDepois();
  }

  function salvarDepois() { clearTimeout(S.salvando); S.salvando = setTimeout(salvarAgora, 500); }
  async function salvarAgora() {
    if (S.salvando) { clearTimeout(S.salvando); S.salvando = null; S.envio = (S.envio || Promise.resolve()).then(enviarTime); }
    return S.envio; // um envio por vez, na ordem
  }
  async function enviarTime() {
    const foto = () => JSON.stringify([S.time, S.banco]), antes = foto();
    try { const j = await api('posicionar', { time: S.time, banco: S.banco }); if (foto() === antes) { S.time = j.time; S.banco = j.banco; } }
    catch (e) {
      toast(e.message);
      // volta ao que está salvo, para um erro não travar os próximos
      try { const { perfil: q } = await api('sync'); if (foto() === antes) { S.time = (q.time || []).filter(Boolean); S.banco = (q.banco || []).filter(Boolean); S.perfil.inventario = q.inventario; S.sel = null; topo(); cartas(); sinergias(); info(); desenhar(); } } catch (e2) { /* sem conexão: tenta no próximo movimento */ }
    }
  }

  // barras de atributo (relativas ao mais forte do jogo)
  const MAXA = { hp: 1550 * 3.24, atk: 125 * 3.24, as: 1.2, rng: 4 };
  function barra(rot, val, max, txt, cor) { const p = Math.max(6, Math.min(100, Math.round((val / max) * 100))); return `<div class="jg-bar"><small>${rot}</small><i><b style="width:${p}%;background:${cor}"></b></i><em>${txt}</em></div>`; }
  function figura(el, canvas, cor) { el.innerHTML = ''; el.style.setProperty('--k', cor || '#FF5A1F'); el.appendChild(canvas); }
  // rivais da fase com os números reais da luta (já com o ajuste de dificuldade)
  function rivais() {
    if (S.pvp) return ladoDe(S.pvp.adv, 'b');
    const f = S.perfil.fase;
    return criarLado(inimigosDaFase(f), 'b', (1 + Math.max(0, f - 8) * 0.05) * fraqueza(f));
  }
  function info() {
    if (S.sel || S.luta) S.riv = null;
    infoBase();
    // mesma ficha ao lado do tabuleiro, quando sobra espaço
    const k = $('#jg-rcard'); if (!k) return;
    const vago = (cv.parentElement.clientWidth - cs * 9) / 2;
    k.hidden = S.luta || vago < 150 || (!S.sel && S.riv == null); k.style.width = Math.min(230, vago - 20) + 'px';
    k.classList.toggle('riv', S.riv != null);
    k.innerHTML = k.hidden ? '' : $('#jg-info').innerHTML;
  }
  function infoRival(el, fig, det, vb, vf) {
    const u = rivais()[S.riv]; if (!u) { S.riv = null; return infoBase(); }
    const d = U[u.id], her = u.id === 'heroi'; det.classList.add('on');
    figura(fig, her ? como(S.pvp.adv, () => heroiCanvas(84, 0)) : miniatura(u.id, 84), '#ff5a5a');
    el.innerHTML = `<div class="jg-det-n"><b>${her ? '★ ' + esc(S.pvp.adv.nome) : (u.chefe ? CHEFES[u.id] : d.nome) + ` <span class="est">${estrelas(u.e)}</span>`}</b><span class="jg-chip" style="--k:#ff5a5a">${her ? 'Herói rival' : `${u.chefe ? 'Chefão' : 'Rival'} · nível ${u.e}`}</span>${u.ev ? `<span class="jg-ev" style="--k:${EVCOR[u.ev]}">+${u.ev}</span>` : ''}${u.it ? `<span class="jg-chip" style="--k:${ITU[u.it].cor}">${ITU[u.it].nome}</span>` : ''}${her ? '' : `<span class="jg-chip" style="--k:${CLAS[d.cla].cor}">${d.cla}</span><span class="jg-chip" style="--k:${CLASSES[d.cl].cor}">${d.cl}</span>`}</div>
      <div class="jg-bars">${barra('Vida', u.max, MAXA.hp, u.max, '#3DDC97')}${barra('Ataque', u.atk, MAXA.atk, Math.round(u.atk), '#FF5A3D')}${barra('Velocidade', u.as, MAXA.as, u.as.toFixed(2).replace('.', ',') + '/s', '#7FD8FF')}${barra('Alcance', u.rng, MAXA.rng, u.rng + (u.rng > 1 ? ' casas' : ' casa'), '#FFC93C')}</div>
      <p class="jg-det-h">✦ ${HAB[u.hab]}${u.chefe ? '<br>⚠ Golpe em área: marca o chão onde houver mais gente junta. Espalhe o time.' : ''}</p>`;
    vb.disabled = true; vb.textContent = 'Vender'; vf.hidden = true; $('#jg-evoluir').hidden = true; timeLista();
  }
  function infoBase() {
    dica();
    const el = $('#jg-info'), vb = $('#jg-vender'), vf = $('#jg-ver'), fig = $('#jg-det-fig'), det = $('#jg-det');
    if (!S.sel && S.riv != null && S.perfil) return infoRival(el, fig, det, vb, vf);
    if (!S.sel) {
      el.innerHTML = '<span class="jg-det-vazio">Toque num personagem seu ou do rival para ver o nível e os atributos.</span>';
      fig.innerHTML = ''; det.classList.remove('on'); vb.disabled = true; vb.textContent = 'Vender'; vf.hidden = true; $('#jg-evoluir').hidden = true; timeLista(); return;
    }
    det.classList.add('on');
    if (S.sel.onde === 'heroi') {
      const h = heroiFicha(), W = bonusArma(), a = INV().equip.arma;
      const hp = Math.round(h.hp * (1 + (W.hp || 0))), atk = Math.round(h.atk * (1 + (W.dano || 0))), as = h.as * (1 + (W.as || 0));
      figura(fig, heroiCanvas(84, 0), '#FFC93C');
      el.innerHTML = `<div class="jg-det-n"><b>★ ${esc(h.nome)}</b><span class="jg-chip" style="--k:#FFC93C">Herói</span>${a && ITENS[a] ? `<span class="jg-chip">${esc(nomeArma(a))}</span>` : ''}</div>
        <div class="jg-bars">${barra('Vida', hp, MAXA.hp, hp, '#3DDC97')}${barra('Ataque', atk, MAXA.atk, atk, '#FF5A3D')}${barra('Velocidade', as, MAXA.as, as.toFixed(2).replace('.', ',') + '/s', '#7FD8FF')}${barra('Alcance', h.rng, MAXA.rng, h.rng + (h.rng > 1 ? ' casas' : ' casa'), '#FFC93C')}</div>
        <p class="jg-det-h">✦ ${HAB[h.hab]} · a arma dá bônus ao time todo</p>`;
      vb.disabled = true; vb.textContent = 'Vender'; $('#jg-evoluir').hidden = true; vf.hidden = false; vf.textContent = 'Equipar'; vf.onclick = () => abaLado('heroi'); timeLista(); return;
    }
    const u = (S.sel.onde === 'time' ? S.time : S.banco)[S.sel.i]; if (!u) { S.sel = null; return infoBase(); }
    const d = U[u.id], ev = u.ev || 0, m = mult(u.e) * evm(ev), hp = Math.round(d.hp * m), atk = Math.round(d.atk * m);
    figura(fig, miniatura(u.id, 84), CLAS[d.cla].cor);
    el.innerHTML = `<div class="jg-det-n"><b>${d.nome} <span class="est">${estrelas(u.e)}</span></b>${ev ? `<span class="jg-ev" style="--k:${EVCOR[ev]}">+${ev} ${EVN[ev]}</span>` : ''}<span class="jg-chip" style="--k:${CLAS[d.cla].cor}">${d.cla}</span><span class="jg-chip" style="--k:${CLASSES[d.cl].cor}">${d.cl}</span><span class="jg-chip">${S.sel.onde === 'time' ? 'No tabuleiro' : 'No banco'}</span></div>
      <div class="jg-bars">${barra('Vida', hp, MAXA.hp, hp, '#3DDC97')}${barra('Ataque', atk, MAXA.atk, atk, '#FF5A3D')}${barra('Velocidade', d.as, MAXA.as, d.as.toFixed(2).replace('.', ',') + '/s', '#7FD8FF')}${barra('Alcance', d.rng, MAXA.rng, d.rng + (d.rng > 1 ? ' casas' : ' casa'), '#FFC93C')}</div>
      <p class="jg-det-h">✦ ${HAB[d.hab]}${u.e < 3 ? ` · junte 3 iguais para ${estrelas(u.e + 1)}` : ' · estrela máxima'}</p>${itensHtml(u)}`;
    vf.hidden = false; vf.textContent = 'Ficha completa'; vf.onclick = () => confirmar(fichaGuerreiro(u.id, u.e), 'Fechar', 'Voltar');
    vb.disabled = false; vb.textContent = `Vender · +${d.custo * Math.pow(3, u.e - 1) + Math.floor(gastoEvo(ev, d.custo) / 2)} 🪙`;
    const be = $('#jg-evoluir'); be.hidden = false;
    if (ev >= EVO_MAX) { be.disabled = true; be.textContent = '✦ Evolução máxima'; }
    else { const c = custoEvo(ev, d.custo); be.disabled = false; be.innerHTML = `✦ Evoluir +${ev + 1} · ${c} 🪙`; be.style.setProperty('--k', EVCOR[ev + 1]); be.onclick = () => evoluir(c, ev); }
    timeLista();
  }
  async function evoluir(custo, ev) {
    if (!S.sel || S.sel.onde === 'heroi') return;
    if (S.ouro < custo) return toast(`Ouro insuficiente: precisa de ${custo} 🪙.`);
    const u = (S.sel.onde === 'time' ? S.time : S.banco)[S.sel.i], d = U[u.id];
    const ok = await confirmar(`<div class="jg-q"><h3>Evoluir ${d.nome} para +${ev + 1}?</h3><p><b style="color:${EVCOR[ev + 1]}">${EVN[ev + 1]}</b> · +12% de vida e ataque e uma aura nova${ev + 1 >= 3 ? ' com efeitos' : ''}.</p><p class="custo">Custa ${custo} 🪙 · você tem ${S.ouro} 🪙</p></div>`, `Evoluir · ${custo} 🪙`, 'Agora não');
    if (!ok) return;
    try { await salvarAgora(); const j = await api('evoluir', { de: S.sel.onde, i: S.sel.i }); S.ouro = j.ouro; S.perfil.ouro = j.ouro; S.time = j.time; S.banco = j.banco; topo(); info(); desenhar(); objetivo(); toast(`✦ ${d.nome} evoluiu para +${j.ev}!`); }
    catch (e) { toast(e.message); }
  }
  function abaLado(t) {
    raiz.querySelectorAll('.jg-tabs button').forEach((x) => x.classList.toggle('on', x.dataset.t === t));
    raiz.querySelectorAll('.jg-tp').forEach((p) => p.classList.toggle('on', p.id === 'jg-t-' + t));
    if (t === 'heroi') heroiPainel(); if (t === 'itens') lojaItens(); if (t === 'time') timeLista(); if (t === 'pvp') painelPvp();
  }
  function timeLista() {
    const box = $('#jg-timelista'); if (!box || !S.perfil) return;
    const lim = $('#jg-lim2'); if (lim) lim.textContent = `${S.time.length}/${S.perfil.limite_time} no tabuleiro · ${S.banco.length}/9 no banco`;
    box.innerHTML = '';
    const linha = (u, onde, i) => {
      const d = U[u.id], m = mult(u.e) * evm(u.ev), r = document.createElement('button'); r.type = 'button';
      r.className = 'jg-tl' + (S.sel && S.sel.onde === onde && S.sel.i === i ? ' on' : '');
      r.appendChild(miniatura(u.id, 44));
      r.insertAdjacentHTML('beforeend', `<div><b>${d.nome} <span class="est">${estrelas(u.e)}</span>${u.ev ? ` <span class="jg-ev" style="--k:${EVCOR[u.ev]}">+${u.ev}</span>` : ''}</b><small>${d.cla} · ${d.cl}${u.it ? ` · <span style="color:${ITU[u.it].cor}">${ITU[u.it].nome}</span>` : ''}</small></div><span class="jg-tl-s">❤ ${Math.round(d.hp * m)}<br>⚔ ${Math.round(d.atk * m)}</span>`);
      r.onclick = () => { S.sel = { onde, i }; info(); desenhar(); };
      return r;
    };
    const sec = (t) => box.insertAdjacentHTML('beforeend', `<h4 class="jg-tp-sub">${t}</h4>`);
    sec('No tabuleiro');
    const h = document.createElement('button'); h.type = 'button'; h.className = 'jg-tl heroi' + (S.sel && S.sel.onde === 'heroi' ? ' on' : '');
    h.appendChild(heroiCanvas(44, 0)); const hf = heroiFicha();
    h.insertAdjacentHTML('beforeend', `<div><b>★ ${esc(hf.nome)}</b><small>Herói · não ocupa vaga</small></div><span class="jg-tl-s">❤ ${hf.hp}<br>⚔ ${hf.atk}</span>`);
    h.onclick = () => { S.sel = { onde: 'heroi' }; info(); desenhar(); }; box.appendChild(h);
    S.time.forEach((u, i) => box.appendChild(linha(u, 'time', i)));
    sec('Banco');
    if (!S.banco.length) box.insertAdjacentHTML('beforeend', '<p class="jg-vazio">Banco vazio. Recrute na Loja.</p>');
    S.banco.forEach((u, i) => box.appendChild(linha(u, 'banco', i)));
    const rv = rivais(), ns = S.pvp ? como(S.pvp.adv, contarTime) : contarSinergias(rv), at = Object.keys(ns).filter((t) => nivelSin(ns[t]));
    sec('Time rival');
    box.insertAdjacentHTML('beforeend', `<p class="jg-vazio">${at.length ? 'Sinergias: ' + at.map((t) => `${t} ${ns[t]}/4`).join(' · ') : 'Sem sinergia ativa.'}</p>`);
    rv.forEach((u, i) => {
      const d = U[u.id], b = document.createElement('button'); b.type = 'button'; b.className = 'jg-tl riv' + (S.riv === i ? ' on' : '');
      const her = u.id === 'heroi'; b.appendChild(her ? como(S.pvp.adv, () => heroiCanvas(44, 0)) : miniatura(u.id, 44));
      b.insertAdjacentHTML('beforeend', `<div><b>${her ? '★ ' + esc(S.pvp.adv.nome) : (u.chefe ? CHEFES[u.id] : d.nome) + ` <span class="est">${estrelas(u.e)}</span>`}${u.ev ? ` <span class="jg-ev" style="--k:${EVCOR[u.ev]}">+${u.ev}</span>` : ''}</b><small>${her ? 'Herói rival' : `${d.cla} · ${d.cl}${u.it ? ` · ${ITU[u.it].nome}` : ''}`}</small></div><span class="jg-tl-s">❤ ${u.max}<br>⚔ ${Math.round(u.atk)}</span>`);
      b.onclick = () => { if (S.luta) return; S.sel = null; S.riv = i; info(); desenhar(); }; box.appendChild(b);
    });
  }
  // banner do jogo com o elenco em pixel art
  function banner() {
    const c = $('#jg-ban-cv'); if (!c) return;
    const ids = ['ladino', 'elfa', 'mago', 'anao', 'paladino', 'orc', 'necro', 'drago'];
    const pronto = ids.every((id) => IMGS[id] && IMGS[id].complete && IMGS[id].naturalWidth);
    if (!pronto) { setTimeout(banner, 300); return; }
    const W = c.clientWidth || 600, H = c.clientHeight || 180, dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false;
    const z = Math.max(2, Math.min(Math.floor(H / 44), Math.floor(W / (ids.length * 0.72 * 42)))), passo = Math.min(W / ids.length, 42 * z * .78);
    const x0 = (W - passo * ids.length) / 2;
    ids.forEach((id, k) => {
      const im = IMGS[id], w = im.naturalWidth * z, h = im.naturalHeight * z, x = x0 + k * passo, y = H - h - 6 - (k % 2 ? 0 : z * 3);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + w / 2, H - 8, w * .32, z * 2, 0, 0, 7); g.fill();
      g.drawImage(im, x, y, w, h);
    });
  }

  // ---------- inimigos da fase ----------
  function inimigosDaFase(fase) {
    const r = rnd(fase * 9973 + 17);
    const lim = (S.perfil && S.perfil.limite_time) || 3;
    const n = Math.min(1 + Math.floor(fase / 2), lim + 1, 9);  // nunca mais inimigos do que o seu time + Herói
    const maxCusto = Math.min(fase < 4 ? 1 : fase < 8 ? 2 : fase < 12 ? 3 : fase < 16 ? 4 : 5, lojaNv() + 1);
    const usados = new Set(), lista = [];
    for (let k = 0; k < n; k++) {
      const op = IDS.filter((i) => U[i].custo <= maxCusto && i !== 'heroi');
      const id = op[Math.floor(r() * op.length)];
      let e = 1;
      if (fase >= 8 && r() < (fase - 7) * 0.08) e = 2;
      if (fase >= 14 && r() < (fase - 13) * 0.08) e = 3;
      const longe = U[id].rng > 1;
      let c, l, t = 0;
      do { c = Math.floor(r() * COLS); l = longe ? 2 + Math.floor(r() * 2) : Math.floor(r() * 2); t++; } while (usados.has(c + ',' + l) && t < 50);
      if (usados.has(c + ',' + l)) for (let a = 0; a < 28; a++) { const cc = a % 7, ll = Math.floor(a / 7); if (!usados.has(cc + ',' + ll)) { c = cc; l = ll; break; } }
      usados.add(c + ',' + l);
      lista.push({ id, e, p: { c, l } });
    }
    if (ehChefe(fase)) {
      // o mais forte vira chefão e metade dos outros sai: a força deles vai para ele
      const ch = lista.reduce((m, u) => (U[u.id].custo * mult(u.e) > U[m.id].custo * mult(m.e) ? u : m), lista[0]);
      const resto = lista.filter((u) => u !== ch && !(u.p.c === 3 && u.p.l === 1)), fica = resto.slice(0, Math.floor(n / 2));
      return [{ ...ch, e: Math.min(2, ch.e), p: { c: 3, l: 1 }, chefe: Math.min(4, 1.5 + (n - 1 - fica.length) * .45) }, ...fica];
    }
    return lista;
  }

  // ---------- simulação da luta ----------
  function criarLado(lista, lado, hpMul) {
    const b = bonusSin(lado === 'a' ? contarTime() : contarSinergias(lista));
    const W = lado === 'a' ? bonusArma() : {};
    return lista.map((u) => {
      const d = U[u.id], it = u.it, vida = (u.chefe || 1) * (it === 'escudo' ? 1.1 : 1), m = mult(u.e) * evm(u.ev);
      const r = lado === 'a' ? 4 + u.p.l : 3 - u.p.l;
      const temCla = (t) => d.cla === t || d.cl === t;
      return {
        id: u.id, e: u.e, ev: u.ev || 0, lado, x: u.p.c + .5, y: r + .5,
        it, chefe: u.chefe || 0, gt: 5, feito: 0, levou: 0, curou: 0,
        max: Math.round(d.hp * m * hpMul * (1 + (W.hp || 0)) * vida), hp: Math.round(d.hp * m * hpMul * (1 + (W.hp || 0)) * vida), atk: d.atk * m * hpMul * (u.chefe ? 1.35 : 1) * (it === 'espada' ? 1.2 : 1), as: d.as * (temCla('Atirador') ? b.as : 1) * (1 + (W.as || 0)) * (it === 'botas' ? 1.2 : 1), rng: d.rng, hab: d.hab,
        arm: 15 + (temCla('Guerreiro') ? b.arm : 0) + (it === 'escudo' ? 25 : 0), crit: (temCla('Ágil') ? b.crit : 0.05) + (W.crit || 0) + (it === 'presa' ? .2 : 0), amp: (temCla('Arcano') ? b.amp : 1) * (1 + (W.amp || 0)) * (it === 'cristal' ? 1.3 : 1),
        cura: (temCla('Aliança') ? b.cura : 0) + (W.cura || 0) + (it === 'amuleto' ? .02 : 0), esq: temCla('Sombra') ? b.esq : 0, dano: (temCla('Fúria') ? b.dano : 1) * (1 + (W.dano || 0)),
        mana: Math.min(90, (temCla('Ancestral') ? b.mana : 0) + (W.mana || 0) + (it === 'cristal' ? 20 : 0)), cd: 0.3 + SORTE() * 0.3, vivo: true, alvo: null, flash: 0, lunge: 0, quadro: 0, qt: Math.random(),
      };
    });
  }

  function heroiNaLuta() {
    const h = heroiFicha(), W = bonusArma(), p = heroiPos(), b = bonusSin(contarTime()), tem = (t) => sinHeroi().includes(t);
    const hp = Math.round(h.hp * (1 + (W.hp || 0)));
    return { id: 'heroi', e: 1, lado: 'a', feito: 0, levou: 0, curou: 0, x: p.c + .5, y: 4 + p.l + .5, max: hp, hp, atk: h.atk, as: h.as * (tem('Atirador') ? b.as : 1) * (1 + (W.as || 0)), rng: h.rng, hab: h.hab,
      arm: 25 + (tem('Guerreiro') ? b.arm : 0), crit: .1 + (tem('Ágil') ? b.crit - .05 : 0) + (W.crit || 0), amp: (tem('Arcano') ? b.amp : 1) * (1 + (W.amp || 0)), cura: (tem('Aliança') ? b.cura : 0) + (W.cura || 0), esq: 0, dano: (tem('Fúria') ? b.dano : 1) * (1 + (W.dano || 0)), mana: Math.min(90, 10 + (tem('Ancestral') ? b.mana : 0) + (W.mana || 0)),
      pd: poderAtivo(), pt: 4, cd: 0.3, vivo: true, alvo: null, flash: 0, lunge: 0, quadro: 0, qt: 0 };
  }
  function lutar() {
    if (S.luta || !S.perfil) return;
    if (S.pvp) return lutarDuelo();
    if (!S.time.length) return toast('Coloque pelo menos 1 guerreiro no tabuleiro.');
    salvarAgora();
    const fase = S.perfil.fase;
    const hpMul = 1 + Math.max(0, fase - 8) * 0.05;
    S.sel = null; S.riv = null; info();
    S.luta = { t: 0, fase, us: [heroiNaLuta(), ...criarLado(S.time, 'a', 1), ...criarLado(inimigosDaFase(fase), 'b', hpMul * fraqueza(fase))], proj: [], txt: [], fim: null };
    $('#jg-lutar').disabled = true; topo(); dica();
  }

  function dano(alvo, val, fonte, crit, autor = fonte) {
    if (!alvo.vivo) return;
    if (fonte && SORTE() < alvo.esq) { S.luta.txt.push({ x: alvo.x, y: alvo.y - .4, t: 'esquiva', c: '#B57BFF', v: 0 }); return; }
    const real = Math.round(val * (100 / (100 + alvo.arm)));
    const tirou = Math.min(real, alvo.hp); alvo.levou += tirou; if (autor) autor.feito += tirou;
    alvo.hp -= real; alvo.flash = .12; alvo.mana = Math.min(100, alvo.mana + 5);
    S.luta.txt.push({ x: alvo.x + (Math.random() - .5) * .3, y: alvo.y - .4, t: String(real), c: crit ? '#FFC93C' : '#fff', v: 0, g: crit });
    faiscas(alvo.x, alvo.y - .1, crit ? 12 : 5, crit ? '#FFC93C' : '#ff9a6a', crit ? 3 : 1.8);
    if (fonte && fonte.rng === 1) fx({ tipo: 'corte', x: alvo.x, y: alvo.y - .1, a: Math.atan2(alvo.y - fonte.y, alvo.x - fonte.x), c: crit ? '#FFE27A' : '#ffffff', max: .22 });
    if (crit) { anel(alvo.x, alvo.y, .6, '#FFC93C', .3); tremer(.45); }
    if (alvo.hp <= 0) {
      alvo.hp = 0; alvo.vivo = false; tremer(.7); anel(alvo.x, alvo.y + .2, .9, alvo.lado === 'a' ? '#7FD8FF' : '#ff5a5a');
      for (let i = 0; i < 12; i++) fx({ tipo: 'fumo', x: alvo.x + (Math.random() - .5) * .5, y: alvo.y + (Math.random() - .3) * .4, vx: (Math.random() - .5) * .8, vy: -.4 - Math.random() * .8, c: i % 2 ? '#4a4452' : '#25212c', s: .12 + Math.random() * .1, max: .5 + Math.random() * .4 });
    }
  }

  function habilidade(u, inim, alid) {
    const a = u.alvo;
    S.luta.txt.push({ x: u.x, y: u.y - .7, t: '✦', c: CLAS[U[u.id].cla].cor, v: 0 });
    anel(u.x, u.y + .25, .8, CLAS[U[u.id].cla].cor); faiscas(u.x, u.y, 8, CLAS[U[u.id].cla].cor, 1.6, { g: -2 });
    if (u.hab === 'golpe') dano(a, u.atk * 2.5 * u.amp * u.dano, null, true, u);
    else if (u.hab === 'flecha') S.luta.proj.push({ x: u.x, y: u.y, alvo: a, val: u.atk * 3 * u.amp * u.dano, cor: '#FFF2B0', big: true, crit: true, autor: u });
    else if (u.hab === 'salto') {
      const fundo = inim.slice().sort((p, q) => (u.lado === 'a' ? p.y - q.y : q.y - p.y))[0];
      if (fundo) { u.x = fundo.x + (SORTE() - .5) * .6; u.y = fundo.y + (u.lado === 'a' ? -.7 : .7); u.alvo = fundo; dano(fundo, u.atk * 2 * u.amp * u.dano, null, true, u); }
    } else if (u.hab === 'orbe') {
      S.luta.proj.push({ x: u.x, y: u.y, alvo: a, area: 1.4, val: u.atk * 2.2 * u.amp * u.dano, cor: CLAS[U[u.id].cla].cor, big: true, lado: u.lado, autor: u });
    } else if (u.hab === 'cura') {
      const f = alid.slice().sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
      if (f) { const v = Math.round(u.atk * 4 * u.amp); u.curou += Math.min(v, f.max - f.hp); f.hp = Math.min(f.max, f.hp + v); S.luta.txt.push({ x: f.x, y: f.y - .4, t: '+' + v, c: '#3DDC97', v: 0 }); for (let i = 0; i < 8; i++) fx({ tipo: 'mais', x: f.x + (Math.random() - .5) * .7, y: f.y + Math.random() * .3, vy: -.9 - Math.random() * .6, c: '#3DDC97', s: .05, max: .6 + Math.random() * .4 }); }
    }
  }

  // chefão: marca o chão, espera e bate em todos que estiverem no círculo; com metade da vida, fica furioso
  function golpeChefe(u, inim, dt) {
    if (!u.furia && u.hp < u.max / 2) { u.furia = true; u.as *= 1.3; S.luta.txt.push({ x: u.x, y: u.y - 1.3, t: 'FÚRIA!', c: '#ff5a5a', v: -.6, g: true }); anel(u.x, u.y, 1.8, '#ff3a3a', .7); tremer(1); }
    if (u.mira) {
      u.mira.t -= dt; if (u.mira.t > 0) return true;
      const m = u.mira; u.mira = null; u.gt = u.furia ? 4.5 : 6; u.lunge = 1;
      anel(m.x, m.y, m.r, '#ff5a2a', .6); faiscas(m.x, m.y, 34, '#ff8a3a', 5); tremer(1.4);
      inim.filter((o) => o.vivo && hyp(o.x - m.x, o.y - m.y) <= m.r).forEach((o) => dano(o, u.atk * 1.7, null, true, u));
      return true;
    }
    u.gt -= dt;
    if (u.gt <= 0) {
      // mira onde há mais gente junta
      const perto = (p) => inim.filter((o) => hyp(o.x - p.x, o.y - p.y) <= 1.5).length, a = inim.reduce((m, o) => (perto(o) > perto(m) ? o : m), inim[0]);
      u.mira = { x: a.x, y: a.y, r: 1.5, t: 1.2 }; S.luta.txt.push({ x: u.x, y: u.y - 1.3, t: 'GOLPE!', c: '#FFC93C', v: -.4, g: true }); return true;
    }
    return false;
  }
  // poder de raça do Herói: carrega sozinho e vale igual para os dois lados (sem sorteio, para a sala ao vivo bater)
  function poderHeroi(u, inim, alid, dt) {
    const p = PODERES[u.pd.id], i = u.pd.nv - 1;
    const bate = (l) => l.filter((o) => o.vivo).forEach((o) => { dano(o, u.atk * p.bate[i] * u.dano, null, true, u); if (p.para && o.vivo) { o.para = Math.max(o.para || 0, p.para[i]); S.luta.txt.push({ x: o.x, y: o.y - .8, t: 'atordoado', c: p.c, v: 0 }); } });
    if (u.mira) {
      u.mira.t -= dt; if (u.mira.t > 0) return; const m = u.mira; u.mira = null;
      anel(m.x, m.y, m.r, p.c, .6); faiscas(m.x, m.y, 34, p.c, 5); tremer(1.2); bate(inim.filter((o) => hyp(o.x - m.x, o.y - m.y) <= m.r)); return;
    }
    u.pt -= dt; if (u.pt > 0) return; u.pt = 9;
    S.luta.txt.push({ x: u.x, y: u.y - 1.1, t: p.n.toUpperCase() + '!', c: p.c, v: -.6, g: true }); anel(u.x, u.y, 1.3, p.c, .6);
    if (p.tipo === 'area') { const perto = (q) => inim.filter((o) => hyp(o.x - q.x, o.y - q.y) <= p.r).length, a = inim.reduce((m, o) => (perto(o) > perto(m) ? o : m), inim[0]); u.mira = { x: a.x, y: a.y, r: p.r, t: .8, T: .8, c: p.c }; return; }
    if (p.tipo === 'todos') { tremer(1.6); inim.forEach((o) => anel(o.x, o.y + .2, .8, p.c, .5)); bate(inim); return; }
    (p.tipo === 'eu' ? [u] : alid).forEach((o) => {
      if (p.cura) { const v = Math.min(o.max - o.hp, Math.round(o.max * p.cura[i])); if (v > 0) { o.hp += v; u.curou += v; S.luta.txt.push({ x: o.x, y: o.y - .4, t: '+' + v, c: '#3DDC97', v: 0 }); } }
      if (p.dur) { const b = { t: p.dur, c: p.c, dano: p.dano ? 1 + p.dano[i] : 1, as: p.as ? 1 + p.as[i] : 1, arm: p.arm ? p.arm[i] : 0 }; o.dano *= b.dano; o.as *= b.as; o.arm += b.arm; (o.bufs = o.bufs || []).push(b); }
      anel(o.x, o.y + .25, .7, p.c, .5); faiscas(o.x, o.y, 8, p.c, 1.6, { g: -2 });
    });
  }
  function passo(dt) {
    const L = S.luta; if (!L || L.fim) return;
    SORTE = L.sorte || Math.random;
    L.t += dt;
    const vivos = L.us.filter((u) => u.vivo);
    for (const u of vivos) {
      u.qt += dt * 4; u.quadro = Math.floor(u.qt) % 2; u.flash = Math.max(0, u.flash - dt); u.lunge = Math.max(0, u.lunge - dt * 4);
      if (!u.vivo) continue;
      const inim = vivos.filter((v) => v.vivo && v.lado !== u.lado), alid = vivos.filter((v) => v.vivo && v.lado === u.lado);
      if (!inim.length) break;
      if (u.cura) u.hp = Math.min(u.max, u.hp + u.max * u.cura * dt);
      if (u.bufs && u.bufs.length) u.bufs = u.bufs.filter((b) => { b.t -= dt; if (b.t > 0) return true; u.dano /= b.dano; u.as /= b.as; u.arm -= b.arm; return false; });
      if (u.para > 0) { u.para -= dt; continue; }
      if (!u.alvo || !u.alvo.vivo) u.alvo = inim.reduce((m, v) => (hyp(v.x - u.x, v.y - u.y) < hyp(m.x - u.x, m.y - u.y) ? v : m), inim[0]);
      if (u.chefe && golpeChefe(u, inim, dt)) continue;
      if (u.pd) poderHeroi(u, inim, alid, dt);
      const a = u.alvo, d = hyp(a.x - u.x, a.y - u.y);
      if (d <= u.rng + 0.15) {
        u.cd -= dt;
        if (u.cd <= 0) {
          u.cd = 1 / u.as; u.lunge = 1;
          if (u.mana >= 100) { u.mana = 0; habilidade(u, inim, alid); }
          else {
            const crit = SORTE() < u.crit, val = u.atk * u.dano * (crit ? 1.8 : 1);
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
      for (const o of alid) if (o !== u) { const dx = u.x - o.x, dy = u.y - o.y, dd = hyp(dx, dy); if (dd < .6 && dd > 0.001) { const f = (.6 - dd) * .5; u.x += (dx / dd) * f; u.y += (dy / dd) * f; } }
      u.x = Math.max(.3, Math.min(COLS - .3, u.x)); u.y = Math.max(.3, Math.min(ROWS - .3, u.y)); u.x = grade(u.x); u.y = grade(u.y);
    }
    for (const p of L.proj) {
      const dx = p.alvo.x - p.x, dy = p.alvo.y - p.y, d = hyp(dx, dy), v = 9 * dt;
      if (d <= v) {
        p.fim = true;
        if (p.area) { anel(p.alvo.x, p.alvo.y, p.area, p.cor, .5); faiscas(p.alvo.x, p.alvo.y, 22, p.cor, 4); tremer(.8); }
        if (p.area) L.us.filter((o) => o.vivo && o.lado !== p.lado && hyp(o.x - p.alvo.x, o.y - p.alvo.y) <= p.area).forEach((o) => dano(o, p.val, null, false, p.autor));
        else dano(p.alvo, p.val, p.fonte, p.crit, p.autor || p.fonte);
      } else { fx({ x: p.x, y: p.y, c: p.cor, s: p.big ? .12 : .06, max: p.big ? .32 : .18 }); p.x = grade(p.x + (dx / d) * v); p.y = grade(p.y + (dy / d) * v); }
    }
    L.proj = L.proj.filter((p) => !p.fim);
    for (const t of L.txt) { t.v += dt; t.y -= dt * .8; }
    L.txt = L.txt.filter((t) => t.v < .9);
    const a = L.us.some((u) => u.vivo && u.lado === 'a'), b = L.us.some((u) => u.vivo && u.lado === 'b');
    if (!a || !b || L.t > (!L.pvp && ehChefe(L.fase) ? 75 : 45)) {
      // nos duelos, se o tempo acaba, vence quem tem mais vida sobrando
      const v = (l) => { const q = L.us.filter((u) => u.lado === l); return Math.round(1e4 * q.reduce((t, u) => t + Math.max(0, u.hp), 0) / q.reduce((t, u) => t + u.max, 0)); };
      L.empate = L.pvp && (a === b) && v('a') === v('b');
      terminar(L.pvp && a && b ? v('a') > v('b') : a && !b);
    }
    SORTE = Math.random;
  }

  const chavePerda = (f) => 'jg_perdas_' + (S.uid || 'x') + '_' + f;
  function perdas(f) { try { return Number(localStorage.getItem(chavePerda(f)) || 0); } catch (e) { return 0; } }
  const fraqueza = (f) => Math.max(0.7, 1 - 0.1 * perdas(f));
  async function terminar(venceu) {
    const L = S.luta; L.fim = venceu ? 'v' : 'd'; if (L.pvp) return fimDuelo(L, venceu);
    if (venceu) L.us.filter((u) => u.vivo && u.lado === 'a').forEach((u) => { anel(u.x, u.y, 1.1, '#FFC93C', .8); faiscas(u.x, u.y - .2, 18, '#FFC93C', 3.2, { max: .9 }); });
    try { if (venceu) localStorage.removeItem(chavePerda(L.fase)); else localStorage.setItem(chavePerda(L.fase), String(Math.min(3, perdas(L.fase) + 1))); } catch (e) { /* sem armazenamento */ }
    setTimeout(async () => {
      let texto = '', extra = '', bau = null;
      try {
        const j = await api('batalha', { fase: L.fase, venceu });
        S.ouro = j.ouro; S.perfil.fase = j.fase; S.perfil.vitorias = j.vitorias; S.perfil.derrotas = j.derrotas; if (j.diario) S.perfil.diario = j.diario;
        const mAntes = maestria(); if (j.inventario) S.perfil.inventario = j.inventario; if (j.hxp) { extra = ` +${j.hxp} XP do Herói.`; avisaMaestria(mAntes, j.novos); heroiPainel(); }
        bau = j.bau; if (j.juros) extra += ` +${j.juros} de ouro guardado.`;
        texto = venceu ? `+${j.ganho} ouro. Próxima: fase ${j.fase}.` : `+${j.ganho} ouro de consolo. Reorganize o time e tente de novo.`;
      } catch (e) { texto = e.message; }
      $('#jg-res-t').textContent = venceu ? 'Vitória!' : 'Derrota';
      $('#jg-res-t').className = venceu ? 'v' : 'd';
      $('#jg-res-p').textContent = texto + extra;
      resumoLuta(L, bau);
      $('#jg-res').classList.add('on'); $('#jg-res>div').scrollIntoView({ block: 'center', behavior: 'smooth' });
      $('#jg-lutar').disabled = false;
      topo(); cartas(); objetivo(); diarias(); timeLista();
    }, 900);
  }

  // ---------- duelos (PvP) ----------
  let CONVITE = (new URLSearchParams(location.search).get('sala') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  const LIGAS = [['Infynix', 1000, '#FF5A1F'], ['Diamante', 500, '#7FD8FF'], ['Ouro', 250, '#FFC93C'], ['Prata', 100, '#C0C7D1'], ['Bronze', 0, '#C98A5A']];
  const liga = (t) => LIGAS.find((l) => t >= l[1]);
  // faz uma conta ou um desenho como se fosse o outro jogador (time, Herói e arma dele)
  function como(adv, f) {
    const p = S.perfil, t = S.time; S.perfil = { ...p, nivel: adv.nivel, inventario: { itens: {}, equip: {}, ...adv.inventario, heroi_nome: adv.nome } }; S.time = adv.time;
    try { return f(); } finally { S.perfil = p; S.time = t; }
  }
  const naFrente = () => (S.pvp ? [{ id: 'heroi', e: 1, p: S.pvp.adv.inventario.heroi_pos || { c: 0, l: 3 } }, ...S.pvp.adv.time] : inimigosDaFase(S.perfil.fase));
  function ladoDe(adv, lado) { return como(adv, () => [heroiNaLuta(), ...criarLado(S.time, 'a', 1)]).map((u) => { u.lado = lado; if (lado === 'b') u.y = ROWS - u.y; return u; }); }
  function marcaRival(x, y) { ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + cs * .32, cs * .34, cs * .12, 0, 0, 7); ctx.stroke(); }
  async function apiPvp(acao, extra = {}) {
    const { data } = await _supabase.auth.getSession(), tok = data && data.session && data.session.access_token;
    if (!tok) throw new Error('Entre na sua conta para jogar.');
    const q = await fetch(SUPABASE_URL + '/functions/v1/jogo-pvp', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ acao, ...extra }) }), j = await q.json().catch(() => ({}));
    if (!q.ok || j.error) throw new Error(j.error || 'Não foi possível falar com o servidor dos duelos.');
    return j;
  }
  async function painelPvp(novo) {
    const box = $('#jg-pvp'); if (!box || !S.perfil) return;
    if (S.sala) return painelSala();
    if (!box.innerHTML) box.innerHTML = '<p class="jg-vazio">Procurando adversários…</p>';
    let j; try { await salvarAgora(); j = await apiPvp('painel', { novo: !!novo }); } catch (e) { box.innerHTML = `<p class="jg-vazio">${esc(e.message)}</p>`; return; }
    if (S.sala) return painelSala();
    S.painelPvp = j; const [ln, , lc] = liga(j.trofeus), prox = LIGAS.slice().reverse().find((l) => l[1] > j.trofeus);
    if (j.premio) { S.ouro = j.ouro; topo(); toast(`🏆 Você ficou em ${j.premio.pos}º na semana passada: +${j.premio.ouro} de ouro!`); }
    box.innerHTML = `<div class="jg-pv-t" style="--k:${lc}"><b>Liga ${ln}</b><span>🏆 ${j.trofeus} troféus${prox ? ` · faltam ${prox[1] - j.trofeus} para ${prox[0]}` : ''}</span><small>${j.vitorias} vitórias · ${j.derrotas} derrotas · ${j.restam} duelos restantes hoje</small></div>
      <h4 class="jg-tp-sub">Sala ao vivo com um amigo</h4>
      <div class="jg-pv-s"><p>Melhor de 3, os dois assistindo à mesma luta. Quem vence ganha 5 🪙 (até 3 vezes por dia).</p><button type="button" class="jg-btn" data-a="criar">Criar sala</button><form><input maxlength="5" placeholder="Código" aria-label="Código da sala" autocomplete="off" autocapitalize="characters"><button class="jg-btn sec">Entrar</button></form></div>
      <h4 class="jg-tp-sub">Desafiar um time salvo</h4><div class="jg-pv-o"></div><button type="button" class="jg-btn sec jg-pv-n" data-a="novo">Trocar adversários</button>
      <h4 class="jg-tp-sub">Ranking da semana</h4>${j.ranking.length ? `<ol class="jg-pv-r">${j.ranking.map((x, i) => `<li class="${x.eu ? 'eu' : ''}"><i>${i + 1}</i><b>${esc(x.nome)}${x.eu ? ' (você)' : ''}</b><span>${x.pontos} pts</span></li>`).join('')}</ol>` : '<p class="jg-vazio">Ninguém duelou nesta semana ainda. Seja o primeiro!</p>'}<p class="jg-vazio">Prêmio toda segunda: 30, 20 e 15 🪙 para os três primeiros e 5 🪙 para quem fez pelo menos 3 duelos. Quem é desafiado não perde nada.</p>`;
    const l = box.querySelector('.jg-pv-o');
    j.ops.forEach((o, i) => {
      const d = document.createElement('div'); d.className = 'jg-pv-c'; d.append(como(o, () => heroiCanvas(46, 0)));
      const f = o.forca, dif = f <= 90 ? ['Mais fraco', '#3DDC97'] : f <= 106 ? ['Parecido', '#FFC93C'] : ['Mais forte', '#FF8A3A'];
      d.insertAdjacentHTML('beforeend', `<div><b>${esc(o.nome)}</b>${o.treino ? ' <em>Treino</em>' : ''}<small>Nível ${o.nivel} · 🏆 ${o.trofeus} · <span style="color:${dif[1]}">${dif[0]}</span></small><span class="tm"></span></div><button type="button" class="jg-btn" ${j.restam ? '' : 'disabled'}>Desafiar<small>+${o.ganha} / −${Math.min(o.perde, j.trofeus)}</small></button>`);
      const tm = d.querySelector('.tm'); o.time.forEach((u) => tm.append(miniatura(u.id, 22)));
      d.querySelector('button').onclick = () => { if (S.luta) return; S.pvp = { adv: o, i, tok: j.tok }; S.sel = null; S.riv = null; barraDuelo(); info(); desenhar(); $('#jg-arena').scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      l.append(d);
    });
    box.querySelector('[data-a="novo"]').onclick = () => painelPvp(true);
    box.querySelector('[data-a="criar"]').onclick = async () => { if (S.luta || S.sala) return; try { await salvarAgora(); S.pvp = null; receberSala(await apiPvp('sala_criar')); } catch (e) { toast(e.message); } };
    box.querySelector('form').onsubmit = (e) => { e.preventDefault(); entrarSala(e.target.querySelector('input').value); };
  }
  // barra em cima do tabuleiro durante um duelo ou sala
  function barraDuelo() {
    const b = $('#jg-duelo'), s = S.sala, on = !!(S.pvp || s); b.hidden = !on; $('.jg-palco').classList.toggle('em-duelo', on);
    const bt = $('#jg-lutar'); if (!on) { bt.textContent = 'Lutar'; bt.disabled = !!S.luta; return; }
    if (s) {
      const eu = s.eu === 'host' ? 0 : 1, seg = s.falta == null ? null : Math.max(0, Math.ceil((s.ate - performance.now()) / 1000));
      b.innerHTML = `<h3>${s.fase === 'esperando' ? `Sala ${s.codigo}` : `Rodada ${s.rodada} · <em>${s.placar[eu]} x ${s.placar[1 - eu]}</em>`}</h3><p>${s.fase === 'esperando' ? 'Esperando seu amigo entrar…' : s.fase === 'preparo' ? `${s.adv ? `Contra <b>${esc(s.adv.nome)}</b> · ` : ''}arrume o time: ${seg}s${s.pronto.ele ? ' · ele já está pronto' : ''}` : 'Luta ao vivo'}</p>`;
      bt.textContent = s.fase === 'preparo' && s.pronto.eu ? 'Esperando…' : 'Estou pronto'; bt.disabled = !!S.luta || s.fase !== 'preparo' || s.pronto.eu; return;
    }
    b.innerHTML = `<h3>Duelo · <em>${esc(S.pvp.adv.nome)}</em></h3><p>${S.pvp.adv.treino ? 'Time de treino · ' : ''}Toque nos rivais, arrume seu time e lute. <button type="button">Sair do duelo</button></p>`; bt.textContent = 'Lutar'; bt.disabled = !!S.luta;
    b.querySelector('button').onclick = () => { if (S.luta) return; S.pvp = null; S.riv = null; barraDuelo(); info(); desenhar(); };
  }
  async function lutarDuelo() {
    if (S.sala) { if (S.sala.fase !== 'preparo' || S.sala.pronto.eu) return; try { S.sel = null; await salvarAgora(); receberSala(await apiPvp('sala_pronto', { codigo: S.sala.codigo })); } catch (e) { toast(e.message); } return; }
    if (!S.time.length || S.abrindo) return; const d = S.pvp; S.abrindo = true;
    try { await salvarAgora(); await apiPvp('lutar', { i: d.i, tok: d.tok }); } catch (e) { toast(e.message); return; } finally { S.abrindo = false; }
    S.sel = null; S.riv = null; info();
    S.luta = { t: 0, fase: S.perfil.fase, pvp: d, adv: d.adv, us: [heroiNaLuta(), ...criarLado(S.time, 'a', 1), ...ladoDe(d.adv, 'b')], proj: [], txt: [], fim: null };
    barraDuelo(); dica();
  }
  function mostrarFim(venceu, titulo, texto, L) {
    $('#jg-res-t').textContent = titulo; $('#jg-res-t').className = venceu ? 'v' : 'd'; $('#jg-res-p').textContent = texto; if (L) resumoLuta(L, null); else $('#jg-res-x').innerHTML = '';
    $('#jg-res').classList.add('on'); $('#jg-res>div').scrollIntoView({ block: 'center', behavior: 'smooth' }); if (venceu) festa();
  }
  function fimDuelo(L, venceu) {
    if (L.vivo) {
      const s = L.vivo, outro = s.eu === 'host' ? 'guest' : 'host', quem = L.empate ? 'emp' : venceu ? s.eu : outro;
      setTimeout(async () => { for (let t = 0; t < 4; t++) { try { const v = await apiPvp('sala_resultado', { codigo: s.codigo, rodada: s.rodada, quem }); if (S.luta === L) S.luta = null; S.ultLuta = L; toast(L.empate ? 'Rodada empatada!' : venceu ? 'Você venceu a rodada!' : 'O adversário venceu a rodada.'); receberSala(v); return; } catch (e) { await new Promise((q) => setTimeout(q, 1500)); } } if (S.luta === L) S.luta = null; }, 1200); return;
    }
    setTimeout(async () => {
      let tx; try { const j = await apiPvp('resultado', { tok: L.pvp.tok, venceu }), antes = liga(j.trofeus - j.mudou)[0], hoje = liga(j.trofeus)[0]; S.ouro = j.ouro; tx = venceu ? `+${j.mudou} troféus e +${j.ganho} de ouro.${antes !== hoje ? ` Você subiu para a Liga ${hoje}!` : ''}` : `${j.mudou ? `−${-j.mudou} troféus. ` : ''}Você não perdeu ouro nem personagem.`; if (j.hxp) { const m = maestria(); S.perfil.inventario = { ...INV(), hxp: (INV().hxp || 0) + j.hxp }; tx += ` +${j.hxp} XP do Herói.`; avisaMaestria(m); heroiPainel(); } } catch (e) { tx = e.message; }
      mostrarFim(venceu, venceu ? 'Vitória!' : 'Derrota', tx, L); topo();
    }, 900);
  }
  // ---------- sala ao vivo ----------
  async function entrarSala(c) {
    c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 5) return toast('O código da sala tem 5 letras ou números.');
    if (S.luta || S.sala) return; try { await salvarAgora(); S.pvp = null; receberSala(await apiPvp('sala_entrar', { codigo: c })); $('#jg-arena').scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { toast(e.message); }
  }
  function receberSala(v) {
    const a = S.sala; if (v.ouro != null) S.ouro = v.ouro;
    v.ate = performance.now() + (v.falta || 0); S.sala = v; if (a && !v.adv) v.adv = a.adv;
    if (v.fase === 'preparo' && v.adv) { if (!a || a.fase !== 'preparo' || a.rodada !== v.rodada || JSON.stringify(a.adv) !== JSON.stringify(v.adv)) { S.pvp = { adv: v.adv, sala: true }; S.riv = null; info(); } }
    if (v.fase === 'luta' && v.luta && !v.enviado && !S.luta && S.salaLutou !== v.codigo + v.rodada) {
      S.salaLutou = v.codigo + v.rodada; S.sel = null; S.riv = null;
      const h = v.eu === 'host', sorte = rnd(v.luta.semente), adv = h ? v.luta.guest : v.luta.host; SORTE = sorte;
      const us = [...ladoDe(v.luta.host, h ? 'a' : 'b'), ...ladoDe(v.luta.guest, h ? 'b' : 'a')]; SORTE = Math.random;
      S.pvp = { adv, sala: true }; S.luta = { t: 0, fase: S.perfil.fase, pvp: S.pvp, adv, vivo: v, sorte, ini: performance.now(), n: 0, us, proj: [], txt: [], fim: null }; info();
    }
    if (v.fase === 'fim' && !S.luta) {
      const eu = v.eu === 'host' ? 0 : 1, g = v.venceu === v.eu; topo();
      if (!v.venceu) { S.sala = null; S.pvp = null; painelPvp(); }
      else mostrarFim(g, v.venceu === 'emp' ? 'Empate' : g ? 'Você venceu!' : 'Fim de jogo', v.saiu && v.saiu !== v.eu ? 'O adversário saiu da sala.' : `Placar final: ${v.placar[eu]} x ${v.placar[1 - eu]}.${g && !v.saiu ? ' Até 3 vitórias ao vivo por dia valem 5 de ouro.' : ''}`, v.saiu ? null : S.ultLuta);
    }
    barraDuelo(); if (!a || a.fase !== v.fase || a.rodada !== v.rodada) painelSala(); desenhar();
  }
  function painelSala() {
    const box = $('#jg-pvp'), s = S.sala; if (!box || !s) return;
    const link = `${location.origin}/portal.html?aba=jogo&sala=${s.codigo}`;
    box.innerHTML = `<div class="jg-pv-t" style="--k:#FF5A1F"><b>Sala ao vivo</b><span class="cod">${s.codigo}</span><small>${s.fase === 'esperando' ? 'Mande o código ou o link para o seu amigo. Ele precisa ter conta na InfynixHub.' : 'Melhor de 3. Entre as rodadas, mude o time de lugar para responder ao que ele fez.'}</small></div>${s.fase === 'esperando' ? '<button type="button" class="jg-btn jg-pv-n" data-a="link">Copiar link do convite</button>' : ''}<button type="button" class="jg-btn sec jg-pv-n" data-a="sair">Sair da sala</button>`;
    const l = box.querySelector('[data-a="link"]'); if (l) l.onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Link copiado! Agora é só mandar.'); } catch (e) { pedirTexto('Copie o link', link, 200); } };
    box.querySelector('[data-a="sair"]').onclick = async () => {
      if (s.fase !== 'esperando' && s.fase !== 'fim' && !(await confirmar('<div class="jg-q"><h3>Sair da sala?</h3><p>O adversário fica com a vitória.</p></div>', 'Sair', 'Ficar'))) return;
      try { await apiPvp('sala_sair', { codigo: s.codigo }); } catch (e) { /* a sala expira sozinha */ } S.sala = null; S.pvp = null; if (S.luta && S.luta.vivo) S.luta = null; barraDuelo(); info(); desenhar(); painelPvp();
    };
  }
  // pergunta ao servidor o que mudou na sala; para quando ela termina
  setInterval(async () => {
    const s = S.sala; if (!s || s.fase === 'fim' || S.olhando) return; if (s.fase === 'preparo') barraDuelo();
    if (S.luta && !S.luta.fim) return; const n = Date.now(); if (n - (S.olhei || 0) < 1400) return; S.olhei = n; S.olhando = true;
    try { const v = await apiPvp('sala_ver', { codigo: s.codigo }); if (S.sala && S.sala.codigo === v.codigo && !(S.luta && S.luta.fim)) receberSala(v); } catch (e) { if (S.sala === s && /não encontrada/.test(e.message)) { S.sala = null; S.pvp = null; barraDuelo(); painelPvp(); toast('A sala foi encerrada.'); } } finally { S.olhando = false; }
  }, 500);
  // passos sempre do mesmo tamanho e no relógio real: os dois veem a mesma luta
  function passoVivo() { const L = S.luta, alvo = (performance.now() - L.ini) / 1000; for (let n = 0; n < 240 && !L.fim && L.n / 40 < alvo; n++) { L.n++; passo(.025); } }

  // baú em pixel art, fechado ou aberto
  function bauCanvas(aberto, tam) {
    const c = document.createElement('canvas'); c.width = c.height = 18; c.style.width = c.style.height = tam + 'px'; c.className = 'jg-bau' + (aberto ? ' ab' : '');
    const g = c.getContext('2d'), q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    if (aberto) { q(3, 2, 12, 4, '#4a2a14'); q(4, 3, 10, 2, '#8a5226'); q(2, 2, 2, 5, '#d9a441'); q(14, 2, 2, 5, '#d9a441'); q(4, 6, 10, 3, '#FFE27A'); q(5, 5, 2, 2, '#fff6cf'); q(8, 4, 2, 3, '#FFC93C'); q(11, 5, 2, 2, '#fff6cf'); }
    else { q(2, 4, 14, 5, '#4a2a14'); q(3, 4, 12, 4, '#8a5226'); q(4, 4, 10, 1, '#b87338'); q(2, 4, 2, 5, '#d9a441'); q(14, 4, 2, 5, '#d9a441'); }
    q(2, 9, 14, 7, '#4a2a14'); q(3, 9, 12, 6, '#7a4420'); q(3, 12, 12, 1, '#5a3016'); q(2, 9, 2, 7, '#d9a441'); q(14, 9, 2, 7, '#d9a441'); q(2, 8 + (aberto ? 1 : 0), 14, 1, '#f0c060'); q(8, 8, 2, 4, '#f0c060'); q(8, 10, 2, 1, '#2a1608');
    return c;
  }
  const premioItem = (b) => `<div class="jg-pr" style="--k:${ITU[b.item].cor}"><i>${icoItem(b.item)}</i><span><b>${ITU[b.item].nome}</b><small>${ITU[b.item].d}</small></span><em>+${b.ouro} 🪙</em></div>`;
  // quem bateu mais, quem segurou mais e quanto cada um fez
  function resumoLuta(L, bau) {
    const box = $('#jg-res-x'), meus = L.us.filter((u) => u.lado === 'a').sort((a, b) => b.feito - a.feito), M = Math.max(1, ...meus.map((u) => u.feito)), T = Math.max(1, ...meus.map((u) => u.levou)); box.innerHTML = '';
    if (bau) { box.append(bauCanvas(true, 52)); box.insertAdjacentHTML('beforeend', premioItem(bau) + '<small class="jg-pr-d">Guardado na mochila: toque num personagem para equipar.</small>'); }
    const tq = meus.reduce((m, u) => (u.levou > m.levou ? u : m), meus[0]), t = document.createElement('div'); t.className = 'jg-rs';
    t.innerHTML = '<p><span>Seu time</span><span>Dano causado</span><span>Dano segurado</span></p>';
    meus.forEach((u, i) => {
      const l = document.createElement('div'); l.className = u.vivo ? '' : 'mo'; l.append(u.id === 'heroi' ? heroiCanvas(30, 0) : miniatura(u.id, 30));
      l.insertAdjacentHTML('beforeend', `<b>${u.id === 'heroi' ? esc(nomeHeroi()) : U[u.id].nome}${i === 0 && u.feito ? ' <em>Destaque</em>' : ''}${u === tq && u.levou ? ' <em class="t">Muralha</em>' : ''}</b><span><i style="width:${Math.round(u.feito / M * 100)}%"></i><u>${Math.round(u.feito)}</u></span><span class="s"><i style="width:${Math.round(u.levou / T * 100)}%"></i><u>${Math.round(u.levou)}</u></span>`);
      t.append(l);
    });
    box.append(t);
  }
  // venda de verdade na plataforma: baú com festa na arena
  async function bauVenda() {
    const n = S.perfil && S.perfil.baus_venda; if (!n || S.luta) return;
    const c = document.createElement('div'); c.className = 'jg-bv'; c.append(bauCanvas(false, 120));
    c.insertAdjacentHTML('beforeend', `<h3>Você fez uma venda!</h3><p>Cada venda aprovada na plataforma vale um baú aqui no jogo.${n > 1 ? ` Você tem <b>${n}</b> para abrir.` : ''}</p>`);
    if (!(await confirmar(c, 'Abrir o baú', 'Depois'))) return;
    try {
      const j = await api('abrir_bau_venda'); S.perfil.baus_venda = j.baus_venda; aplicarInv(j); festa();
      const d = document.createElement('div'); d.className = 'jg-bv'; d.append(bauCanvas(true, 120)); d.insertAdjacentHTML('beforeend', '<h3>Parabéns!</h3>' + premioItem(j.bau));
      await confirmar(d, j.baus_venda ? 'Próximo baú' : 'Que venha a próxima venda', 'Fechar').then((sim) => { if (sim && j.baus_venda) bauVenda(); });
    } catch (e) { toast(e.message); }
  }
  function festa() { if (POUCO) return; for (let k = 0; k < 9; k++) setTimeout(() => { const x = .5 + Math.random() * 6, y = .8 + Math.random() * 5, cor = ['#FFC93C', '#FF5A1F', '#7FD8FF', '#3DDC97', '#FF5F8A'][k % 5]; anel(x, y, 1, cor, .6); faiscas(x, y, 26, cor, 4, { max: 1, g: 2.5 }); }, k * 280); }
  // itens do personagem escolhido
  function itensHtml(u) {
    const m = mochila();
    return `<div class="jg-mo">${u.it ? `<button type="button" class="on" data-it="" style="--k:${ITU[u.it].cor}" title="Guardar na mochila">${icoItem(u.it)}<span>${ITU[u.it].nome}<small>${ITU[u.it].d}</small></span><i>Tirar</i></button>` : ''}${m.map(([k, n]) => `<button type="button" data-it="${k}" style="--k:${ITU[k].cor}" title="${ITU[k].d}">${icoItem(k)}<span>${u.it ? 'Trocar por' : 'Equipar'} ${ITU[k].nome}${n > 1 ? ` ×${n}` : ''}<small>${ITU[k].d}</small></span></button>`).join('')}${!u.it && !m.length ? '<small class="v">Sem itens na mochila. Vença o chefão da fase ${Math.ceil(S.perfil.fase / 5) * 5} para ganhar um baú.</small>' : ''}</div>`;
  }
  async function usarItem(it) {
    if (!S.sel || S.sel.onde === 'heroi' || S.luta) return;
    const { onde, i } = S.sel;
    try { await salvarAgora(); const j = await api('item_unidade', { de: onde, i, it }); S.time = j.time; S.banco = j.banco; S.perfil.inventario = j.inventario; S.sel = { onde, i }; info(); objetivo(); desenhar(); toast(it ? `${ITU[it].nome} equipado.` : 'Item guardado na mochila.'); }
    catch (e) { toast(e.message); }
  }
  // selo do item no canto do personagem
  function selo(x, y, it) { if (!it || !ITU[it]) return; const z = cs * .1; ctx.save(); ctx.translate(x + cs * .32, y - cs * .28); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#0b0a0e'; ctx.fillRect(-z - 2, -z - 2, z * 2 + 4, z * 2 + 4); ctx.fillStyle = ITU[it].cor; ctx.fillRect(-z, -z, z * 2, z * 2); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-z, -z, z, z); ctx.restore(); }
  // chefão desenhado maior, com os pés no mesmo lugar
  function maior(x, y, u, f) { if (!u.chefe) return f(); const py = y + cs * .32; ctx.save(); ctx.translate(x, py); ctx.scale(1.75, 1.75); ctx.translate(-x, -py); f(); ctx.restore(); }

  // ---------- desenho ----------
  function auraEvo(x, y, ev, tt) {
    if (!ev) return;
    const cor = EVCOR[ev], r = cs * .4;
    ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
    // anel no chão
    ctx.save(); ctx.scale(1, .32);
    const n = ev >= 5 ? 3 : ev >= 3 ? 2 : 1;
    for (let i = 0; i < n; i++) { ctx.strokeStyle = ev >= 5 ? `hsl(${(tt * 90 + i * 120) % 360},100%,62%)` : cor; ctx.lineWidth = 3 + (ev >= 4 ? 1.5 : 0); ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10 + ev * 3; ctx.beginPath(); ctx.arc(0, 0, r * (1 - i * .18), tt * (2 + ev * .4) + i * 2, tt * (2 + ev * .4) + i * 2 + Math.PI * (ev >= 2 ? 1.5 : 1)); ctx.stroke(); }
    ctx.restore();
    // brilho subindo (nível 2+), faíscas girando (3+), chamas (4+), arco-íris (5)
    if (ev >= 2) { const g = ctx.createRadialGradient(0, -cs * .2, 0, 0, -cs * .2, cs * .45); g.addColorStop(0, cor + (ev >= 4 ? '66' : '44')); g.addColorStop(1, cor + '00'); ctx.fillStyle = g; ctx.fillRect(-cs * .5, -cs * .75, cs, cs * .85); }
    if (ev >= 3) for (let i = 0; i < ev + 1; i++) { const a = tt * 2.2 + i * (Math.PI * 2 / (ev + 1)); ctx.fillStyle = ev >= 5 ? `hsl(${(tt * 120 + i * 50) % 360},100%,65%)` : (i % 2 ? '#fff' : cor); ctx.globalAlpha = .6 + .4 * Math.sin(tt * 5 + i); ctx.fillRect(Math.cos(a) * r - 2, -cs * .25 + Math.sin(a) * r * .35 - 2, 4, 4); }
    if (ev >= 4) for (let i = 0; i < 6; i++) { const k = (tt * .9 + i / 6) % 1; ctx.globalAlpha = (1 - k) * .9; ctx.fillStyle = ev >= 5 ? `hsl(${(tt * 80 + i * 60) % 360},100%,60%)` : (i % 2 ? '#FFD447' : cor); const sx = Math.sin(i * 2.1 + tt) * r * .7; ctx.fillRect(sx - 2, -k * cs * .75, 3, 4); }
    ctx.restore();
  }
  function desenharUnidade(x, y, id, e, inimigo, quadro, extra, ev) {
    const t = cs * .82, px = x - t / 2, py = y - t / 2 - cs * .06;
    if (ev) auraEvo(x, y + cs * .32, ev, performance.now() / 1000);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + cs * .32, cs * .28, cs * .08, 0, 0, 7); ctx.fill();
    const spr = id === 'heroi' ? heroiSprite(quadro) : sprite(id, inimigo, quadro);
    if (id === 'heroi') desenharAura(x, y + cs * .32, cs * .4, performance.now() / 1000);
    if (id === 'heroi') { const f = (t * 1.12) / Math.max(spr.width, spr.height), w = spr.width * f, h = spr.height * f; ctx.imageSmoothingEnabled = false; ctx.drawImage(spr, x - w / 2, py + t - h, w, h); auraArma(ctx, spr, x - w / 2, py + t - h, w, h, performance.now() / 1000); }
    else { const f = (t * 1.12) / Math.max(spr.width, spr.height), w = spr.width * f, h = spr.height * f, bob = quadro ? -cs * .02 : 0; ctx.imageSmoothingEnabled = false; ctx.drawImage(spr, x - w / 2, py + t - h + bob, w, h); if (extra && extra.flash) { ctx.globalAlpha = .6; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(spr, x - w / 2, py + t - h + bob, w, h); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; } }
    if (id === 'heroi') { ctx.fillStyle = '#FFC93C'; ctx.font = `800 ${Math.round(cs * .17)}px Inter Tight, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('★ HERÓI', x, py + 1); }
    if (extra && extra.flash && id === 'heroi') { ctx.globalAlpha = .6; ctx.globalCompositeOperation = 'lighter'; const f2 = (t * 1.12) / Math.max(spr.width, spr.height); ctx.drawImage(spr, x - spr.width * f2 / 2, py + t - spr.height * f2, spr.width * f2, spr.height * f2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    if (e > 1) { ctx.fillStyle = '#FFC93C'; ctx.font = `800 ${Math.round(cs * .2)}px Inter Tight, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(estrelas(e), x, py + 2); }
  }

  // ---------- arena: piso de pedra, moldura, pilares, tochas e plateia ----------
  const POUCO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ARENA = {};
  const CORF = { bambu: '#4fd08a', lua: '#ff3a4a', montes: '#e08a3a', muralha: '#8fa6c8', telhados: '#4a78ff', picos: '#a9d4ff', lotus: '#a05aff', vulcao: '#ff5a1a' };
  function arena(tema) {
    const W = cs * 9, H = cs * ROWS, dpr = Math.min(devicePixelRatio || 1, 2), k = tema.n + W + dpr;
    if (ARENA.k === k) return ARENA.c;
    const c = document.createElement('canvas'); c.width = W * dpr; c.height = (H + cs * .5) * dpr;
    const g = c.getContext('2d'), al = rnd(tema.n.length * 977 + 5); g.scale(dpr, dpr);
    g.drawImage(fundo(tema, W, H), 0, 0, W, H);
    // piso: cada pedra tem tom, quina clara em cima, sombra embaixo e às vezes uma rachadura
    for (let l = 0; l < ROWS; l++) for (let q = 0; q < COLS; q++) {
      const x = ox + q * cs, y = l * cs, ini = l < 4, tom = 34 + Math.floor(al() * 16) + ((l + q) % 2 ? 9 : 0);
      g.fillStyle = ini ? `rgba(${tom + 34},${tom - 8},${tom - 6},.72)` : `rgba(${tom + 6},${tom + 6},${tom + 16},.72)`; g.fillRect(x + 1, y + 1, cs - 2, cs - 2);
      g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(x + 1, y + 1, cs - 2, 2); g.fillRect(x + 1, y + 1, 2, cs - 2);
      g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(x + 1, y + cs - 4, cs - 2, 3); g.fillRect(x + cs - 3, y + 1, 2, cs - 2);
      for (let n = 0; n < 5; n++) { g.fillStyle = al() > .5 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.16)'; g.fillRect(x + 4 + al() * (cs - 12), y + 4 + al() * (cs - 12), 2 + al() * 4, 2); }
      if (al() > .8) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.5; g.beginPath(); let a = x + cs * (.2 + al() * .5), b = y + 3; g.moveTo(a, b); for (let n = 0; n < 4; n++) { a += (al() - .5) * cs * .25; b += cs * .13; g.lineTo(a, b); } g.stroke(); }
    }
    // cor da fase por cima da pedra
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .34; g.fillStyle = CORF[tema.deco] || '#888'; g.fillRect(ox, 0, cs * COLS, H); g.restore();
    // linha do meio entalhada
    const m = cs * 4; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(ox, m - 3, cs * COLS, 6); g.fillStyle = '#FF7A3A'; for (let q = 0; q < COLS * 2; q++) g.fillRect(ox + q * cs / 2 + cs * .12, m - 1, cs * .26, 2);
    // pilares dos lados
    [0, ox + cs * COLS].forEach((x0) => {
      const lg = g.createLinearGradient(x0, 0, x0 + cs, 0); lg.addColorStop(0, '#0d0c11'); lg.addColorStop(.5, '#2b2932'); lg.addColorStop(1, '#0d0c11'); g.fillStyle = lg; g.fillRect(x0, 0, cs, H + cs * .5);
      for (let l = 0; l < ROWS * 2 + 1; l++) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0, l * cs / 2, cs, 2); g.fillRect(x0 + (l % 2 ? .33 : .66) * cs, l * cs / 2, 2, cs / 2); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x0, l * cs / 2 + 2, cs, 1); }
      // estandartes
      [[2.55, '#7d1f2a', '#c8404a'], [5.05, '#a8390f', '#FF8A3A']].forEach(([l, a, b]) => { const x = x0 + cs * .27, y = l * cs, w = cs * .46, h = cs * 1.15; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 3, y + 3, w, h); g.fillStyle = a; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w / 2, y + h - cs * .2); g.lineTo(x, y + h); g.fill(); g.fillStyle = b; g.fillRect(x, y, w, 3); g.save(); g.translate(x + w / 2, y + h * .4); g.rotate(Math.PI / 4); g.fillRect(-cs * .08, -cs * .08, cs * .16, cs * .16); g.restore(); g.fillStyle = '#c9a24a'; g.fillRect(x - 3, y - 3, w + 6, 4); });
      TOCHAS.forEach((l) => { g.fillStyle = '#5a3a20'; g.fillRect(x0 + cs * .45, l * cs, cs * .1, cs * .42); g.fillStyle = '#8b8f9a'; g.fillRect(x0 + cs * .36, l * cs - 2, cs * .28, cs * .1); });
    });
    // moldura de metal dourado
    g.strokeStyle = '#17110c'; g.lineWidth = 8; g.strokeRect(ox - 1, 3, cs * COLS + 2, H - 1); g.strokeStyle = '#a9782f'; g.lineWidth = 3; g.strokeRect(ox - 1, 3, cs * COLS + 2, H - 1); g.strokeStyle = 'rgba(255,226,150,.55)'; g.lineWidth = 1; g.strokeRect(ox + 1, 5, cs * COLS - 2, H - 5);
    [[ox, 4], [ox + cs * COLS, 4], [ox, H + 1], [ox + cs * COLS, H + 1], [ox, m], [ox + cs * COLS, m]].forEach(([x, y]) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); const z = cs * .1; g.fillStyle = '#17110c'; g.fillRect(-z - 2, -z - 2, z * 2 + 4, z * 2 + 4); g.fillStyle = '#d9a441'; g.fillRect(-z, -z, z * 2, z * 2); g.fillStyle = '#fff0c0'; g.fillRect(-z, -z, z, z); g.restore(); });
    // escurece as pontas para o olho ir ao centro
    const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    ARENA.k = k; ARENA.c = c; return c;
  }
  const TOCHAS = [1.6, 4.3, 6.8];
  function tochas(tt) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    [ox / 2, ox + cs * COLS + cs / 2].forEach((x, j) => TOCHAS.forEach((l, i) => {
      const y = l * cs - 4, f = POUCO ? 1 : .86 + .1 * Math.sin(tt * 9 + i * 2 + j) + .06 * Math.sin(tt * 23 + i * 5), rr = cs * 1.7 * f;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(255,150,50,.36)'); g.addColorStop(.4, 'rgba(255,100,30,.12)'); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      for (let n = 0; n < 7; n++) { const q = POUCO ? n / 7 : (tt * 1.5 + n / 7 + i * .3) % 1, z = cs * .17 * (1 - q); ctx.fillStyle = q < .3 ? 'rgba(255,236,160,.85)' : q < .6 ? 'rgba(255,160,50,.7)' : 'rgba(220,60,20,.5)'; ctx.fillRect(x + Math.sin(tt * 6 + n * 2.3) * cs * .06 - z / 2, y - q * cs * .5 - z / 2, z, z); }
    }));
    ctx.restore();
  }
  // plateia nas laterais (só aparece quando sobra espaço fora do tabuleiro)
  const PLAT = {}; let platT = 0;
  function vulto(id) { if (PLAT[id]) return PLAT[id]; const sp = sprite(id, false, 0); if (sp.width < 2) return null; const c = document.createElement('canvas'); c.width = sp.width; c.height = sp.height; const g = c.getContext('2d'); g.drawImage(sp, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,10,18,.62)'; g.fillRect(0, 0, c.width, c.height); return (PLAT[id] = c); }
  function plateia(tt, tema) {
    const f = $('#jg-fora'); if (!f || tt - platT < (S.luta ? .06 : .12)) return; platT = tt;
    const W = f.width, H = f.height, lado = (W - cs * 9) / 2, g = f.getContext('2d'); g.clearRect(0, 0, W, H); if (lado < 34) return;
    const andar = cs * 1.15, z = cs * .82; g.imageSmoothingEnabled = false;
    for (let l = 0; l * andar < H + andar; l++) {
      const y = (l + 1) * andar;
      [0, W - lado].forEach((x0, j) => {
        const n = Math.ceil(lado / (z * .8)) + 1;
        for (let i = 0; i < n; i++) { const h = (l * 7 + i * 3 + j * 5) % IDS.length, sp = vulto(IDS[h]); if (!sp) continue; const pulo = POUCO ? 0 : Math.max(0, Math.sin(tt * (S.luta ? 7 : 1.6) + h * 1.7 + l + i)) * (S.luta ? cs * .13 : cs * .03), a = z / Math.max(sp.width, sp.height); g.drawImage(sp, x0 + (i - (l % 2 ? .5 : 0)) * z * .8, y - sp.height * a - pulo, sp.width * a, sp.height * a); }
        g.fillStyle = '#15121a'; g.fillRect(x0, y - 2, lado, cs * .3); g.fillStyle = 'rgba(255,190,120,.16)'; g.fillRect(x0, y - 2, lado, 2);
      });
    }
    [[0, lado], [W, W - lado]].forEach(([a, b]) => { const s1 = g.createLinearGradient(a, 0, b, 0); s1.addColorStop(0, 'rgba(10,8,12,.96)'); s1.addColorStop(.55, 'rgba(10,8,12,.35)'); s1.addColorStop(1, 'rgba(255,110,40,.16)'); g.fillStyle = s1; g.fillRect(Math.min(a, b), 0, lado, H); });
    const s2 = g.createLinearGradient(0, 0, 0, H); s2.addColorStop(0, 'rgba(10,8,12,.8)'); s2.addColorStop(.2, 'rgba(10,8,12,0)'); s2.addColorStop(.75, 'rgba(10,8,12,0)'); s2.addColorStop(1, 'rgba(10,8,12,.95)'); g.fillStyle = s2; g.fillRect(0, 0, W, H);
  }

  // ---------- faíscas, cortes, anéis e fumaça da luta ----------
  const FX = [];
  function fx(o) { if (FX.length < 240) FX.push({ v: 0, max: .5, vx: 0, vy: 0, g: 0, s: .07, ...o }); }
  function faiscas(x, y, n, cor, forca, extra) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = forca * (.4 + Math.random() * .8); fx({ x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f - .6, g: 4, c: i % 3 ? cor : '#fff', s: .04 + Math.random() * .06, max: .3 + Math.random() * .3, ...extra }); } }
  const anel = (x, y, r2, cor, max = .45) => fx({ tipo: 'anel', x, y, r2, c: cor, max });
  function tremer(f) { if (S.luta && !POUCO) S.luta.tremor = Math.max(S.luta.tremor || 0, f); }
  function passoFx(dt) { for (let i = FX.length - 1; i >= 0; i--) { const p = FX[i]; p.v += dt; if (p.v >= p.max) { FX.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } if (S.luta && S.luta.tremor) S.luta.tremor = Math.max(0, S.luta.tremor - dt * 2.4); }
  function desenharFx() {
    ctx.save();
    for (const p of FX) {
      const k = p.v / p.max, X = ox + p.x * cs, Y = p.y * cs; ctx.globalAlpha = 1 - k; ctx.globalCompositeOperation = p.tipo === 'fumo' ? 'source-over' : 'lighter';
      if (p.tipo === 'anel') { ctx.strokeStyle = p.c; ctx.lineWidth = Math.max(1, cs * .1 * (1 - k)); ctx.beginPath(); ctx.ellipse(X, Y, cs * p.r2 * (.2 + .8 * k), cs * p.r2 * (.2 + .8 * k) * .7, 0, 0, 7); ctx.stroke(); }
      else if (p.tipo === 'corte') { ctx.save(); ctx.translate(X, Y); ctx.rotate(p.a); ctx.strokeStyle = p.c; ctx.lineCap = 'round'; ctx.lineWidth = cs * .11 * (1 - k); ctx.beginPath(); ctx.arc(0, 0, cs * .38, -1.1 + k * .9, .4 + k * .9); ctx.stroke(); ctx.restore(); }
      else { const z = cs * p.s * (p.tipo === 'fumo' ? 1 + k : 1 - k * .5); ctx.fillStyle = p.c; if (p.tipo === 'mais') { ctx.fillRect(X - z / 2, Y - z * 1.5, z, z * 3); ctx.fillRect(X - z * 1.5, Y - z / 2, z * 3, z); } else ctx.fillRect(X - z / 2, Y - z / 2, z, z); }
    }
    ctx.restore();
  }

  function desenhar() {
    if (!ctx) return;
    const W = cs * 9, H = yBanco() + cs, tt = performance.now() / 1000;
    ctx.clearRect(0, 0, W, H);
    const tema = temaDaFase(S.luta ? S.luta.fase : (S.perfil ? S.perfil.fase : 1));
    plateia(tt, tema);
    ctx.save();
    if (S.luta && S.luta.tremor) { const f = S.luta.tremor * cs * .16; ctx.translate((Math.random() - .5) * f, (Math.random() - .5) * f); }
    ctx.drawImage(arena(tema), 0, 0, W, cs * ROWS + cs * .5);
    particulas(tema, W, cs * ROWS, tt); tochas(tt); ctx.restore();
    if (S.sel && !S.luta) for (let r = 4; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const { x, y } = celula(c, r); ctx.fillStyle = 'rgba(61,220,151,.16)'; ctx.strokeStyle = 'rgba(61,220,151,.6)'; ctx.lineWidth = 1; ctx.fillRect(x + 2, y + 2, cs - 4, cs - 4); ctx.strokeRect(x + 2.5, y + 2.5, cs - 5, cs - 5); }
    // banco
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.font = `700 ${Math.max(10, Math.round(cs * .18))}px Inter Tight, sans-serif`; ctx.textAlign = 'left';
    ctx.fillText('BANCO', ox + 8, yBanco() - 7);
    for (let i = 0; i < BANCO; i++) { const x = i * cs + 2, y = yBanco() + 2, z = cs - 4; ctx.fillStyle = '#1b1920'; ctx.fillRect(x, y, z, z); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, y, z, 4); ctx.strokeStyle = 'rgba(217,164,65,.35)'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, z - 1, z - 1); }

    S.banco.forEach((u, i) => {
      const x = i * cs, y = yBanco();
      if (S.sel && S.sel.onde === 'banco' && S.sel.i === i) { ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, cs - 6, cs - 6); }
      desenharUnidade(x + cs / 2, y + cs / 2, u.id, u.e, false, 0, null, u.ev); selo(x + cs / 2, y + cs / 2, u.it);
    });
    if (S.luta) {
      const L = S.luta;
      for (const u of L.us) if (u.vivo && u.mira) { const m = u.mira, k = 1 - m.t / (m.T || 1.2), X = ox + m.x * cs, Y = m.y * cs; ctx.fillStyle = m.c ? m.c + '2e' : 'rgba(255,60,30,.2)'; ctx.beginPath(); ctx.arc(X, Y, m.r * cs, 0, 7); ctx.fill(); ctx.fillStyle = m.c ? m.c + '55' : 'rgba(255,90,30,.38)'; ctx.beginPath(); ctx.arc(X, Y, m.r * cs * k, 0, 7); ctx.fill(); ctx.strokeStyle = m.c || '#ff6a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, m.r * cs, 0, 7); ctx.stroke(); }
      for (const u of L.us.slice().sort((p, q) => p.y - q.y)) {
        if (!u.vivo) continue;
        u.hpv = Math.max(u.hp, (u.hpv === undefined ? u.max : u.hpv) - u.max * .012);
        const a = u.alvo, lx = a ? (a.x - u.x) * u.lunge * .18 : 0, ly = a ? (a.y - u.y) * u.lunge * .18 : 0;
        const X = ox + (u.x + lx) * cs, Y = (u.y + ly) * cs;
        if (u.id === 'heroi' && u.lado === 'b') como(L.adv, () => { marcaRival(X, Y); desenharUnidade(X, Y, 'heroi', 1, true, u.quadro, { flash: u.flash > 0 }); }); else maior(X, Y, u, () => desenharUnidade(X, Y, u.id, u.e, u.lado === 'b', u.quadro, { flash: u.flash > 0 }, u.ev)); selo(X, Y, u.it);
        const bw = cs * (u.chefe ? 1.7 : .7), bx = X - bw / 2, by = Math.max(3, Y - cs * (u.chefe ? 1.2 : .55));
        ctx.fillStyle = '#0b0a0e'; ctx.fillRect(bx - 1.5, by - 1.5, bw + 3, 10); ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, bw * (u.hpv / u.max), 5);
        ctx.fillStyle = u.lado === 'a' ? '#3DDC97' : '#ff5a5a'; ctx.fillRect(bx, by, bw * (u.hp / u.max), 5);
        ctx.fillStyle = '#5FB8FF'; ctx.fillRect(bx, by + 5, bw * (u.mana / 100), 2);
      }
      for (const p of L.proj) { ctx.fillStyle = p.cor; const s = p.big ? cs * .16 : cs * .08; ctx.shadowColor = p.cor; ctx.shadowBlur = 14; ctx.fillRect(ox + p.x * cs - s / 2, p.y * cs - s / 2, s, s); ctx.fillStyle = '#fff'; ctx.fillRect(ox + p.x * cs - s / 4, p.y * cs - s / 4, s / 2, s / 2); ctx.shadowBlur = 0; }
      desenharFx();
      for (const t of L.txt) { ctx.globalAlpha = 1 - t.v / .9; ctx.fillStyle = t.c; ctx.font = `800 ${Math.round(cs * (t.g ? .3 : .22))}px Inter Tight, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(t.t, ox + t.x * cs, t.y * cs); ctx.fillText(t.t, ox + t.x * cs, t.y * cs); ctx.globalAlpha = 1; }
      return;
    }
    // prévia dos inimigos
    if (S.perfil) naFrente().forEach((u, i) => {
      const { x, y } = celula(u.p.c, 3 - u.p.l);
      if (S.riv === i) { ctx.fillStyle = 'rgba(255,90,90,.22)'; ctx.fillRect(x + 2, y + 2, cs - 4, cs - 4); ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, cs - 6, cs - 6); }
      { const q = (Math.floor(performance.now() / 500) + u.p.c) % 2; if (u.id === 'heroi') como(S.pvp.adv, () => { marcaRival(x + cs / 2, y + cs / 2); desenharUnidade(x + cs / 2, y + cs / 2, 'heroi', 1, true, q); }); else maior(x + cs / 2, y + cs / 2, u, () => desenharUnidade(x + cs / 2, y + cs / 2, u.id, 1, true, q, null, u.ev)); selo(x + cs / 2, y + cs / 2, u.it); }
      // nível do rival em estrelas, aos pés dele
      ctx.font = `800 ${Math.round(cs * .24)}px Inter Tight, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(estrelas(u.e), x + cs / 2, y + cs * .95); ctx.fillStyle = '#FFC93C'; ctx.fillText(estrelas(u.e), x + cs / 2, y + cs * .95);
    });
    // Herói no tabuleiro
    if (S.perfil) { const hp = heroiPos(), { x, y } = celula(hp.c, 4 + hp.l); if (S.sel && S.sel.onde === 'heroi') { ctx.strokeStyle = '#FFC93C'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, cs - 6, cs - 6); } desenharUnidade(x + cs / 2, y + cs / 2, 'heroi', 1, false, Math.floor(performance.now() / 420) % 2); }
    // meu time
    S.time.forEach((u, i) => {
      if (!u.p) return;
      const { x, y } = celula(u.p.c, 4 + u.p.l);
      if (S.sel && S.sel.onde === 'time' && S.sel.i === i) { ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, cs - 6, cs - 6); }
      desenharUnidade(x + cs / 2, y + cs / 2, u.id, u.e, false, (Math.floor(performance.now() / 420) + i) % 2, null, u.ev); selo(x + cs / 2, y + cs / 2, u.it);
    });
  }

  let ult = 0;
  function laco(t) {
    const dt = Math.min(.05, (t - ult) / 1000 || 0); ult = t;
    if (raiz && raiz.offsetParent !== null) { if (S.luta) { if (S.luta.vivo) passoVivo(); else passo(dt); } if (FX.length || S.luta) passoFx(dt); desenhar(); }
    requestAnimationFrame(laco);
  }

  // ---------- HERÓI: armas, visuais e auras ----------
  const RAR = { comum: { n: 'Comum', c: '#B9BFCC' }, raro: { n: 'Raro', c: '#4FA8FF' }, epico: { n: 'Épico', c: '#B57BFF' }, lendario: { n: 'Lendário', c: '#FFB23C' }, mitico: { n: 'Mítico', c: '#FF4F7B' }, reliquia: { n: 'Relíquia', c: '#3DF0D0' } };
  const ITENS = {
    rel_guerreiro_1: { tipo: 'arma', rel: true, nome: 'Espada do Fundador', cl: 'guerreiro', req: 1, preco: 150, vendas: 5, rar: 'reliquia', forma: 'espada', cor: '#7FD8FF', cores: ['#7FD8FF', '#3DF0D0', '#5B8CFF', '#B57BFF', '#FF5A1F'], b: { dano: 0.18, hp: 0.12 } },
    rel_guerreiro_2: { tipo: 'arma', rel: true, nome: 'Quebra-Céus', cl: 'guerreiro', req: 1, preco: 400, vendas: 25, rar: 'reliquia', forma: 'espada', cor: '#FFD447', cores: ['#FFD447', '#FF9A2F', '#FF4F4F', '#FF4FC8', '#FF5A1F'], b: { dano: 0.26, hp: 0.16, crit: 0.1 } },
    rel_mago_1: { tipo: 'arma', rel: true, nome: 'Cajado da Aurora', cl: 'mago', req: 1, preco: 150, vendas: 5, rar: 'reliquia', forma: 'cajado', cor: '#8CFFC8', cores: ['#8CFFC8', '#3DF0D0', '#5FA0FF', '#C08AFF', '#FF5A1F'], b: { amp: 0.26, mana: 12 } },
    rel_mago_2: { tipo: 'arma', rel: true, nome: 'Cetro do Infinito', cl: 'mago', req: 1, preco: 400, vendas: 25, rar: 'reliquia', forma: 'cajado', cor: '#FFB3E6', cores: ['#FFB3E6', '#FF6AD5', '#A05BFF', '#5F7BFF', '#FF5A1F'], b: { amp: 0.36, cura: 0.01, hp: 0.12 } },
    rel_arqueiro_1: { tipo: 'arma', rel: true, nome: 'Arco do Horizonte', cl: 'arqueiro', req: 1, preco: 150, vendas: 5, rar: 'reliquia', forma: 'arco', cor: '#BFF58A', cores: ['#BFF58A', '#5FE39A', '#3DD0F0', '#5B8CFF', '#FF5A1F'], b: { as: 0.22, dano: 0.08 } },
    rel_arqueiro_2: { tipo: 'arma', rel: true, nome: 'Arco Infynix', cl: 'arqueiro', req: 1, preco: 400, vendas: 25, rar: 'reliquia', forma: 'arco', cor: '#FFE08A', cores: ['#FFE08A', '#FFB23C', '#FF7A2F', '#FF4F7B', '#FF5A1F'], b: { as: 0.3, crit: 0.12, dano: 0.14 } },
    rel_ladino_1: { tipo: 'arma', rel: true, nome: 'Adagas do Crepúsculo', cl: 'ladino', req: 1, preco: 150, vendas: 5, rar: 'reliquia', forma: 'adagas', cor: '#C9A8FF', cores: ['#C9A8FF', '#A05BFF', '#FF5FB8', '#FF4F7B', '#FF5A1F'], b: { crit: 0.14, dano: 0.12 } },
    rel_ladino_2: { tipo: 'arma', rel: true, nome: 'Presas do Infinito', cl: 'ladino', req: 1, preco: 400, vendas: 25, rar: 'reliquia', forma: 'adagas', cor: '#9BFF8A', cores: ['#9BFF8A', '#3DF0D0', '#4FA8FF', '#8A5BFF', '#FF5A1F'], b: { crit: 0.2, dano: 0.2, as: 0.12 } },
    espada_treino: { tipo: 'arma', nome: 'Espada de Treino', cl: 'guerreiro', req: 1, preco: 3, rar: 'comum', forma: 'espada', cor: '#C9D1DC', b: { dano: 0.06 }, d: '+6% de dano' },
    lanca_ferro: { tipo: 'arma', nome: 'Lança de Ferro', cl: 'guerreiro', req: 3, preco: 8, rar: 'raro', forma: 'lanca', cor: '#AEB6C2', b: { hp: 0.1 }, d: '+10% de vida' },
    katana_lua: { tipo: 'arma', nome: 'Espada Lunar', cl: 'guerreiro', req: 4, preco: 10, rar: 'raro', forma: 'espada', cor: '#9FD0FF', b: { dano: 0.1, crit: 0.05 }, d: '+10% de dano, +5% de crítico' },
    odachi_trovao: { tipo: 'arma', nome: 'Montante do Trovão', cl: 'guerreiro', req: 7, preco: 22, rar: 'epico', forma: 'espada', cor: '#FFE45C', b: { dano: 0.18 }, d: '+18% de dano' },
    machado_dragao: { tipo: 'arma', nome: 'Machado do Dragão', cl: 'guerreiro', req: 9, preco: 35, rar: 'lendario', forma: 'machado', cor: '#FF6A3A', b: { dano: 0.15, hp: 0.1 }, d: '+15% de dano, +10% de vida' },
    lamina_mugen: { tipo: 'arma', nome: 'Lâmina Infinita', cl: 'guerreiro', req: 10, preco: 60, rar: 'mitico', forma: 'espada', cor: '#FF4F7B', b: { dano: 0.2, hp: 0.12, crit: 0.08 }, d: '+20% de dano, +12% de vida, +8% de crítico' },
    cetro_aprendiz: { tipo: 'arma', nome: 'Cajado do Aprendiz', cl: 'mago', req: 1, preco: 3, rar: 'comum', forma: 'cajado', cor: '#7FD8FF', b: { amp: 0.12 }, d: '+12% nas habilidades' },
    cajado_runico: { tipo: 'arma', nome: 'Cajado Rúnico', cl: 'mago', req: 4, preco: 10, rar: 'raro', forma: 'cajado', cor: '#5FA0FF', b: { amp: 0.16, mana: 10 }, d: '+16% nas habilidades, +10 de mana inicial' },
    cetro_lotus: { tipo: 'arma', nome: 'Cajado de Lótus', cl: 'mago', req: 6, preco: 18, rar: 'epico', forma: 'cajado', cor: '#FF8AD8', b: { cura: 0.01, amp: 0.1 }, d: '+10% nas habilidades, cura 1% da vida/s' },
    cajado_arcano: { tipo: 'arma', nome: 'Cajado Arcano', cl: 'mago', req: 9, preco: 35, rar: 'lendario', forma: 'cajado', cor: '#C08AFF', b: { amp: 0.25, mana: 20 }, d: '+25% nas habilidades, +20 de mana inicial' },
    cajado_estelar: { tipo: 'arma', nome: 'Cajado Estelar', cl: 'mago', req: 10, preco: 60, rar: 'mitico', forma: 'cajado', cor: '#FFD447', b: { amp: 0.3, cura: 0.01, hp: 0.1 }, d: '+30% nas habilidades, +10% de vida, cura 1% da vida/s' },
    arco_curto: { tipo: 'arma', nome: 'Arco Curto', cl: 'arqueiro', req: 1, preco: 3, rar: 'comum', forma: 'arco', cor: '#B07A45', b: { as: 0.08 }, d: '+8% vel. de ataque' },
    arco_tengu: { tipo: 'arma', nome: 'Arco Élfico', cl: 'arqueiro', req: 5, preco: 12, rar: 'raro', forma: 'arco', cor: '#5FD39A', b: { as: 0.15 }, d: '+15% vel. de ataque' },
    arco_tempestade: { tipo: 'arma', nome: 'Arco da Tempestade', cl: 'arqueiro', req: 7, preco: 22, rar: 'epico', forma: 'arco', cor: '#5FA0FF', b: { as: 0.2, crit: 0.05 }, d: '+20% vel. de ataque, +5% de crítico' },
    arco_fenix: { tipo: 'arma', nome: 'Arco da Fênix', cl: 'arqueiro', req: 9, preco: 35, rar: 'lendario', forma: 'arco', cor: '#FF8A2A', b: { as: 0.25, dano: 0.1 }, d: '+10% de dano, +25% vel. de ataque' },
    arco_celeste: { tipo: 'arma', nome: 'Arco Celeste', cl: 'arqueiro', req: 10, preco: 60, rar: 'mitico', forma: 'arco', cor: '#FF4F7B', b: { as: 0.3, crit: 0.1, dano: 0.1 }, d: '+10% de dano, +30% vel. de ataque, +10% de crítico' },
    adaga_curta: { tipo: 'arma', nome: 'Adagas Curtas', cl: 'ladino', req: 1, preco: 3, rar: 'comum', forma: 'adagas', cor: '#C9D1DC', b: { crit: 0.06 }, d: '+6% de crítico' },
    adagas_sombra: { tipo: 'arma', nome: 'Adagas da Sombra', cl: 'ladino', req: 4, preco: 10, rar: 'raro', forma: 'adagas', cor: '#B57BFF', b: { crit: 0.1, as: 0.05 }, d: '+5% vel. de ataque, +10% de crítico' },
    adagas_veneno: { tipo: 'arma', nome: 'Adagas Venenosas', cl: 'ladino', req: 7, preco: 22, rar: 'epico', forma: 'adagas', cor: '#6CC24A', b: { crit: 0.12, dano: 0.1 }, d: '+10% de dano, +12% de crítico' },
    leque_kitsune: { tipo: 'arma', nome: 'Adagas da Raposa', cl: 'ladino', req: 9, preco: 35, rar: 'lendario', forma: 'adagas', cor: '#FF7A2F', b: { mana: 30, dano: 0.1, crit: 0.08 }, d: '+10% de dano, +8% de crítico, +30 de mana inicial' },
    adagas_eclipse: { tipo: 'arma', nome: 'Adagas do Eclipse', cl: 'ladino', req: 10, preco: 60, rar: 'mitico', forma: 'adagas', cor: '#FF4F7B', b: { crit: 0.2, dano: 0.15, as: 0.1 }, d: '+15% de dano, +10% vel. de ataque, +20% de crítico' },
    elmo_pano: { tipo: 'elmo', nome: 'Capuz de Pano', conj: 'pano', req: 1, preco: 2, rar: 'comum', hv: 0.03 },
    peitoral_pano: { tipo: 'peitoral', nome: 'Manto de Pano', conj: 'pano', req: 1, preco: 2, rar: 'comum', hv: 0.03 },
    ombreiras_pano: { tipo: 'ombreiras', nome: 'Mantelete de Pano', conj: 'pano', req: 1, preco: 2, rar: 'comum', hv: 0.03 },
    capa_pano: { tipo: 'capa', nome: 'Capa de Pano', conj: 'pano', req: 1, preco: 2, rar: 'comum', hv: 0.03 },
    botas_pano: { tipo: 'botas', nome: 'Sandálias de Pano', conj: 'pano', req: 1, preco: 2, rar: 'comum', hv: 0.03 },
    elmo_couro: { tipo: 'elmo', nome: 'Gorro de Couro', conj: 'couro', req: 2, preco: 5, rar: 'raro', hv: 0.06 },
    peitoral_couro: { tipo: 'peitoral', nome: 'Colete de Couro', conj: 'couro', req: 2, preco: 5, rar: 'raro', hv: 0.06 },
    ombreiras_couro: { tipo: 'ombreiras', nome: 'Ombreiras de Couro', conj: 'couro', req: 2, preco: 5, rar: 'raro', hv: 0.06 },
    capa_couro: { tipo: 'capa', nome: 'Capa de Couro', conj: 'couro', req: 2, preco: 5, rar: 'raro', hv: 0.06 },
    botas_couro: { tipo: 'botas', nome: 'Botas de Couro', conj: 'couro', req: 2, preco: 5, rar: 'raro', hv: 0.06 },
    elmo_ferro: { tipo: 'elmo', nome: 'Elmo de Ferro', conj: 'ferro', req: 4, preco: 10, rar: 'epico', hv: 0.1 },
    peitoral_ferro: { tipo: 'peitoral', nome: 'Peitoral de Ferro', conj: 'ferro', req: 4, preco: 10, rar: 'epico', hv: 0.1 },
    ombreiras_ferro: { tipo: 'ombreiras', nome: 'Ombreiras de Ferro', conj: 'ferro', req: 4, preco: 10, rar: 'epico', hv: 0.1 },
    capa_ferro: { tipo: 'capa', nome: 'Capa de Ferro', conj: 'ferro', req: 4, preco: 10, rar: 'epico', hv: 0.1 },
    botas_ferro: { tipo: 'botas', nome: 'Grevas de Ferro', conj: 'ferro', req: 4, preco: 10, rar: 'epico', hv: 0.1 },
    elmo_lendario: { tipo: 'elmo', nome: 'Elmo Alado Lendário', conj: 'lendario', req: 8, preco: 25, rar: 'lendario', hv: 0.16 },
    peitoral_lendario: { tipo: 'peitoral', nome: 'Peitoral Lendário', conj: 'lendario', req: 8, preco: 25, rar: 'lendario', hv: 0.16 },
    ombreiras_lendario: { tipo: 'ombreiras', nome: 'Ombreiras Lendárias', conj: 'lendario', req: 8, preco: 25, rar: 'lendario', hv: 0.16 },
    capa_lendario: { tipo: 'capa', nome: 'Capa Lendária', conj: 'lendario', req: 8, preco: 25, rar: 'lendario', hv: 0.16 },
    botas_lendario: { tipo: 'botas', nome: 'Grevas Lendárias', conj: 'lendario', req: 8, preco: 25, rar: 'lendario', hv: 0.16 },
    aco: { tipo: 'skin', nome: 'Aço', req: 1, preco: 0, rar: 'comum', p: { el: '#9AA4B2', ar: '#C0C7D1', sb: '#6B7280', cr: '#FF5A1F', ca: '#3B82F6', ol: '#5FF2FF' } },
    bronze: { tipo: 'skin', nome: 'Bronze Antigo', req: 1, preco: 3, rar: 'comum', p: { el: '#B87333', ar: '#D49A5A', sb: '#7A4A22', cr: '#FFD27A', ca: '#7A2E1E', ol: '#FFE08A' } },
    rubro: { tipo: 'skin', nome: 'Cavaleiro Rubro', req: 2, preco: 5, rar: 'raro', p: { el: '#B23A3A', ar: '#E2E2E2', sb: '#6E1F24', cr: '#FFC93C', ca: '#1F1F28', ol: '#FFFFFF' } },
    sombrio: { tipo: 'skin', nome: 'Andarilho Sombrio', req: 3, preco: 6, rar: 'raro', p: { el: '#2C2A3A', ar: '#4A4560', sb: '#1A1826', cr: '#B57BFF', ca: '#5B2A86', ol: '#C9A8FF' } },
    jade: { tipo: 'skin', nome: 'Guarda de Jade', req: 4, preco: 8, rar: 'raro', p: { el: '#2E8B6A', ar: '#6FD1A8', sb: '#1E5A45', cr: '#F2E6A0', ca: '#14453A', ol: '#E8FFF4' } },
    sakura: { tipo: 'skin', nome: 'Sakura', req: 5, preco: 10, rar: 'epico', p: { el: '#F4A7C3', ar: '#FCE3EC', sb: '#C26A8E', cr: '#FFFFFF', ca: '#D9467A', ol: '#7A2E4A' } },
    onix: { tipo: 'skin', nome: 'Ônix e Ouro', req: 7, preco: 15, rar: 'epico', p: { el: '#16161C', ar: '#2A2A33', sb: '#0B0B10', cr: '#FFC93C', ca: '#8A6A12', ol: '#FFC93C' } },
    dragao: { tipo: 'skin', nome: 'Dragão Azul', req: 8, preco: 20, rar: 'lendario', p: { el: '#2457C5', ar: '#5FA0FF', sb: '#163A86', cr: '#3FD1C4', ca: '#0F2A66', ol: '#BFF6FF' } },
    celeste: { tipo: 'skin', nome: 'Celestial', req: 10, preco: 30, rar: 'mitico', p: { el: '#F4F1E6', ar: '#FFFFFF', sb: '#C9C2A8', cr: '#FFD447', ca: '#8FD3FF', ol: '#FFD447' } },
    brasa: { tipo: 'aura', nome: 'Aura de Brasa', req: 2, preco: 4, rar: 'comum', a: '#FF6A1F', a2: '#FFC27A' },
    gelo: { tipo: 'aura', nome: 'Aura de Gelo', req: 3, preco: 6, rar: 'raro', a: '#7FD8FF', a2: '#E6FAFF' },
    trovao: { tipo: 'aura', nome: 'Aura do Trovão', req: 5, preco: 10, rar: 'raro', a: '#FFE45C', a2: '#FFFFFF' },
    petalas: { tipo: 'aura', nome: 'Aura de Pétalas', req: 6, preco: 12, rar: 'epico', a: '#FF8AD8', a2: '#FFE1F2' },
    sombra: { tipo: 'aura', nome: 'Aura das Sombras', req: 7, preco: 14, rar: 'epico', a: '#8A5BFF', a2: '#2A1A55' },
    dourada: { tipo: 'aura', nome: 'Aura Dourada', req: 9, preco: 25, rar: 'lendario', a: '#FFC93C', a2: '#FFF3C4' },
    infinita: { tipo: 'aura', nome: 'Aura Infinita', req: 10, preco: 40, rar: 'mitico', a: '#FF4F7B', a2: '#5FE3FF', est: 'duplo' },
    raio_azul: { tipo: 'aura', nome: 'Raio Azul Duplo', req: 2, preco: 18, rar: 'epico', a: '#4FB8FF', a2: '#FFFFFF', est: 'duplo', premium: true },
    sakura_eterna: { tipo: 'aura', nome: 'Sakura Eterna', req: 3, preco: 22, rar: 'epico', a: '#FF8AD8', a2: '#FFE1F2', est: 'petalas', premium: true },
    fenix: { tipo: 'aura', nome: 'Chamas da Fênix', req: 4, preco: 30, rar: 'lendario', a: '#FF5A1F', a2: '#FFD447', est: 'chamas', premium: true },
    lua_negra: { tipo: 'aura', nome: 'Lua Negra', req: 6, preco: 38, rar: 'lendario', a: '#B57BFF', a2: '#3B1C7A', est: 'duplo', premium: true },
    galaxia: { tipo: 'aura', nome: 'Galáxia', req: 8, preco: 55, rar: 'mitico', a: '#7F5BFF', a2: '#5FE3FF', est: 'arcoiris', premium: true },
    coroa_infinita: { tipo: 'aura', nome: 'Coroa Infinita', req: 10, preco: 80, rar: 'mitico', a: '#FFC93C', a2: '#FF4F7B', est: 'coroa', premium: true },
    t_cacador: { tipo: 'titulo', nome: 'Caçador de Onis', req: 1, preco: 5, rar: 'comum' },
    t_nevoa: { tipo: 'titulo', nome: 'Mestre da Névoa', req: 2, preco: 8, rar: 'raro' },
    t_lamina: { tipo: 'titulo', nome: 'Lâmina Dourada', req: 4, preco: 15, rar: 'epico' },
    t_shogun: { tipo: 'titulo', nome: 'Shogun do Hub', req: 6, preco: 25, rar: 'lendario' },
    t_lenda: { tipo: 'titulo', nome: 'Lenda Infinita', req: 10, preco: 50, rar: 'mitico' },
  };
  const ARMA_NV_MAX = 60;
  const custoMelhoria = (nv) => 2 + Math.floor(nv * 0.6);
  const escala = (nv) => 1 + (Math.max(1, nv) - 1) * 0.03;
  // relíquias evoluem em 5 formas, em vez de subir nível
  const REL_K = [1, 1.35, 1.75, 2.2, 2.7], REL_CUSTO = [60, 120, 200, 320], REL_FORMAS = ['Adormecida', 'Desperta', 'Radiante', 'Suprema', 'Infynix'];
  const nvArma = (id) => (INV().itens[id] || {}).nv || 1, nvMax = (id) => (ITENS[id].rel ? 5 : ARMA_NV_MAX);
  const forcaArma = (id, nv) => (ITENS[id].rel ? REL_K[Math.min(5, nv) - 1] : escala(nv)), custoArma = (id, nv) => (ITENS[id].rel ? REL_CUSTO[nv - 1] : custoMelhoria(nv));
  const nvTexto = (id, nv) => (ITENS[id].rel ? `Forma ${nv}/5 · ${REL_FORMAS[nv - 1]}` : `Nível ${nv}/${ARMA_NV_MAX}`);
  const vendasTotal = () => ((S.perfil && S.perfil.baus_venda) || 0) + Number(INV().baus_abertos || 0);
  const apiItem = (acao, id) => (ITENS[id].rel ? apiPvp('reliquia_' + { equipar: 'equipar', melhorar: 'evoluir', comprar_item: 'comprar' }[acao], { id }) : api(acao, acao === 'equipar' ? { slot: ITENS[id].tipo, id } : { id }));
  const INV = () => (S.perfil && S.perfil.inventario) || { itens: { aco: { nv: 1 } }, equip: { skin: 'aco' } };
  const nomeArma = (id) => { const i = INV().itens[id]; return (i && i.nome) || ITENS[id].nome; };
  function bonusArma() {
    const id = INV().equip.arma; if (!id || !ITENS[id]) return {};
    const k = forcaArma(id, nvArma(id)), b = ITENS[id].b, o = {};
    for (const x in b) o[x] = x === 'mana' ? Math.round(b[x] * k) : b[x] * k;
    return o;
  }
  function textoBonus(id, nv) {
    const b = ITENS[id].b, k = forcaArma(id, nv), p = (v) => Math.round(v * k * 100) + '%';
    const t = [];
    if (b.dano) t.push(`+${p(b.dano)} de dano`); if (b.as) t.push(`+${p(b.as)} vel. de ataque`); if (b.amp) t.push(`+${p(b.amp)} nas habilidades`);
    if (b.hp) t.push(`+${p(b.hp)} de vida`); if (b.crit) t.push(`+${p(b.crit)} de crítico`); if (b.mana) t.push(`+${Math.round(b.mana * k)} de mana inicial`);
    if (b.cura) t.push(`cura ${(b.cura * k * 100).toFixed(1).replace('.', ',')}% da vida/s`);
    return t.join(' · ');
  }

  // sprite do Herói (16x16) com visual e arma
  const HCACHE = {};
  // ---------- herói em camadas: raça + armaduras + arma da classe ----------
  const HARTE = {"corpo":[[6,11,"zsSSSSSSsz"],[7,11,"zsoeSSoesz"],[8,11,"zseeSSeesz"],[9,11,"zsssSzsssz"],[10,12,"zssssssz"],[11,14,"zz"],[12,10,"TtttttuuuuuU"],[13,10,"TtttttuuuuuU"],[14,10,"TtttttuuuuuU"],[15,10,"TtttttuuuuuU"],[16,10,"TtttttuuuuuU"],[17,10,"TtttttuuuuuU"],[18,10,"TtttttuuuuuU"],[19,10,"TtttttuuuuuU"],[20,10,"TtttttuuuuuU"],[21,10,"TtttttuuuuuU"],[22,10,"TtttttuuuuuU"],[12,14,"sz"],[13,15,"z"],[18,10,"mllllllllllm"],[12,8,"Tt"],[13,7,"Ttu"],[14,7,"ttu"],[15,7,"ttu"],[16,7,"tuU"],[17,7,"tuU"],[18,7,"uuU"],[19,7,"sSz"],[20,7,"zzZ"],[12,22,"uU"],[13,22,"tuU"],[14,23,"tuU"],[15,23,"tuU"],[16,24,"uU"],[23,11,"nnyy"],[23,17,"nyyY"],[24,11,"nyyY"],[24,17,"nyyY"],[25,11,"nyyY"],[25,17,"nyyY"],[26,10,"MMmmm"],[26,17,"MMmmm"],[27,10,"MMMMM"],[27,17,"MMMMM"]],"mao_dir":[[17,24,"sSs"],[18,24,"sszz"],[19,25,"zZ"]],"cab_humano":[[2,13,"HHhhhk"],[3,11,"HHHhhhhhkk"],[4,10,"HHhhhhhhhhkk"],[5,10,"Hhhhhhhhhhkk"],[6,10,"h"],[6,21,"k"],[7,10,"h"],[7,21,"k"]],"cab_elfo":[[2,12,"HHHhhh"],[3,10,"HHHhhhkkkk"],[4,9,"HHhHHhhkhkkk"],[5,9,"HhhhhhhkhhkK"],[6,9,"Hhhhhhkksh"],[6,19,"hkk"],[7,10,"Hh"],[7,20,"k"],[8,10,"h"],[8,21,"k"],[9,10,"h"],[9,21,"k"],[10,10,"Hh"],[10,20,"hk"],[11,10,"Hh"],[11,20,"hk"],[12,10,"hk"],[12,20,"k"],[7,8,"S"],[8,8,"Ss"],[9,9,"s"],[7,22,"s"],[8,21,"sz"],[9,21,"z"]],"cab_anao":[[2,13,"HHhhhk"],[3,11,"HHHhhhhhkk"],[4,10,"HHhhhhhhhhkk"],[5,10,"Hhhhhhhhhhkk"],[6,10,"hkkkkkkkkh"]],"barba_anao":[[9,11,"Hh"],[9,19,"hk"],[10,11,"Hhhhhhhhhk"],[11,10,"HhHhhHhhhhkk"],[12,10,"HhkHhkHhkhkk"],[13,10,"HhkHhkHhkhhk"],[14,10,"hHkhHkhHkhkk"],[15,11,"HkhHkhHkhkk"],[16,11,"hkhHkhhkkk"],[17,12,"hkHkhkkk"],[18,13,"hkkkkk"],[19,14,"kkkk"]],"cab_orc":[[1,15,"k"],[2,14,"hkk"],[3,13,"hhkk"],[4,13,"hhkkk"],[5,12,"hhhkkk"],[6,11,"zz"],[6,19,"zz"],[7,9,"ss"],[7,21,"sz"],[8,10,"s"],[8,21,"z"],[10,12,"zoSsssoz"]],"elmo_pano":[[1,13,"aaaqqq"],[2,11,"Aaaaaqqqqq"],[3,10,"Aaaaaaqqqqqq"],[4,9,"Aaaaaaaqqqqqq"],[5,9,"Aaa"],[5,19,"qqQ"],[6,9,"Aa"],[6,20,"qQ"],[7,9,"Aa"],[7,21,"Q"],[8,9,"aa"],[8,21,"Q"],[9,9,"aq"],[9,21,"Q"],[10,9,"qq"],[10,20,"qQ"],[11,10,"qQ"],[11,19,"qQ"],[5,12,"Gggggggj"]],"elmo_couro":[[2,13,"AAAaaq"],[3,11,"AAAaaaaaqQ"],[4,10,"AAaaaaaaqqqQ"],[5,10,"AaaaaaaaqqqQ"],[6,10,"jjjjjjjjjjJJ"]],"elmo_ferro":[[1,13,"AAaaaq"],[2,12,"AAaaaaqq"],[3,11,"AAaaagaaqQ"],[4,10,"AAaaaagaaaqQ"],[5,10,"GGgggggggjjJ"],[6,10,"Aa"],[6,20,"qQ"],[7,10,"aa"],[7,20,"qQ"],[8,10,"aq"],[8,20,"QQ"],[9,10,"qq"],[9,20,"QJ"]],"elmo_lendario":[[0,15,"Gj"],[1,13,"AAaaaq"],[2,12,"AAaaaaqq"],[3,11,"AAaaaCaaqQ"],[4,10,"AAaaaacaaaqQ"],[5,10,"GGgggggggjjJ"],[6,10,"Aa"],[6,20,"qQ"],[7,10,"aa"],[7,20,"qQ"],[8,10,"aq"],[8,20,"QQ"],[2,7,"oo"],[3,6,"ooo"],[4,7,"oK"],[5,8,"K"],[2,23,"oo"],[3,23,"ooo"],[4,23,"Ko"],[5,23,"K"]],"peito_pano":[[12,9,"AaaaaaaqqqqqQ"],[13,9,"AaaaaaaqqqqqQ"],[14,9,"AaaaaaaqqqqqQ"],[15,9,"AaaaaaaqqqqqQ"],[16,9,"AaaaaaaqqqqqQ"],[17,9,"AaaaaaaqqqqqQ"],[18,9,"AaaaaaaqqqqqQ"],[19,9,"AaaaaaaqqqqqQ"],[20,9,"AaaaaaaqqqqqQ"],[21,9,"AaaaaaaqqqqqQ"],[22,9,"AaaaaaaqqqqqQ"],[23,9,"AaaaaaaqqqqqQ"],[24,8,"AaaaaaaaqqqqqqQ"],[25,8,"AaaaaaaaqqqqqqQ"],[26,8,"AaaaaaaaqqqqqqQ"],[27,8,"AaaaaaaaqqqqqqQ"],[12,14,"sz"],[13,15,"z"],[19,9,"GggggggjjjjJ"],[28,9,"jjjjjjjjjjjjj"]],"peito_couro":[[12,10,"AaaaaaqqqqqQ"],[13,10,"AaaaaaqqqqqQ"],[14,10,"AaaaaaqqqqqQ"],[15,10,"AaaaaaqqqqqQ"],[16,10,"AaaaaaqqqqqQ"],[17,10,"AaaaaaqqqqqQ"],[18,10,"AaaaaaqqqqqQ"],[19,10,"AaaaaaqqqqqQ"],[20,10,"AaaaaaqqqqqQ"],[21,10,"AaaaaaqqqqqQ"],[12,14,"Jj"],[13,15,"J"],[14,12,"J"],[15,13,"J"],[16,14,"J"],[17,15,"J"],[18,16,"J"],[19,17,"J"],[21,10,"JJJJJgGjJJJJ"],[22,10,"jjjjjjjjjjjj"]],"peito_ferro":[[12,10,"AaaaaaqqqqqQ"],[13,10,"AaaaaaqqqqqQ"],[14,10,"AaaaaaqqqqqQ"],[15,10,"AaaaaaqqqqqQ"],[16,10,"AaaaaaqqqqqQ"],[17,10,"AaaaaaqqqqqQ"],[18,10,"AaaaaaqqqqqQ"],[19,10,"AaaaaaqqqqqQ"],[12,10,"GgggggjjjjjJ"],[15,15,"Aq"],[16,15,"aq"],[19,10,"qqqqqqQQQQQQ"],[20,10,"AaaQAaaqQAqQ"],[21,10,"AaqQAaqqQAqQ"],[22,10,"aqqQaqqqQaqQ"],[23,11,"QQQ"],[23,17,"QQQ"]],"peito_lendario":[[12,10,"AaaaaaqqqqqQ"],[13,10,"AaaaaaqqqqqQ"],[14,10,"AaaaaaqqqqqQ"],[15,10,"AaaaaaqqqqqQ"],[16,10,"AaaaaaqqqqqQ"],[17,10,"AaaaaaqqqqqQ"],[18,10,"AaaaaaqqqqqQ"],[19,10,"AaaaaaqqqqqQ"],[12,10,"GGgggggjjjjJ"],[15,14,"GCcJ"],[16,14,"jccJ"],[17,15,"jJ"],[19,10,"GgggggjjjjjJ"],[20,10,"AaaJAaaqJAqQ"],[21,10,"AaqJAaqqJAqQ"],[22,10,"GgjJGgjjJGjJ"],[23,11,"JJJ"],[23,17,"JJJ"]],"omb_pano":[[11,8,"Aaa"],[12,7,"Aaaq"],[13,7,"aqq"],[11,21,"aaq"],[12,21,"aqqQ"],[13,22,"qqQ"]],"omb_couro":[[11,7,"AAaq"],[12,6,"AAaaqQ"],[13,6,"aaqqQQ"],[14,7,"jjJ"],[11,21,"AAaq"],[12,20,"Aaaaqq"],[13,20,"aaqqQQ"],[14,21,"jjJ"]],"omb_ferro":[[11,6,"AAAaq"],[12,5,"AAaaaqQ"],[13,5,"aaaqqQQ"],[14,6,"GggjJ"],[11,21,"AAaqq"],[12,20,"AaaaqqQ"],[13,20,"aaqqQQQ"],[14,21,"GggjJ"]],"omb_lendario":[[9,6,"G"],[10,5,"Gj"],[9,25,"j"],[10,25,"gJ"],[11,5,"GAAAaq"],[12,4,"GAAaaaqQ"],[13,4,"gaaaqqQQ"],[14,5,"GggCjJ"],[11,21,"AAaqqJ"],[12,20,"AaaaqqQJ"],[13,20,"aaqqQQQj"],[14,21,"GgCjJ"]],"capa":[[13,7,"xX"],[14,7,"xX"],[15,7,"xX"],[16,7,"xX"],[17,7,"xX"],[18,7,"xX"],[19,7,"xX"],[20,7,"xX"],[21,7,"xX"],[22,7,"xX"],[23,7,"xX"],[24,7,"xX"],[25,7,"xX"],[26,7,"xX"],[27,7,"xX"],[28,7,"xX"],[13,23,"xX"],[14,23,"xX"],[15,23,"xX"],[16,23,"xX"],[17,23,"xX"],[18,23,"xX"],[19,23,"xX"],[20,23,"xX"],[21,23,"xX"],[22,23,"xX"],[23,23,"xX"],[24,23,"xX"],[25,23,"xX"],[26,23,"xX"],[27,23,"xX"],[28,23,"xX"],[29,8,"X"],[29,23,"X"]],"capa_borda":[[29,7,"GgjJ"],[29,22,"GgjJ"]],"bota_pano":[[26,10,"aaqqQ"],[26,17,"aaqqQ"],[27,10,"aqqQQ"],[27,17,"aqqQQ"]],"bota_couro":[[24,10,"Aaaqq"],[24,17,"Aaaqq"],[25,10,"AaaqQ"],[25,17,"AaaqQ"],[26,10,"aaqqQ"],[26,17,"aaqqQ"],[27,9,"jjjjJJ"],[27,17,"jjjjJJ"]],"bota_ferro":[[23,11,"Aaqq"],[23,17,"aaqQ"],[24,11,"aaqQ"],[24,17,"aqqQ"],[25,10,"GgjjJ"],[25,17,"GgjjJ"],[26,9,"AaaaqQ"],[26,17,"AaaaqQ"],[27,9,"aqqqQQ"],[27,17,"aqqqQQ"]],"bota_lendario":[[23,11,"Aaqq"],[23,17,"aaqQ"],[24,11,"aaqQ"],[24,17,"aqqQ"],[25,10,"GgCjJ"],[25,17,"GgCjJ"],[26,9,"AaaaqQ"],[26,17,"AaaaqQ"],[27,9,"GgggjJ"],[27,17,"GgggjJ"]],"espada":[[1,26,"1"],[2,26,"12"],[3,26,"12"],[4,26,"12"],[5,26,"12"],[6,26,"12"],[7,26,"12"],[8,26,"12"],[9,26,"12"],[10,26,"12"],[11,26,"12"],[12,26,"12"],[13,26,"12"],[14,26,"12"],[15,24,"jjjjJ"],[16,26,"v"],[19,26,"J"]],"espada_t3":[[0,26,"C"],[15,24,"GggjJ"],[14,25,"g"],[14,28,"j"],[8,26,"C"]],"machado":[[3,26,"v"],[4,26,"w"],[5,26,"w"],[6,26,"v"],[7,26,"w"],[8,26,"w"],[9,26,"v"],[10,26,"w"],[11,26,"w"],[12,26,"v"],[13,26,"w"],[14,26,"w"],[15,26,"v"],[16,26,"w"],[17,26,"w"],[18,26,"v"],[19,26,"w"],[20,26,"w"],[21,26,"v"],[22,26,"w"],[23,26,"w"],[24,26,"v"],[25,26,"w"],[26,26,"w"],[27,26,"v"],[28,26,"w"],[29,26,"w"],[2,26,"1"],[3,27,"12"],[4,27,"1123"],[5,27,"11223"],[6,27,"12234"],[7,27,"12234"],[8,27,"1234"],[9,27,"234"],[10,27,"34"],[4,25,"2"],[5,24,"12"],[6,25,"3"]],"machado_t3":[[3,26,"J"],[7,26,"j"],[11,26,"J"],[6,29,"C"]],"cajado":[[4,26,"w"],[5,26,"w"],[6,26,"v"],[7,26,"w"],[8,26,"w"],[9,26,"v"],[10,26,"w"],[11,26,"w"],[12,26,"v"],[13,26,"w"],[14,26,"w"],[15,26,"v"],[16,26,"w"],[17,26,"w"],[18,26,"v"],[19,26,"w"],[20,26,"w"],[21,26,"v"],[22,26,"w"],[23,26,"w"],[24,26,"v"],[25,26,"w"],[26,26,"w"],[27,26,"v"],[28,26,"w"],[29,26,"w"],[0,26,"1"],[1,25,"121"],[2,25,"1C2"],[3,25,"234"],[4,25,"jgj"]],"cajado_t3":[[0,25,"G"],[0,27,"G"],[1,24,"G"],[1,28,"j"],[3,24,"j"],[3,28,"J"]],"arco":[[7,4,"w"],[8,3,"w"],[9,2,"w"],[10,2,"w"],[11,1,"w"],[12,1,"w"],[13,1,"w"],[14,1,"w"],[15,1,"w"],[16,1,"w"],[17,1,"w"],[18,1,"w"],[19,2,"w"],[20,2,"w"],[21,2,"w"],[22,3,"w"],[23,4,"w"],[7,5,"K"],[8,5,"K"],[9,5,"K"],[10,5,"K"],[11,5,"K"],[12,5,"K"],[13,5,"K"],[14,5,"K"],[15,5,"K"],[16,5,"K"],[17,5,"K"],[18,5,"K"],[19,5,"K"],[20,5,"K"],[21,5,"K"],[22,5,"K"],[23,5,"K"],[6,5,"v"],[24,5,"v"],[14,1,"2"],[15,1,"1"],[16,1,"2"]],"arco_t3":[[9,2,"3"],[11,1,"3"],[19,1,"3"],[21,2,"3"],[15,0,"C"],[7,4,"j"],[23,4,"j"]],"adagas":[[12,26,"1"],[13,26,"12"],[14,26,"12"],[15,26,"12"],[16,25,"jjJ"],[17,26,"v"],[21,6,"jjJ"],[22,7,"1"],[23,7,"12"],[24,7,"12"],[25,7,"2"]],"adagas_t3":[[11,26,"C"],[16,25,"GgJ"],[21,6,"GgJ"],[25,7,"C"]],"lanca":[[4,26,"w"],[5,26,"w"],[6,26,"v"],[7,26,"w"],[8,26,"w"],[9,26,"v"],[10,26,"w"],[11,26,"w"],[12,26,"v"],[13,26,"w"],[14,26,"w"],[15,26,"v"],[16,26,"w"],[17,26,"w"],[18,26,"v"],[19,26,"w"],[20,26,"w"],[21,26,"v"],[22,26,"w"],[23,26,"w"],[24,26,"v"],[25,26,"w"],[26,26,"w"],[27,26,"v"],[28,26,"w"],[29,26,"w"],[0,26,"1"],[1,25,"112"],[2,25,"123"],[3,26,"3"],[4,25,"jgj"]],"lanca_t3":[[1,24,"C"],[4,25,"GgJ"],[5,26,"2"]],"mao_esq":[[19,7,"sSz"],[20,7,"zzZ"]]};
  const HRACAS = { humano: { n: 'Humano', pele: ['#ffe0bf', '#f2b98d', '#c98a5e', '#8a5636'], cab: ['#a8683a', '#7a4624', '#4e2a14'], d: '+8% de vida do Herói' },
    elfo: { n: 'Elfo', pele: ['#fff0dc', '#f7cfa6', '#d9a074', '#9a6a45'], cab: ['#fff0a0', '#f2c23a', '#c08a1c'], d: '+10% de velocidade de ataque do Herói' },
    anao: { n: 'Anão', pele: ['#ffd9b8', '#eeac80', '#c27c52', '#82492c'], cab: ['#ffb070', '#e9772f', '#b14c1d'], d: '+15% de vida do Herói' },
    orc: { n: 'Orc', pele: ['#c2e88a', '#86b84e', '#55802f', '#2f4a1a'], cab: ['#4a4458', '#2c2836', '#17141f'], d: '+12% de ataque do Herói' } };
  const HCLASSES = { guerreiro: { n: 'Guerreiro', ic: '⚔️', d: 'Corpo a corpo, aguenta muito dano. Espadas, lanças e machados.' },
    mago: { n: 'Mago', ic: '🔮', d: 'Ataca de longe com magia em área. Cajados.' },
    arqueiro: { n: 'Arqueiro', ic: '🏹', d: 'O maior alcance e ataques rápidos. Arcos.' },
    ladino: { n: 'Ladino', ic: '🗡️', d: 'Pula na linha de trás e acerta críticos. Adagas.' } };
  const HCONJ = { pano: { A: '#c9b98f', G: '#8a6a3a', capa: '#6b7280' }, couro: { A: '#a86a3a', G: '#5a3420', capa: '#7a2e1e' }, ferro: { A: '#b9c3d0', G: '#5f6878', capa: '#b8322a' }, lendario: { A: '#f2c23a', G: '#9b5de5', capa: '#5b2a86', gema: '#5ff2ff' } };
  const HFIXO = { T: '#efe0bf', t: '#d6c094', u: '#a88f62', U: '#6e5a3a', n: '#5a5470', y: '#3c3650', Y: '#28233a', M: '#3e2412', m: '#6a3f20', l: '#9a6235', o: '#ffffff', e: '#16121a', K: '#9aa4b2', W: '#d39a5a', w: '#a56a35', v: '#74461f' };
  const SLOTS_ARM = ['elmo', 'peitoral', 'ombreiras', 'capa', 'botas'];
  const SLOT_N = { arma: '⚔️ Arma', elmo: '⛑️ Elmo', peitoral: '🛡️ Peitoral', ombreiras: '🦾 Ombreiras', capa: '🧣 Capa', botas: '🥾 Botas', aura: '✨ Aura', titulo: '🏷️ Título' };
  const TIER = { comum: 1, raro: 2, epico: 3, lendario: 4, mitico: 5 };
  function rampa(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [.18, 0, -.17, -.32].map((dl) => { const L = Math.max(0, Math.min(1, l + dl)); let R, G, B; if (!s) R = G = B = L; else { const q = L < .5 ? L * (1 + s) : L + s - L * s, p = 2 * L - q; R = f(p, q, h + 1 / 3); G = f(p, q, h); B = f(p, q, h - 1 / 3); } return '#' + [R, G, B].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); });
  }
  function palConj(c) {
    const S0 = HCONJ[c], a = rampa(S0.A), g = rampa(S0.G), k = rampa(S0.capa), gem = S0.gema || '#5ff2ff';
    const p = { A: a[0], a: a[1], q: a[2], Q: a[3], G: g[0], g: g[1], j: g[2], J: g[3], x: k[1], X: k[3], C: gem, c: rampa(gem)[2] };
    if (c === 'lendario') Object.assign(p, { G: '#fff0a0', g: '#f2c23a', j: '#c08a1c', J: '#7a5410' });
    return p;
  }
  // ---------- Maestria (XP de batalha) e poderes de raça. Os números são os mesmos do servidor ----------
  const MAESTRIA = [0, 40, 100, 180, 290, 430, 600, 800, 1050, 1350], PODER_REQ = [1, 4, 7], PODER_CUSTO = [[25, 30, 50], [70, 60, 100], [160, 120, 200]];
  const maestria = () => { const x = INV().hxp || 0; let n = 1; MAESTRIA.forEach((v, i) => { if (x >= v) n = i + 1; }); return n; };
  const pct = (v) => Math.round(v * 100) + '%';
  // tipo: area (marca o chão), todos (inimigos), time ou eu. Cada lista tem o valor dos graus 1, 2 e 3
  const PODERES = {
    humano1: { n: 'Grito de Guerra', ic: '📣', c: '#FFC93C', tipo: 'time', dur: 5, dano: [.2, .3, .4], d: (i, p) => `Time com +${pct(p.dano[i])} de dano por 5 s` },
    humano2: { n: 'Estandarte Real', ic: '🚩', c: '#3DDC97', tipo: 'time', cura: [.12, .18, .24], d: (i, p) => `Cura ${pct(p.cura[i])} da vida do time` },
    humano3: { n: 'Muralha de Escudos', ic: '🛡️', c: '#8FB8E8', tipo: 'time', dur: 6, arm: [40, 60, 80], d: (i, p) => `Time com +${p.arm[i]} de armadura por 6 s` },
    elfo1: { n: 'Chuva de Flechas', ic: '🏹', c: '#7CF5B5', tipo: 'area', r: 1.6, bate: [1.5, 2, 2.5], d: (i, p) => `Área: ${pct(p.bate[i])} do ataque em quem estiver no círculo` },
    elfo2: { n: 'Vento Veloz', ic: '🌪️', c: '#6FE3C4', tipo: 'time', dur: 5, as: [.25, .35, .45], d: (i, p) => `Time com +${pct(p.as[i])} de velocidade de ataque por 5 s` },
    elfo3: { n: 'Raízes Ancestrais', ic: '🌿', c: '#58D68D', tipo: 'area', r: 2, bate: [1.2, 1.6, 2], para: [1.5, 2, 2.5], d: (i, p) => `Área: ${pct(p.bate[i])} do ataque e prende por ${String(p.para[i]).replace('.', ',')} s` },
    anao1: { n: 'Martelo Sísmico', ic: '🔨', c: '#FFB45A', tipo: 'area', r: 1.4, bate: [1.4, 1.8, 2.3], para: [.6, .8, 1], d: (i, p) => `Área: ${pct(p.bate[i])} do ataque e atordoa por ${String(p.para[i]).replace('.', ',')} s` },
    anao2: { n: 'Pele de Pedra', ic: '🪨', c: '#C9B8A0', tipo: 'eu', dur: 6, arm: [80, 120, 160], cura: [.15, .2, .25], d: (i, p) => `Herói com +${p.arm[i]} de armadura por 6 s e cura de ${pct(p.cura[i])}` },
    anao3: { n: 'Terremoto', ic: '🌋', c: '#FF7A3A', tipo: 'todos', bate: [1, 1.3, 1.6], para: [.8, 1, 1.2], d: (i, p) => `Todos os inimigos: ${pct(p.bate[i])} do ataque e atordoa por ${String(p.para[i]).replace('.', ',')} s` },
    orc1: { n: 'Fúria Orc', ic: '😡', c: '#FF5A5A', tipo: 'eu', dur: 6, dano: [.35, .5, .65], as: [.3, .4, .5], d: (i, p) => `Herói com +${pct(p.dano[i])} de dano e +${pct(p.as[i])} de velocidade por 6 s` },
    orc2: { n: 'Pancada Brutal', ic: '👊', c: '#FF8A3A', tipo: 'area', r: 1.5, bate: [1.8, 2.3, 2.9], d: (i, p) => `Área: ${pct(p.bate[i])} do ataque, igual ao golpe dos chefões` },
    orc3: { n: 'Horda Sangrenta', ic: '🩸', c: '#FF4A4A', tipo: 'time', dur: 6, dano: [.2, .28, .36], as: [.15, .2, .25], d: (i, p) => `Time com +${pct(p.dano[i])} de dano e +${pct(p.as[i])} de velocidade por 6 s` },
  };
  const poderAtivo = () => { const I = INV(), h = I.heroi, nv = Math.min(3, (I.poderes || {})[I.poder] || 0); return h && nv && PODERES[I.poder] && I.poder.startsWith(h.raca) ? { id: I.poder, nv } : null; };
  function xpHtml() {
    const x = INV().hxp || 0, m = maestria(), a = MAESTRIA[m - 1], b = MAESTRIA[m];
    return `<div class="jg-xp"><div><b>Maestria ${m}</b><span>${b ? `${x - a}/${b - a} XP` : 'Máxima'}</span></div><i><s style="width:${b ? Math.round((x - a) / (b - a) * 100) : 100}%"></s></i><small>+${(m - 1) * 2}% de vida e ataque do Herói. Lute para ganhar XP.</small></div>`;
  }
  function poderesHtml() {
    const I = INV(), h = heroiDados(); if (!h) return ''; const m = maestria();
    return `<div class="jg-pd">${[0, 1, 2].map((i) => {
      const id = h.raca + (i + 1), p = PODERES[id], nv = (I.poderes || {})[id] || 0, on = I.poder === id && nv, custo = PODER_CUSTO[i][nv], req = PODER_REQ[i] + nv;
      const bt = nv >= 3 ? '<span class="jg-tag ok">Grau máximo</span>' : nv && m < req ? `<span class="jg-tag">🔒 Grau ${nv + 1} na Maestria ${req}</span>` : `<button type="button" class="jg-btn mini${nv ? ' sec' : ''}" data-pc="${id}">${nv ? `Grau ${nv + 1}` : 'Comprar já'} · ${custo} 🪙</button>`;
      return `<div class="jg-pd-c${on ? ' on' : ''}${nv ? '' : ' off'}" style="--k:${p.c}"><span class="ic">${p.ic}</span><div><b>${p.n}</b> <em>${nv ? 'Grau ' + nv : `Grátis na Maestria ${PODER_REQ[i]}`}</em><small>${p.d(Math.max(0, nv - 1), p)}</small>${nv && nv < 3 ? `<small class="px">Grau ${nv + 1}: ${p.d(nv, p)}</small>` : ''}</div><div class="bt">${on ? '<span class="jg-tag ok">Em uso</span>' : nv ? `<button type="button" class="jg-btn mini" data-pu="${id}">Usar</button>` : ''}${bt}</div></div>`;
    }).join('')}</div>`;
  }
  function ligaPoderes(el, depois) {
    const faz = async (acao, id, msg) => { try { aplicarInv(await api(acao, { id })); toast(msg); if (depois) depois(); } catch (e) { toast(e.message); } };
    el.querySelectorAll('[data-pu]').forEach((b) => b.onclick = () => faz('poder_usar', b.dataset.pu, `${PODERES[b.dataset.pu].n} pronto para a luta!`));
    el.querySelectorAll('[data-pc]').forEach((b) => b.onclick = async () => {
      const id = b.dataset.pc, p = PODERES[id], i = Number(id.slice(-1)) - 1, nv = (INV().poderes || {})[id] || 0, c = PODER_CUSTO[i][nv];
      if (S.ouro < c) return toast(`Ouro insuficiente: precisa de ${c} 🪙.`);
      if (await confirmar(`<div class="jg-q"><h3>${p.ic} ${p.n}</h3><p>${nv ? `Grau ${nv} → <b>Grau ${nv + 1}</b><br>` : ''}${p.d(nv, p)}.</p>${nv ? '' : `<p>Você também ganha este poder de graça na Maestria ${PODER_REQ[i]}.</p>`}<p class="custo">Custa ${c} 🪙 · você tem ${S.ouro} 🪙</p></div>`, `Comprar · ${c} 🪙`, 'Agora não')) faz('poder_comprar', id, `${p.n} no grau ${nv + 1}!`);
    });
  }
  // aviso quando o Herói sobe de Maestria ou ganha um poder
  function avisaMaestria(antes, novos) {
    const m = maestria(); if (novos && novos.length) toast(`Novo poder: ${novos.map((i) => PODERES[i].n).join(' e ')}!`); else if (m > antes) toast(`Seu Herói chegou na Maestria ${m}!`);
    if (m > antes) festa();
  }
  const heroiDados = () => { const h = INV().heroi; return h && HRACAS[h.raca] && HCLASSES[h.classe] ? h : null; };
  const ARMA_PADRAO = { guerreiro: 'espada_treino', mago: 'cetro_aprendiz', arqueiro: 'arco_curto', ladino: 'adaga_curta' };
  function heroiSprite(quadro, troca) {
    const hd = heroiDados() || { raca: 'humano', classe: 'guerreiro' }, raca = (troca && troca.raca) || hd.raca, classe = (troca && troca.classe) || hd.classe;
    const eq = Object.assign({}, INV().equip, troca && troca.equip);
    let aid = eq.arma && ITENS[eq.arma] && ITENS[eq.arma].cl === classe ? eq.arma : ARMA_PADRAO[classe];
    const fm = ITENS[aid].rel ? Math.min(5, (troca && troca.forma) || nvArma(aid)) : 0;
    const k = [raca, classe, aid + fm, eq.elmo, eq.peitoral, eq.ombreiras, eq.capa, eq.botas].join('|'); if (HCACHE[k]) return HCACHE[k];
    const W = 42, H = 38, OX = 5, OY = 1, R = HRACAS[raca], base = Object.assign({}, HFIXO);
    'SszZ'.split('').forEach((ch, i) => base[ch] = R.pele[i]); 'Hhk'.split('').forEach((ch, i) => base[ch] = R.cab[i]);
    const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H; const g = cv2.getContext('2d');
    const img = g.createImageData(W, H), dd = img.data;
    const put = (nome, pal) => { (HARTE[nome] || []).forEach(([y, x, t]) => { for (let i = 0; i < t.length; i++) { const ch = t[i]; if (ch === ' ' || ch === '.') continue; const c = (pal && pal[ch]) || base[ch]; if (!c) continue; const X = x + i + OX, Y = y + OY; if (X < 0 || X >= W || Y < 0 || Y >= H) continue; const o = (Y * W + X) * 4; dd[o] = parseInt(c.slice(1, 3), 16); dd[o + 1] = parseInt(c.slice(3, 5), 16); dd[o + 2] = parseInt(c.slice(5, 7), 16); dd[o + 3] = 255; } }); };
    const A = fm ? { ...ITENS[aid], cor: ITENS[aid].cores[fm - 1] } : ITENS[aid], tier = fm ? [4, 4, 5, 5, 6][fm - 1] : TIER[A.rar] || 1, ra = rampa(A.cor), pa = { 1: ra[0], 2: ra[1], 3: ra[2], 4: ra[3], C: tier >= 3 ? ra[0] : '#ffffff', G: '#fff0a0', g: '#f2c23a', j: '#c08a1c', J: '#7a5410' };
    const conj = (slot) => eq[slot] && ITENS[eq[slot]] && ITENS[eq[slot]].tipo === slot ? ITENS[eq[slot]].conj : null;
    const cCapa = conj('capa'), cBota = conj('botas'), cPeito = conj('peitoral'), cOmb = conj('ombreiras'), cElmo = conj('elmo');
    if (cCapa) put('capa', palConj(cCapa));
    if (A.forma === 'arco') { put('arco', pa); if (tier >= 3) put('arco_t3', pa); }
    put('corpo');
    if (cBota) put('bota_' + cBota, palConj(cBota));
    if (cPeito) put('peito_' + cPeito, palConj(cPeito));
    put('cab_' + raca); if (raca === 'anao') put('barba_anao');
    if (cCapa === 'lendario') put('capa_borda', palConj('lendario'));
    if (cOmb) put('omb_' + cOmb, palConj(cOmb));
    if (cElmo) put('elmo_' + cElmo, palConj(cElmo));
    if (A.forma !== 'arco') { put(A.forma, pa); if (tier >= 3) put(A.forma + '_t3', pa); }
    put('mao_dir'); if (A.forma === 'arco' || A.forma === 'adagas') put('mao_esq');
    const cheio = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && dd[(Y * W + X) * 4 + 3] > 0, borda = [];
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (!cheio(X, Y) && (cheio(X + 1, Y) || cheio(X - 1, Y) || cheio(X, Y + 1) || cheio(X, Y - 1))) borda.push((Y * W + X) * 4);
    borda.forEach((o) => { dd[o] = 0x12; dd[o + 1] = 0x0d; dd[o + 2] = 0x14; dd[o + 3] = 255; });
    g.putImageData(img, 0, 0);
    cv2.armaInfo = { tier, cor: A.cor, forma: A.forma };
    HCACHE[k] = cv2; return cv2;
  }
  // aura da arma: brilho e faíscas girando em volta da arma (mais forte quanto mais rara)
  function auraArma(g, spr, x, y, w, h, t) {
    const a = spr.armaInfo; if (!a || a.tier < 2) return;
    const f = w / 42, cx = a.forma === 'arco' ? x + 3 * f : x + 32 * f, cy = a.forma === 'arco' ? y + 16 * f : y + (a.forma === 'adagas' ? 15 : 9) * f, rr = (a.forma === 'arco' ? 10 : 8) * f;
    g.save(); g.globalCompositeOperation = 'lighter';
    const grd = g.createRadialGradient(cx, cy, 0, cx, cy, rr * 1.6); grd.addColorStop(0, a.cor + (a.tier >= 4 ? '66' : '40')); grd.addColorStop(1, a.cor + '00');
    g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, rr * 1.6, 0, 7); g.fill();
    const n = a.tier >= 6 ? 14 : a.tier >= 5 ? 9 : a.tier >= 4 ? 7 : a.tier >= 3 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const ang = t * (1.6 + a.tier * .3) + (i / n) * Math.PI * 2, px = cx + Math.cos(ang) * rr * .7, py = cy + Math.sin(ang) * rr * 1.25, s = Math.max(1.2, f * (a.tier >= 4 ? 1.3 : 1));
      g.fillStyle = a.tier >= 5 ? `hsl(${(t * 120 + i * 40) % 360},100%,65%)` : (i % 2 ? '#ffffff' : a.cor);
      g.globalAlpha = .55 + .45 * Math.sin(t * 4 + i); g.fillRect(px - s / 2, py - s / 2, s, s);
    }
    if (a.tier >= 4) { for (let i = 0; i < 4; i++) { const k = (t * .8 + i / 4) % 1; g.globalAlpha = 1 - k; g.fillStyle = a.cor; g.fillRect(cx + Math.sin(i * 2.3 + t) * rr * .5, cy + rr * 1.2 - k * rr * 2.6, f * 1.2, f * 1.2); } }
    g.restore();
  }
  function heroiCanvas(tam, quadro, troca) {
    const c = document.createElement('canvas'); c.width = tam; c.height = tam;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const sp = heroiSprite(quadro || 0, troca), f = tam / Math.max(sp.width, sp.height), w = sp.width * f, h = sp.height * f;
    g.drawImage(sp, (tam - w) / 2, tam - h, w, h);
    auraArma(g, sp, (tam - w) / 2, tam - h, w, h, performance.now() / 1000);
    return c;
  }
  const heroiPos = () => { const hp = INV().heroi_pos; return hp && Number.isInteger(hp.c) ? hp : { c: 0, l: 3 }; };
  function heroiFicha() {
    const nv = (S.perfil && S.perfil.nivel) || 1, hd = heroiDados() || { raca: 'humano', classe: 'guerreiro' }, e = INV().equip;
    const base = { guerreiro: { hp: 640, dhp: 75, atk: 44, datk: 6, as: .8, rng: 1, hab: 'golpe' }, mago: { hp: 520, dhp: 60, atk: 48, datk: 7, as: .75, rng: 3, hab: 'orbe' },
      arqueiro: { hp: 500, dhp: 60, atk: 46, datk: 7, as: .9, rng: 4, hab: 'flecha' }, ladino: { hp: 540, dhp: 65, atk: 50, datk: 7, as: 1, rng: 1, hab: 'salto' } }[hd.classe];
    const mm = 1 + .02 * (maestria() - 1);
    let hv = 0; ['elmo', 'peitoral', 'ombreiras', 'capa', 'botas'].forEach((sl) => { const it = ITENS[e[sl]]; if (it && it.tipo === sl) hv += it.hv || 0; });
    const rc = { humano: { hp: .08 }, elfo: { as: .10 }, anao: { hp: .15 }, orc: { atk: .12 } }[hd.raca] || {};
    const hab = hd.classe === 'mago' && e.arma === 'cetro_lotus' ? 'cura' : base.hab;
    return { nome: nomeHeroi(), hp: Math.round((base.hp + base.dhp * nv) * (1 + hv + (rc.hp || 0)) * mm), atk: Math.round((base.atk + base.datk * nv) * (1 + (rc.atk || 0)) * mm), as: base.as * (1 + (rc.as || 0)), rng: base.rng, hab, classe: hd.classe, raca: hd.raca };
  }
  const auraCores = () => { const a = INV().equip.aura; return a && ITENS[a] ? [ITENS[a].a, ITENS[a].a2, ITENS[a].est || 'anel'] : null; };
  const tituloHeroi = () => { const t = INV().equip.titulo; return t && ITENS[t] ? ITENS[t].nome : ''; };
  function desenharAura(x, y, r, t) {
    const c = auraCores(); if (!c) return;
    const [a, a2, est] = c;
    ctx.save(); ctx.translate(x, y);
    const anel = (raio, vel, cores, larg) => { ctx.save(); ctx.scale(1, .34); for (let i = 0; i < cores.length; i++) { ctx.strokeStyle = cores[i]; ctx.lineWidth = larg; ctx.shadowColor = cores[i]; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(0, 0, raio, t * vel + i * Math.PI, t * vel + i * Math.PI + 1.7); ctx.stroke(); } ctx.restore(); };
    if (est === 'arcoiris') { const h = (t * 60) % 360; anel(r, 2.6, [`hsl(${h},100%,65%)`, `hsl(${(h + 180) % 360},100%,65%)`], 3); for (let i = 0; i < 6; i++) { const ang = t * 1.5 + i; ctx.fillStyle = `hsl(${(h + i * 60) % 360},100%,75%)`; ctx.globalAlpha = .5 + .5 * Math.sin(t * 4 + i); ctx.fillRect(Math.cos(ang) * r * 1.1, Math.sin(ang) * r * .4 - r * .6, 2, 2); } }
    else anel(r, 2.4, [a, a2], 3);
    if (est === 'duplo' || est === 'coroa') anel(r * .72, -3.2, [a2, a], 2);
    if (est === 'chamas') for (let i = 0; i < 7; i++) { const f = (t * .9 + i / 7) % 1, ang = i * .9; ctx.globalAlpha = 1 - f; ctx.fillStyle = i % 2 ? a : a2; ctx.fillRect(Math.cos(ang) * r * .8, Math.sin(ang) * r * .25 - f * r * 1.8, 2.5, 2.5); }
    if (est === 'petalas') for (let i = 0; i < 6; i++) { const f = (t * .35 + i / 6) % 1; ctx.globalAlpha = Math.sin(f * Math.PI); ctx.fillStyle = a; ctx.save(); ctx.translate(Math.sin(t + i * 2) * r, -r * 1.8 + f * r * 2); ctx.rotate(t * 2 + i); ctx.fillRect(-2, -1, 4, 2); ctx.restore(); }
    if (est === 'coroa') { ctx.globalAlpha = 1; ctx.fillStyle = '#FFC93C'; ctx.shadowColor = '#FFC93C'; ctx.shadowBlur = 8; const cy = -r * 2.3 + Math.sin(t * 2) * 2, w = r * .55; ctx.beginPath(); ctx.moveTo(-w, cy); ctx.lineTo(-w, cy - w * .6); ctx.lineTo(-w * .5, cy - w * .25); ctx.lineTo(0, cy - w * .8); ctx.lineTo(w * .5, cy - w * .25); ctx.lineTo(w, cy - w * .6); ctx.lineTo(w, cy); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  const nomeHeroi = () => INV().heroi_nome || ((document.querySelector('.user-name') || {}).textContent || '').trim().split(' ')[0] || 'Herói';

  // ---------- cenários por fase ----------
  const TEMAS = [
    { n: 'Floresta da Névoa', c1: '#1d2a24', c2: '#0c1210', sil: '#0f1a15', fx: 'nevoa', p: 'rgba(210,230,220,.18)', deco: 'bambu' },
    { n: 'Noite da Lua Rubra', c1: '#2a0d14', c2: '#0c0507', sil: '#1a070b', fx: 'brasa', p: '#ff6a6a', deco: 'lua', lua: '#ff4a4a' },
    { n: 'Vale dos Orcs', c1: '#3a2614', c2: '#120c08', sil: '#1c140b', fx: 'folha', p: '#d98a3a', deco: 'montes' },
    { n: 'Fortaleza de Ferro', c1: '#22252c', c2: '#0b0c10', sil: '#14161b', fx: 'chuva', p: 'rgba(170,190,220,.45)', deco: 'muralha' },
    { n: 'Telhados da Cidade', c1: '#101a33', c2: '#05070f', sil: '#0a1022', fx: 'vagalume', p: '#ffd36a', deco: 'telhados' },
    { n: 'Pico das Harpias', c1: '#2a3446', c2: '#0e1219', sil: '#1a2130', fx: 'neve', p: '#ffffff', deco: 'picos' },
    { n: 'Pântano dos Mortos', c1: '#24143a', c2: '#0b0612', sil: '#160c24', fx: 'esporo', p: '#c08aff', deco: 'lotus' },
    { n: 'Abismo dos Dragões', c1: '#2e0c06', c2: '#0a0302', sil: '#1a0603', fx: 'brasa', p: '#ff8a2a', deco: 'vulcao' },
  ];
  const temaDaFase = (f) => TEMAS[(Math.max(1, Number(f) || 1) - 1) % TEMAS.length];
  const FUNDO = {};
  function fundo(tema, W, H) {
    const k = tema.n + W + 'x' + H; if (FUNDO[k]) return FUNDO[k];
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, tema.c1); gr.addColorStop(1, tema.c2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = rnd(tema.n.length * 131);
    g.fillStyle = tema.sil;
    const topo = cs * 1.6;
    if (tema.deco === 'lua') { g.fillStyle = tema.lua; g.globalAlpha = .85; g.beginPath(); g.arc(W * .78, cs * .8, cs * .45, 0, 7); g.fill(); g.globalAlpha = .18; g.beginPath(); g.arc(W * .78, cs * .8, cs * .9, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = tema.sil; }
    if (tema.deco === 'bambu') for (let i = 0; i < 14; i++) { const x = r() * W; g.fillRect(x, 0, 3 + r() * 3, topo + r() * cs); }
    if (tema.deco === 'montes' || tema.deco === 'picos' || tema.deco === 'vulcao') {
      g.beginPath(); g.moveTo(0, topo); for (let x = 0; x <= W; x += W / 8) g.lineTo(x, topo - (tema.deco === 'picos' ? cs * (0.6 + r() * 0.9) : cs * (0.3 + r() * 0.7))); g.lineTo(W, topo); g.lineTo(W, 0); g.lineTo(0, 0); g.closePath();
      g.save(); g.globalCompositeOperation = 'destination-over'; g.restore();
      g.beginPath(); g.moveTo(0, topo + 4); let x = 0; while (x <= W) { g.lineTo(x, topo - cs * (0.25 + r() * (tema.deco === 'picos' ? 1.1 : 0.6))); x += W / 7; } g.lineTo(W, topo + 4); g.closePath(); g.fill();
      if (tema.deco === 'picos') { g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 7; i++) { const px2 = (i + .5) * W / 7; g.fillRect(px2 - 4, topo - cs * .9, 8, 3); } }
      if (tema.deco === 'vulcao') { g.fillStyle = 'rgba(255,100,30,.35)'; g.fillRect(W * .45, topo - cs * 1.1, W * .1, 4); }
    }
    if (tema.deco === 'muralha') { g.fillRect(0, topo - cs * .7, W, cs * .7); for (let x = 0; x < W; x += cs * .6) g.fillRect(x, topo - cs * .95, cs * .35, cs * .3); }
    if (tema.deco === 'telhados') for (let i = 0; i < 6; i++) { const x = i * W / 6 + r() * 10, w = W / 6 + 6, y = topo - cs * (0.4 + r() * 0.6); g.beginPath(); g.moveTo(x - 6, y + 10); g.quadraticCurveTo(x + w / 2, y - 14, x + w + 6, y + 10); g.lineTo(x + w, topo); g.lineTo(x, topo); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,190,90,.6)'; g.fillRect(x + w * .4, y + 16, 4, 6); g.fillStyle = tema.sil; }
    if (tema.deco === 'lotus') { for (let i = 0; i < 9; i++) { const x = r() * W, y = topo - r() * cs * .5; g.beginPath(); g.ellipse(x, y, cs * .35, cs * .1, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(190,130,255,.35)'; for (let i = 0; i < 5; i++) { const x = r() * W; g.beginPath(); g.arc(x, topo - 6, 4, 0, 7); g.fill(); } }
    // chão
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, topo, W, H - topo);
    g.fillStyle = 'rgba(255,255,255,.025)'; for (let i = 0; i < 160; i++) g.fillRect(r() * W, topo + r() * (H - topo), 2, 2);
    FUNDO[k] = c; return c;
  }
  const PART = [];
  function particulas(tema, W, H, t) {
    if (PART.length < 36) for (let i = 0; i < 36; i++) PART.push({ x: Math.random(), y: Math.random(), v: .3 + Math.random() * .7, s: Math.random() });
    ctx.save();
    for (const p of PART) {
      let x = p.x * W, y = p.y * H;
      const f = tema.fx;
      if (f === 'neve') { y = ((p.y + t * .04 * p.v) % 1) * H; x += Math.sin(t + p.s * 6) * 8; ctx.fillStyle = tema.p; ctx.globalAlpha = .7; ctx.fillRect(x, y, 2, 2); }
      else if (f === 'chuva') { y = ((p.y + t * .5 * p.v) % 1) * H; ctx.strokeStyle = tema.p; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 9); ctx.stroke(); }
      else if (f === 'brasa') { y = H - ((p.y + t * .06 * p.v) % 1) * H; x += Math.sin(t * 2 + p.s * 9) * 5; ctx.fillStyle = tema.p; ctx.globalAlpha = .5 + .5 * Math.sin(t * 4 + p.s * 9); ctx.fillRect(x, y, 2, 2); }
      else if (f === 'folha') { y = ((p.y + t * .03 * p.v) % 1) * H; x = ((p.x + t * .02 * p.v) % 1) * W; ctx.fillStyle = tema.p; ctx.globalAlpha = .55; ctx.fillRect(x, y, 3, 2); }
      else if (f === 'vagalume') { x += Math.sin(t * .7 + p.s * 9) * 18; y += Math.cos(t * .6 + p.s * 7) * 12; ctx.fillStyle = tema.p; ctx.globalAlpha = .35 + .65 * Math.max(0, Math.sin(t * 2 + p.s * 20)); ctx.shadowColor = tema.p; ctx.shadowBlur = 6; ctx.fillRect(x, y, 2, 2); ctx.shadowBlur = 0; }
      else if (f === 'esporo') { y = H - ((p.y + t * .02 * p.v) % 1) * H; x += Math.sin(t + p.s * 9) * 10; ctx.fillStyle = tema.p; ctx.globalAlpha = .4; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
      else if (f === 'nevoa') { x = ((p.x + t * .01 * p.v) % 1) * W; ctx.fillStyle = tema.p; ctx.globalAlpha = .25 * p.s; ctx.beginPath(); ctx.ellipse(x, y, 40, 8, 0, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  // Herói comandante na coluna esquerda do tabuleiro
  function desenharHeroi(t) {
    const x = ox / 2, y = cs * 6.6, tam = cs * .95;
    const cores = auraCores();
    if (cores) {
      ctx.save(); ctx.translate(x, y + cs * .38); ctx.scale(1, .34);
      for (let i = 0; i < 2; i++) { ctx.strokeStyle = cores[i]; ctx.lineWidth = 3; ctx.shadowColor = cores[0]; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(0, 0, cs * .42, t * 2.4 + i * Math.PI, t * 2.4 + i * Math.PI + 1.6); ctx.stroke(); }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + cs * .38, cs * .28, cs * .08, 0, 0, 7); ctx.fill();
    const e = INV().equip, q = Math.floor(t * 2.4) % 2;
    { const sp = heroiSprite(q), f = tam / Math.max(sp.width, sp.height); ctx.drawImage(sp, x - sp.width * f / 2, y + tam / 2 - sp.height * f, sp.width * f, sp.height * f); }
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = `700 ${Math.max(9, Math.round(cs * .16))}px Inter Tight, sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('HERÓI', x, y + cs * .62);
  }

  // ---------- janela de confirmação ----------
  function confirmar(html, sim = 'Sim', nao = 'Não') {
    return new Promise((res) => {
      let m = $('.jg-modal'); if (m) m.remove();
      m = document.createElement('div'); m.className = 'jg-modal';
      m.innerHTML = `<div class="jg-modal-box" role="dialog" aria-modal="true"><div class="jg-modal-c"></div><div class="jg-modal-b"><button class="jg-btn sec" data-r="0">${nao}</button><button class="jg-btn" data-r="1">${sim}</button></div></div>`;
      const c = m.querySelector('.jg-modal-c'); if (typeof html === 'string') c.innerHTML = html; else c.appendChild(html);
      const fim = (v) => { m.remove(); removeEventListener('keydown', tecla); res(v); };
      const tecla = (e) => { if (e.key === 'Escape') fim(false); if (e.key === 'Enter' && !(e.target && e.target.tagName === 'INPUT')) fim(true); };
      m.addEventListener('click', (e) => { if (e.target === m) fim(false); const b = e.target.closest('[data-r]'); if (b) fim(b.dataset.r === '1'); });
      addEventListener('keydown', tecla);
      (document.querySelector('.jg') || document.body).appendChild(m);
      m.querySelector('[data-r="1"]').focus();
    });
  }
  function fichaGuerreiro(id, e = 1) {
    const u = U[id], m = mult(e), cla = CLAS[u.cla], cl = CLASSES[u.cl];
    const box = document.createElement('div'); box.className = 'jg-ficha';
    const fig = document.createElement('div'); fig.className = 'jg-ficha-fig'; fig.style.setProperty('--k', cla.cor); fig.appendChild(miniatura(id, 96));
    box.appendChild(fig);
    box.insertAdjacentHTML('beforeend', `<div class="jg-ficha-t"><h3>${u.nome} <span class="est">${estrelas(e)}</span></h3>
      <p class="tags"><span style="--k:${cla.cor}">${u.cla}</span><span style="--k:${cl.cor}">${u.cl}</span><span>${u.rng > 1 ? 'À distância' : 'Corpo a corpo'}</span></p>
      <div class="jg-attr"><div><small>Vida</small><b>${Math.round(u.hp * m)}</b></div><div><small>Ataque</small><b>${Math.round(u.atk * m)}</b></div><div><small>Vel. ataque</small><b>${u.as.toFixed(2).replace('.', ',')}/s</b></div><div><small>Alcance</small><b>${u.rng} ${u.rng > 1 ? 'casas' : 'casa'}</b></div></div>
      <p class="hab">✦ ${HAB[u.hab]}</p>
      <p class="sin"><b style="color:#FFB23C">Evolução:</b> depois de recrutar, pague ouro para evoluir de +1 a +5. Cada nível dá +12% de vida e ataque e muda a aura (verde, azul, roxa, dourada com chamas e arco-íris).</p>
      <p class="sin"><b style="color:${cla.cor}">${u.cla}:</b> ${cla.ef[0]} com 2 · ${cla.ef[1]} com 4<br><b style="color:${cl.cor}">${u.cl}:</b> ${cl.ef[0]} com 2 · ${cl.ef[1]} com 4</p></div>`);
    return box;
  }
  function fichaItem(id) {
    const it = ITENS[id], r = RAR[it.rar], box = document.createElement('div'); box.className = 'jg-ficha';
    const fig = document.createElement('div'); fig.className = 'jg-ficha-fig'; fig.style.setProperty('--k', r.c);
    fig.appendChild(previaItem(id, 96)); box.appendChild(fig);
    const nv = (INV().itens[id] || {}).nv || 1;
    const efeito = it.tipo === 'arma' ? (it.rel ? nvTexto(id, nv) + ' · ' : '') + textoBonus(id, nv) + ` · arma de ${HCLASSES[it.cl].n}` : SLOTS_ARM.includes(it.tipo) ? `+${Math.round(it.hv * 100)}% de vida do Herói · aparece no visual` : it.tipo === 'skin' ? 'Novo visual para o seu Herói (só aparência)' : it.tipo === 'titulo' ? 'Título exibido embaixo do nome do Herói e no painel (só aparência)' : 'Aura em volta do seu Herói' + (it.premium ? ', com efeito especial' : '') + ' (só aparência)';
    box.insertAdjacentHTML('beforeend', `<div class="jg-ficha-t"><h3>${esc(it.tipo === 'arma' ? nomeArma(id) : it.nome)}</h3><p class="tags"><span style="--k:${r.c}">${r.n}</span><span>${({ arma: 'Arma', skin: 'Visual', aura: 'Aura', titulo: 'Título', elmo: 'Elmo', peitoral: 'Peitoral', ombreiras: 'Ombreiras', capa: 'Capa', botas: 'Botas' })[it.tipo]}</span><span>Nível ${it.req}+</span></p><p class="hab">${efeito}</p>${it.rel ? '<p class="sin">Relíquias evoluem em 5 formas. Cada forma muda a cor, o brilho e a força da arma, e o efeito vale para o time todo.</p>' : it.tipo === 'arma' ? `<p class="sin">Armas sobem até o nível ${ARMA_NV_MAX}: cada nível deixa o efeito 3% mais forte. Armas raras ou melhores ganham nome próprio no nível 50.</p>` : ''}</div>`);
    return box;
  }
  function previaItem(id, tam, forma) {
    const it = ITENS[id], w = document.createElement('div'); w.className = 'jg-prev'; w.style.width = w.style.height = tam + 'px';
    if (it.tipo === 'aura') { w.classList.add('com-aura', 'est-' + (it.est || 'anel')); w.style.setProperty('--a', it.a); w.style.setProperty('--a2', it.a2); }
    const limpo = { elmo: undefined, peitoral: undefined, ombreiras: undefined, capa: undefined, botas: undefined };
    const troca = it.tipo === 'arma' ? { classe: it.cl, equip: { arma: id }, forma } : SLOTS_ARM.includes(it.tipo) ? { equip: Object.assign(limpo, { [it.tipo]: id }) } : null;
    w.appendChild(heroiCanvas(tam, 0, troca)); return w;
  }


  // ---------- objetivo e missões do dia ----------
  const DIARIAS = [
    { id: 'lutar3', campo: 'lutas', meta: 3, ouro: 3, t: 'Lute 3 vezes', ic: '⚔️' },
    { id: 'vencer2', campo: 'vit', meta: 2, ouro: 5, t: 'Vença 2 batalhas', ic: '🏆' },
    { id: 'comprar3', campo: 'compras', meta: 3, ouro: 3, t: 'Recrute 3 guerreiros', ic: '🛒' },
    { id: 'fundir1', campo: 'fusoes', meta: 1, ouro: 4, t: 'Una 3 iguais (sobe estrela)', ic: '⭐' },
    { id: 'melhorar1', campo: 'melhorias', meta: 1, ouro: 3, t: 'Melhore uma arma', ic: '🔨' },
  ];
  function objetivo() {
    const el = $('#jg-obj'); if (!el || !S.perfil) return;
    const p = S.perfil, tema = temaDaFase(p.fase), ini = inimigosDaFase(p.fase), premio = 4 + Math.floor(p.fase / 2);
    const forca = (l) => l.reduce((t, u) => t + Math.sqrt(u.max * u.atk * u.as * u.dano), 0);
    const meu = forca([heroiNaLuta(), ...criarLado(S.time.filter((u) => u.p), 'a', 1)]);
    const hpMul = (1 + Math.max(0, p.fase - 8) * 0.05) * fraqueza(p.fase), deles = forca(criarLado(ini, 'b', hpMul));
    const raz = meu / Math.max(1, deles), dif = raz >= 1.25 ? ['Fácil', '#3DDC97'] : raz >= .95 ? ['Equilibrada', '#FFC93C'] : raz >= .75 ? ['Difícil', '#FF8A3A'] : ['Muito difícil', '#FF4F5A'];
    const prox = Object.entries(ITENS).filter(([, i]) => i.req === p.nivel + 1).map(([, i]) => i.nome);
    const d = p.diario || {}, ok = d.ok || [];
    const pend = DIARIAS.filter((m) => !ok.includes(m.id));
    const pronta = pend.find((m) => (d[m.campo] || 0) >= m.meta);
    el.innerHTML = `<div class="obj-a"><span class="obj-k">🎯 Objetivo</span><b>Vença a Fase ${p.fase}: ${nomeFase(p.fase)}</b><small>${tema.n} · ${ini.length} inimigo${ini.length > 1 ? 's' : ''} · prêmio +${premio} 🪙${ehChefe(p.fase) ? ' e um baú' : ` · chefão na fase ${Math.ceil(p.fase / 5) * 5}`}</small><small title="A cada 10 de ouro guardado você ganha +1 por luta, até +3">💰 Ouro guardado rende +${JUROS(S.ouro)} por luta (máximo +3 com 30)</small><div class="obj-forca"><span>Seu poder <b>${Math.round(meu)}</b></span><span>Inimigos <b>${Math.round(deles)}</b></span><span class="dif" style="--k:${dif[1]}">${dif[0]}</span></div>${perdas(p.fase) ? `<small style="color:#9fe8c4">Inimigos ${perdas(p.fase) * 10}% mais fracos por causa das derrotas nesta fase.</small>` : ''}</div>
      <div class="obj-b">${pronta ? `<button class="jg-btn obj-pegar" data-d="${pronta.id}">🎁 Pegar +${pronta.ouro} 🪙 · ${pronta.t}</button>` : pend.length ? `<span class="obj-k">📅 Missão do dia</span><b>${pend[0].ic} ${pend[0].t}</b><small>${Math.min(d[pend[0].campo] || 0, pend[0].meta)}/${pend[0].meta} · +${pend[0].ouro} 🪙</small>` : '<span class="obj-k">📅 Missões do dia</span><b>Todas feitas hoje ✓</b><small>Novas amanhã</small>'}</div>
      <div class="obj-c">${prox.length ? `<span class="obj-k">🔓 Nível ${p.nivel + 1} libera</span><b>${prox.slice(0, 2).join(' · ')}</b><small>Venda para subir de nível</small>` : '<span class="obj-k">🔓 Desbloqueios</span><b>Tudo liberado no seu nível</b><small>Confira a loja de itens</small>'}</div>`;
    const b = el.querySelector('.obj-pegar'); if (b) b.onclick = () => pegarDiaria(b.dataset.d);
  }
  async function pegarDiaria(id) {
    try { const j = await api('resgatar_diaria', { id }); S.ouro = j.ouro; S.perfil.ouro = j.ouro; S.perfil.diario = j.diario; toast(`+${j.ganho} ouro! Missão do dia concluída.`); topo(); objetivo(); diarias(); }
    catch (e) { toast(e.message); }
  }
  function diarias() {
    const box = $('#jg-diarias'); if (!box || !S.perfil) return;
    const d = S.perfil.diario || {}, ok = d.ok || [];
    box.innerHTML = `<h4>📅 Missões do dia <small>renovam à meia-noite</small></h4><div class="jg-dlist">${DIARIAS.map((m) => {
      const v = Math.min(d[m.campo] || 0, m.meta), feito = ok.includes(m.id), pronto = v >= m.meta && !feito;
      return `<div class="jg-d${feito ? ' feita' : pronto ? ' pronta' : ''}"><span class="ic">${feito ? '✓' : m.ic}</span><div><b>${m.t}</b><div class="bar"><i style="width:${(v / m.meta) * 100}%"></i></div><small>${v}/${m.meta} · +${m.ouro} 🪙</small></div>${pronto ? `<button class="jg-btn" data-d="${m.id}">Pegar</button>` : ''}</div>`;
    }).join('')}</div>`;
    box.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => pegarDiaria(b.dataset.d));
  }

  // ---------- painel do Herói (vestiário) ----------
  const avisarPainel = () => { try { dispatchEvent(new CustomEvent('infynix-heroi')); } catch (e) { /* ok */ } };
  function aplicarInv(j) { setTimeout(avisarPainel, 0); if (j.inventario) S.perfil.inventario = j.inventario; if (j.ouro != null) { S.ouro = j.ouro; S.perfil.ouro = j.ouro; } if (j.diario) S.perfil.diario = j.diario; Object.keys(HCACHE).forEach((k) => delete HCACHE[k]); topo(); cartas(); sinergias(); heroiPainel(); lojaItens(); objetivo(); diarias(); if (!S.luta) { info(); desenhar(); } }
  function heroiPainel() {
    const box = $('#jg-heroi-p'); if (!box || !S.perfil) return;
    const I = INV(), e = I.equip, hd = heroiDados(), h = heroiFicha(), cores = auraCores();
    if (!hd) { box.innerHTML = '<div class="jg-hcria-cta"><p>Você ainda não escolheu o seu herói.</p><button class="jg-btn" id="jg-hcriar">Criar meu herói</button></div>'; $('#jg-hcriar').onclick = criarHeroi; return; }
    const meus = (tipo) => Object.keys(I.itens || {}).filter((id) => ITENS[id] && ITENS[id].tipo === tipo && (tipo !== 'arma' || ITENS[id].cl === hd.classe));
    const slot = (sl) => { const id = e[sl], it = id && ITENS[id] && ITENS[id].tipo === sl ? ITENS[id] : null; return `<button type="button" class="jg-slot${it ? ' tem' : ''}" data-slot="${sl}" style="--k:${it ? RAR[it.rar].c : 'rgba(255,255,255,.12)'}"><small>${SLOT_N[sl]}</small><b>${it ? esc(sl === 'arma' ? nomeArma(id) : it.nome) : 'Vazio'}</b></button>`; };
    box.innerHTML = `<div class="jg-hp">
      <div class="jg-hp-fig"><div class="jg-prev grande${cores ? ' com-aura est-' + cores[2] : ''}" id="jg-heroi-fig" ${cores ? `style="--a:${cores[0]};--a2:${cores[1]}"` : ''}></div>
        <h3 id="jg-hnome">${esc(nomeHeroi())}</h3>${tituloHeroi() ? `<p class="jg-titulo">« ${esc(tituloHeroi())} »</p>` : ''}
        <p class="jg-hp-rc">${HRACAS[hd.raca].n} · ${HCLASSES[hd.classe].ic} ${HCLASSES[hd.classe].n}</p>
        <div class="jg-hp-st"><span>❤ ${h.hp}</span><span>⚔ ${h.atk}</span><span>🎯 ${h.rng}</span></div>
        ${xpHtml()}
        <div class="jg-hp-bt"><button class="jg-btn sec mini" id="jg-htrocar">🔁 Raça e classe</button><button class="jg-btn sec mini" id="jg-hrenomear">✏️ Nome</button></div></div>
      <h4 class="jg-tp-sub">Poderes de ${HRACAS[hd.raca].n}</h4><p class="jg-pd-n">O poder em uso dispara sozinho na luta, depois de 4 segundos e a cada 9.</p>${poderesHtml()}
      <h4 class="jg-tp-sub">Equipamento</h4><div class="jg-slots">${['arma', 'elmo', 'peitoral', 'ombreiras', 'capa', 'botas', 'aura', 'titulo'].map(slot).join('')}</div>
      <div id="jg-slot-lista"></div></div>`;
    $('#jg-heroi-fig').appendChild(heroiCanvas(150));
    ligaPoderes(box); $('#jg-hrenomear').onclick = renomearHeroi; $('#jg-htrocar').onclick = criarHeroi;
    box.querySelectorAll('[data-slot]').forEach((b) => b.onclick = () => {
      if (!S.semBalao && e[b.dataset.slot] && ITENS[e[b.dataset.slot]]) balao(e[b.dataset.slot], b);
      const sl = b.dataset.slot, lista = $('#jg-slot-lista'), ids = meus(sl);
      box.querySelectorAll('[data-slot]').forEach((x) => x.classList.toggle('on', x === b));
      lista.innerHTML = `<h4 class="jg-tp-sub">${SLOT_N[sl]} · seus itens</h4><div class="jg-inv">${ids.map((id) => cartaoInv(id, e[sl] === id)).join('') || '<p class="vazio">Nenhum item aqui ainda. Compre na aba Itens.</p>'}</div>${e[sl] && sl !== 'arma' ? `<button class="jg-btn sec mini" data-tirar="${sl}" style="margin-top:8px">Tirar</button>` : ''}`;
      lista.querySelectorAll('.jg-inv-c').forEach((c) => { if (ITENS[c.dataset.id].tipo !== 'titulo') c.insertBefore(previaItem(c.dataset.id, 56), c.firstChild); else c.insertAdjacentHTML('afterbegin', '<span class="jg-tit-ic">🏷️</span>'); });
      lista.querySelectorAll('.jg-inv-c').forEach((c) => c.addEventListener('click', (ev) => { if (!ev.target.closest('button')) balao(c.dataset.id, c); }));
      lista.querySelectorAll('[data-eq]').forEach((x) => x.onclick = async () => { try { aplicarInv(await apiItem('equipar', x.dataset.eq)); toast('Equipado!'); } catch (z) { toast(z.message); } });
      lista.querySelectorAll('[data-tirar]').forEach((x) => x.onclick = async () => { try { aplicarInv(await api('equipar', { slot: x.dataset.tirar, id: null })); } catch (z) { toast(z.message); } });
      lista.querySelectorAll('[data-up]').forEach((x) => x.onclick = () => melhorar(x.dataset.up));
      lista.querySelectorAll('[data-nome]').forEach((x) => x.onclick = () => renomearArma(x.dataset.nome));
    });
    const prim = box.querySelector('[data-slot="arma"]'); if (prim) { S.semBalao = true; prim.click(); S.semBalao = false; }
  }
  // escolher raça e classe (primeira vez ou troca, de graça)
  async function criarHeroi() {
    const hd = heroiDados() || { raca: 'humano', classe: 'guerreiro' }; let raca = hd.raca, classe = hd.classe;
    const w = document.createElement('div'); w.className = 'jg-hcria';
    const pinta = () => {
      w.innerHTML = `<h3>Crie o seu herói</h3><p class="jg-hcria-s">Ele começa simples e fica forte com as armaduras e armas que você equipar. Dá para trocar depois, de graça.</p>
        <div class="jg-hcria-g"><div class="jg-hcria-fig" id="jg-hc-fig"></div><div>
        <h4>Raça</h4><div class="jg-hcria-o">${Object.keys(HRACAS).map((r) => `<button type="button" data-r="${r}" class="${r === raca ? 'on' : ''}"><b>${HRACAS[r].n}</b><small>${HRACAS[r].d}</small></button>`).join('')}</div>
        <h4>Classe</h4><div class="jg-hcria-o">${Object.keys(HCLASSES).map((c) => `<button type="button" data-c="${c}" class="${c === classe ? 'on' : ''}"><b>${HCLASSES[c].ic} ${HCLASSES[c].n}</b><small>${HCLASSES[c].d}</small></button>`).join('')}</div></div></div>`;
      const fig = w.querySelector('#jg-hc-fig'); fig.appendChild(heroiCanvas(180, 0, { raca, classe, equip: { arma: ARMA_PADRAO[classe] } }));
      w.querySelectorAll('[data-r]').forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); raca = b.dataset.r; pinta(); });
      w.querySelectorAll('[data-c]').forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); classe = b.dataset.c; pinta(); });
    };
    pinta();
    if (!(await confirmar(w, 'Pronto, é esse!', 'Depois'))) return;
    try { const at = ITENS[INV().equip.arma]; if (at && at.rel && at.cl !== classe) await api('equipar', { slot: 'arma', id: null }); aplicarInv(await api('heroi_criar', { raca, classe })); S.sel = null; info(); desenhar(); toast(`${HRACAS[raca].n} ${HCLASSES[classe].n} pronto para lutar!`); } catch (e) { toast(e.message); }
  }
  function cartaoInv(id, eq) {
    const it = ITENS[id], r = RAR[it.rar], nv = nvArma(id);
    const extra = it.tipo === 'arma' ? `<small>${nvTexto(id, nv)} · ${textoBonus(id, nv)}</small>
      ${nv < nvMax(id) ? `<button class="jg-btn sec mini" data-up="${id}">${it.rel ? '✨ Evoluir' : '🔨 Melhorar'} · ${custoArma(id, nv)} 🪙</button>` : ''}
      ${nv >= 50 && it.rar !== 'comum' ? `<button class="jg-btn sec mini" data-nome="${id}">✏️ Dar nome</button>` : ''}` : '';
    return `<div class="jg-inv-c${eq ? ' eq' : ''}" data-id="${id}" style="--k:${r.c}"><b>${esc(it.tipo === 'arma' ? nomeArma(id) : it.nome)}</b><span class="rar">${r.n}</span>${extra}${eq ? '<span class="jg-tag ok">Equipado</span>' : `<button class="jg-btn mini" data-eq="${id}">Equipar</button>`}</div>`;
  }
  async function melhorar(id) {
    const nv = nvArma(id), custo = custoArma(id, nv), rel = ITENS[id].rel;
    if (S.ouro < custo) return toast('Ouro insuficiente.');
    const ok = await confirmar(`<div class="jg-q"><h3>${rel ? 'Evoluir' : 'Melhorar'} ${esc(nomeArma(id))}?</h3><p>${nvTexto(id, nv)} → <b>${nvTexto(id, nv + 1)}</b></p><p>${textoBonus(id, nv)}<br>→ <b>${textoBonus(id, nv + 1)}</b></p><p class="custo">Custa ${custo} 🪙 · você tem ${S.ouro} 🪙</p></div>`, `${rel ? 'Evoluir' : 'Melhorar'} · ${custo} 🪙`, 'Cancelar');
    if (!ok) return;
    try { aplicarInv(await apiItem('melhorar', id)); toast(rel ? `${nomeArma(id)} evoluiu para a forma ${REL_FORMAS[nv]}!` : 'Arma melhorada!'); if (rel) festa(); } catch (e) { toast(e.message); }
  }
  async function pedirTexto(titulo, atual, max) {
    const w = document.createElement('div'); w.className = 'jg-q';
    w.innerHTML = `<h3>${titulo}</h3><input class="jg-in" maxlength="${max}" value="${esc(atual)}"><p class="custo">De 2 a ${max} letras ou números.</p>`;
    const p = confirmar(w, 'Salvar', 'Cancelar'); setTimeout(() => { const i = w.querySelector('input'); i.focus(); i.select(); i.onkeydown = (e) => { if (e.key === 'Enter') w.closest('.jg-modal').querySelector('[data-r="1"]').click(); }; }, 30);
    return (await p) ? w.querySelector('input').value.trim() : null;
  }
  async function renomearHeroi() { const n = await pedirTexto('Nome do seu Herói', nomeHeroi(), 20); if (!n) return; try { aplicarInv(await api('heroi_nome', { nome: n })); toast('Nome salvo!'); } catch (e) { toast(e.message); } }
  async function renomearArma(id) { const n = await pedirTexto('Nome da sua arma lendária', nomeArma(id), 24); if (!n) return; try { aplicarInv(await api('renomear', { id, nome: n })); toast('A arma ganhou um nome!'); } catch (e) { toast(e.message); } }

  // ---------- loja de itens ----------
  function lojaItens() {
    const box = $('#jg-itens-p'); if (!box || !S.perfil) return;
    const I = INV(), nv = S.perfil.nivel, hd = heroiDados() || { classe: 'guerreiro' };
    const cat = S.catItens || 'arma';
    const filtro = { arma: (it) => it.tipo === 'arma' && !it.rel && it.cl === hd.classe, reliquia: (it) => it.rel && it.cl === hd.classe, armadura: (it) => SLOTS_ARM.includes(it.tipo), aura: (it) => it.tipo === 'aura', titulo: (it) => it.tipo === 'titulo' }[cat];
    const ids = Object.keys(ITENS).filter((id) => filtro(ITENS[id]) && ITENS[id].preco > 0).sort((a, b) => ITENS[a].req - ITENS[b].req || ITENS[a].preco - ITENS[b].preco);
    box.innerHTML = `<div class="jg-tp-h"><b>Itens</b><span>🪙 ${S.ouro} · Nv ${nv}</span></div>
      <div class="jg-cat">${[['arma', '⚔️ Armas'], ['reliquia', '💠 Relíquias'], ['armadura', '🛡️ Armaduras'], ['aura', '✨ Auras'], ['titulo', '🏷️ Títulos']].map(([k, n]) => `<button type="button" data-cat="${k}" class="${k === cat ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${cat === 'reliquia' ? `<p class="jg-li-i">As armas mais fortes do jogo. Ganhe de graça vendendo na InfynixHub ou compre com ouro. Cada meta de vendas dá direito a uma. Você tem <b>${vendasTotal()} venda${vendasTotal() === 1 ? '' : 's'}</b>.</p>` : cat === 'arma' ? `<p class="jg-li-i">Armas de <b>${HCLASSES[hd.classe].n}</b>. Quanto mais rara, mais forte a aura em volta dela.</p>` : cat === 'armadura' ? '<p class="jg-li-i">Cada peça aparece no seu herói e dá vida extra a ele.</p>' : ''}
      <div class="jg-li">${ids.map((id) => {
        const it = ITENS[id], r = RAR[it.rar], tem = !!I.itens[id], trava = nv < it.req;
        const vt = vendasTotal(), usou = it.rel && (I.rel_vendas || []).includes(it.vendas), livre = relLivre(id);
        const sub = it.rel ? `${textoBonus(id, nvArma(id))}${tem || usou ? '' : `<span class="jg-rel-p"><i style="width:${Math.min(100, vt / it.vendas * 100)}%"></i></span>${Math.min(vt, it.vendas)} de ${it.vendas} vendas para ganhar`}` : it.tipo === 'arma' ? it.d : SLOTS_ARM.includes(it.tipo) ? `${SLOT_N[it.tipo]} · +${Math.round(it.hv * 100)}% vida` : it.tipo === 'titulo' ? '« ' + it.nome + ' »' : 'Aura em volta do herói';
        return `<div class="jg-li-c${tem ? ' tem' : ''}${trava ? ' trava' : ''}" data-id="${id}" style="--k:${r.c}"><b>${it.nome}</b><span class="rar">${r.n}</span><small>${sub}</small>${tem ? '<span class="jg-tag ok">Você tem</span>' : trava ? `<span class="jg-tag">🔒 Nível ${it.req}</span>`  : livre ? `<button class="jg-btn mini" data-ganhar="${id}">🎁 Resgatar grátis</button>` : `<button class="jg-btn mini" data-buy="${id}">Comprar · ${it.preco} 🪙</button>`}</div>`;
      }).join('')}</div>`;
    box.querySelectorAll('[data-cat]').forEach((b) => b.onclick = () => { S.catItens = b.dataset.cat; lojaItens(); });
    box.querySelectorAll('.jg-li-c').forEach((c) => { const it0 = ITENS[c.dataset.id]; if (it0.premium) c.classList.add('premium'); if (it0.tipo === 'titulo') c.insertAdjacentHTML('afterbegin', '<span class="jg-tit-ic">🏷️</span>'); else c.insertBefore(previaItem(c.dataset.id, 56), c.firstChild); c.addEventListener('click', (ev) => { if (!ev.target.closest('button')) balao(c.dataset.id, c); }); });
    box.querySelectorAll('[data-ganhar]').forEach((b) => b.onclick = () => ganharRel(b.dataset.ganhar));
    box.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => comprarItem(b.dataset.buy));
  }
  const relLivre = (id) => { const it = ITENS[id], I = INV(); return !!it.rel && !I.itens[id] && !(I.rel_vendas || []).includes(it.vendas) && vendasTotal() >= it.vendas; };
  async function ganharRel(id) { try { aplicarInv(await apiPvp('reliquia_ganhar', { id })); toast(`Você ganhou: ${ITENS[id].nome}!`); festa(); } catch (e) { toast(e.message); } }
  // ---------- balão com os atributos do item ----------
  const ATR = { dano: ['Dano', '#FF6A5A', 1], as: ['Velocidade de ataque', '#FFC93C', 1], amp: ['Força das habilidades', '#B57BFF', 1], hp: ['Vida', '#3DDC97', 1], crit: ['Chance de crítico', '#FF8A3A', 1], mana: ['Mana inicial', '#4FA8FF', 60], cura: ['Cura por segundo', '#7CF5B5', .06] };
  let BAL = null;
  function fecharBalao() { if (BAL) { BAL.el.remove(); BAL = null; document.body.classList.remove('jg-com-balao'); } }
  function balao(id, alvo) {
    const r0 = alvo.getBoundingClientRect ? alvo.getBoundingClientRect() : alvo; fecharBalao();
    const it = ITENS[id], r = RAR[it.rar], I = INV(), tem = !!I.itens[id], arma = it.tipo === 'arma', nv = arma ? nvArma(id) : 1, eq = I.equip[it.tipo] === id, el = document.createElement('div');
    const at = arma && I.equip.arma && I.equip.arma !== id && ITENS[I.equip.arma] ? I.equip.arma : null, prox = arma && tem && nv < nvMax(id);
    const val = (k, x, n) => (ITENS[x].b[k] || 0) * forcaArma(x, n), num = (k, v) => (k === 'mana' ? '+' + Math.round(v) : (k === 'cura' ? '' : '+') + (Math.round(v * (k === 'cura' ? 1e4 : 1e3)) / (k === 'cura' ? 100 : 10)).toString().replace('.', ',') + '%');
    const linhas = arma ? Object.keys(ATR).filter((k) => it.b[k] || (at && ITENS[at].b[k])).map((k) => { const v = val(k, id, nv), o = at ? val(k, at, nvArma(at)) : v, dif = at ? num(k, Math.abs(v - o)).replace('+', '') : '', m = ATR[k][2];
      return `<li style="--k:${ATR[k][1]}"><span>${ATR[k][0]}</span><b>${it.b[k] ? num(k, v) : '0'}${prox && it.b[k] ? ` <em>→ ${num(k, val(k, id, nv + 1))}</em>` : ''}${at && Math.abs(v - o) > .001 ? ` <u class="${v > o ? 'mais' : 'menos'}">${v > o ? '▲' : '▼'} ${dif}</u>` : ''}</b><i><s style="width:${Math.min(100, v / m * 100)}%"></s></i></li>`; }).join('')
      : it.hv ? `<li style="--k:#3DDC97"><span>Vida do Herói</span><b>+${Math.round(it.hv * 100)}%</b><i><s style="width:${Math.min(100, it.hv * 400)}%"></s></i></li>` : '';
    el.className = 'jg-balao'; el.style.setProperty('--k', r.c); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', it.nome);
    el.innerHTML = `<button type="button" class="x" aria-label="Fechar">×</button><div class="topo"><div><h3>${esc(arma ? nomeArma(id) : it.nome)}</h3><p><b>${r.n}</b>${arma ? ` · ${HCLASSES[it.cl].n}` : ''}${eq ? ' · Equipada'.replace('Equipada', arma ? 'Equipada' : 'Equipado') : ''}</p>${arma ? `<small>${nvTexto(id, nv)}</small>` : ''}</div></div>
      ${linhas ? `<ul>${linhas}</ul>` : `<p class="nota">${it.tipo === 'aura' ? 'Efeito visual em volta do seu Herói. Não muda a força.' : 'Só aparência. Não muda a força.'}</p>`}
      ${it.rel ? `<div class="formas">${REL_FORMAS.map((n, i) => `<span class="${i + 1 === nv && tem ? 'on' : ''}" title="${n}"><small>${n}</small></span>`).join('')}</div>` : ''}
      ${arma ? `<p class="nota">Vale para o time todo.${at ? ` Setas comparam com ${esc(nomeArma(at))}.` : ''}${prox ? ` O valor depois da seta → é ${it.rel ? 'na próxima forma' : 'no próximo nível'}.` : ''}</p>` : ''}<div class="bts"></div>`;
    el.querySelector('.topo').prepend(it.tipo === 'titulo' ? Object.assign(document.createElement('span'), { className: 'jg-tit-ic', textContent: '🏷️' }) : previaItem(id, 64));
    if (it.rel) el.querySelectorAll('.formas span').forEach((s, i) => s.prepend(previaItem(id, 40, i + 1)));
    const bts = el.querySelector('.bts'), bt = (t, f, sec) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'jg-btn mini' + (sec ? ' sec' : ''); b.textContent = t; b.onclick = async () => { await f(); if (BAL && BAL.el === el) balao(id, BAL.r0); }; bts.append(b); };
    const serve = !arma || it.cl === (heroiDados() || {}).classe;
    if (tem && !eq && serve) bt('Equipar', async () => { try { aplicarInv(await apiItem('equipar', id)); toast('Equipado!'); } catch (e) { toast(e.message); } });
    if (prox) bt(`${it.rel ? 'Evoluir' : 'Melhorar'} · ${custoArma(id, nv)} 🪙`, () => melhorar(id), !eq);
    if (!tem && serve) { if (S.perfil.nivel < it.req) bts.innerHTML = `<span class="jg-tag">🔒 Libera no nível ${it.req}</span>`; else if (relLivre(id)) bt('🎁 Resgatar grátis', () => ganharRel(id)); else bt(`Comprar · ${it.preco} 🪙`, () => comprarItem(id)); }
    document.body.append(el); BAL = { el, r0 }; el.querySelector('.x').onclick = fecharBalao;
    // fica ao lado do item e nunca sai da tela
    const w = el.offsetWidth, h = el.offsetHeight, m = 10, W = document.documentElement.clientWidth, H = innerHeight;
    let x = r0.left - w - m; if (x < m) x = r0.right + m + w < W ? r0.right + m : (W - w) / 2;
    const fora = x + w < r0.left || x > r0.right; let y = fora ? r0.top + r0.height / 2 - h / 2 : r0.bottom + m; if (!fora && y + h > H - m) y = r0.top - h - m;
    el.style.left = Math.max(m, Math.min(W - w - m, x)) + 'px'; el.style.top = Math.max(m, Math.min(H - h - m, y)) + 'px';
  }
  // ---------- balão do personagem: atributos, itens equipados, XP e poder ----------
  function balaoPers() {
    const riv = S.riv != null ? S.riv : null, sel = S.sel; if (S.luta || (riv == null && !sel)) return fecharBalao();
    const adv = riv != null, u = adv ? rivais()[riv] : sel.onde === 'heroi' ? null : (sel.onde === 'time' ? S.time : S.banco)[sel.i];
    if (adv && !u || !adv && !u && sel.onde !== 'heroi') return fecharBalao();
    const her = adv ? u.id === 'heroi' : sel.onde === 'heroi', ver = (f) => (adv && her ? como(S.pvp.adv, f) : f());
    // casa clicada, para o balão abrir perto sem cobrir o seu lado do tabuleiro
    const q = cv.getBoundingClientRect(), p = adv ? { x: ox + Math.floor(u.x) * cs, y: Math.floor(u.y) * cs } : her ? { x: ox + heroiPos().c * cs, y: (4 + heroiPos().l) * cs } : sel.onde === 'time' ? { x: ox + u.p.c * cs, y: (4 + u.p.l) * cs } : { x: sel.i * cs, y: yBanco() };
    const r0 = { left: q.left + p.x, top: q.top + p.y, width: cs, height: cs, right: q.left + p.x + cs, bottom: q.top + p.y + cs };
    fecharBalao(); const el = document.createElement('div'), d = her ? null : U[u.id], cor = adv ? '#ff5a5a' : her ? '#FFC93C' : CLAS[d.cla].cor;
    let hp, atk, as, rng;
    if (adv) ({ max: hp, atk, as, rng } = u); else if (her) { const h = heroiFicha(), W = bonusArma(); hp = h.hp * (1 + (W.hp || 0)); atk = h.atk * (1 + (W.dano || 0)); as = h.as * (1 + (W.as || 0)); rng = h.rng; }
    else { const m = mult(u.e) * evm(u.ev); hp = d.hp * m * (u.it === 'escudo' ? 1.1 : 1); atk = d.atk * m * (u.it === 'espada' ? 1.2 : 1); as = d.as * (u.it === 'botas' ? 1.2 : 1); rng = d.rng; }
    const li = (n, v, x, t, k) => `<li style="--k:${k}"><span>${n}</span><b>${t}</b><i><s style="width:${Math.max(6, Math.min(100, v / x * 100))}%"></s></i></li>`;
    const nome = her ? esc(adv ? S.pvp.adv.nome : nomeHeroi()) : adv && u.chefe ? CHEFES[u.id] : d.nome;
    const hd = her ? ver(heroiDados) || { raca: 'humano', classe: 'guerreiro' } : null, pa = her ? ver(poderAtivo) : null;
    const sub = her ? `${HRACAS[hd.raca].n} · ${HCLASSES[hd.classe].n}` : `${estrelas(u.e)} · ${d.cla} · ${d.cl}${u.ev ? ` · <b style="color:${EVCOR[u.ev]}">+${u.ev} ${EVN[u.ev]}</b>` : ''}`;
    const slots = her ? ver(() => { const e = INV().equip; return ['arma', 'elmo', 'peitoral', 'ombreiras', 'capa', 'botas', 'aura', 'titulo'].map((s) => { const it = ITENS[e[s]]; return it && it.tipo === s ? { s, id: e[s], n: s === 'arma' ? nomeArma(e[s]) : it.nome, c: RAR[it.rar].c } : { s }; }); }) : [];
    const itens = her ? `<div class="eqs">${slots.map((s) => `<${adv || !s.id ? 'span' : 'button type="button"'} ${s.id ? `data-eqi="${s.id}"` : 'class="v"'} style="--k:${s.c || 'rgba(255,255,255,.14)'}"><small>${SLOT_N[s.s]}</small><b>${s.id ? esc(s.n) : 'Vazio'}</b></${adv || !s.id ? 'span' : 'button'}>`).join('')}</div>`
      : adv ? (u.it ? `<div class="jg-mo"><button type="button" class="on" disabled style="--k:${ITU[u.it].cor}">${icoItem(u.it)}<span>${ITU[u.it].nome}<small>${ITU[u.it].d}</small></span></button></div>` : '<p class="nota">Sem item equipado.</p>') : itensHtml(u);
    el.className = 'jg-balao pers'; el.style.setProperty('--k', cor); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', her ? 'Herói' : nome);
    el.innerHTML = `<button type="button" class="x" aria-label="Fechar">×</button><div class="topo"><div><h3>${nome}</h3><p>${sub}</p>${adv ? '<small>Do time rival</small>' : ''}</div></div>
      ${her && !adv ? xpHtml() : her ? `<p class="nota">Maestria ${ver(maestria)}</p>` : ''}
      <ul class="dois">${li('Vida', hp, MAXA.hp, Math.round(hp), '#3DDC97')}${li('Ataque', atk, MAXA.atk, Math.round(atk), '#FF5A3D')}${li('Velocidade', as, MAXA.as, as.toFixed(2).replace('.', ',') + '/s', '#7FD8FF')}${li('Alcance', rng, MAXA.rng, rng + (rng > 1 ? ' casas' : ' casa'), '#FFC93C')}</ul>
      <h4>${her ? 'Itens equipados' : 'Item equipado'}</h4>${itens}
      ${her ? `<h4>Poder de ${HRACAS[hd.raca].n}</h4>${adv ? `<p class="nota">${pa ? `${PODERES[pa.id].ic} <b>${PODERES[pa.id].n}</b>, grau ${pa.nv}. ${PODERES[pa.id].d(pa.nv - 1, PODERES[pa.id])}.` : 'Ainda sem poder.'}</p>` : poderesHtml()}` : `<p class="nota">✦ ${HAB[adv ? u.hab : d.hab]}${adv && u.chefe ? '<br>⚠ Golpe em área: espalhe o time.' : ''}</p>`}<div class="bts"></div>`;
    el.querySelector('.topo').prepend(her ? ver(() => heroiCanvas(64, 0)) : miniatura(u.id, 64));
    const de = () => { if (BAL && BAL.el === el) balaoPers(); };
    if (!adv && her) { ligaPoderes(el, de); el.querySelectorAll('[data-eqi]').forEach((b) => b.onclick = () => balao(b.dataset.eqi, b)); }
    if (!adv && !her) {
      el.querySelectorAll('[data-it]').forEach((b) => b.onclick = async () => { await usarItem(b.dataset.it); de(); });
      const ev = u.ev || 0; if (ev < EVO_MAX) { const c = custoEvo(ev, d.custo), b = document.createElement('button'); b.type = 'button'; b.className = 'jg-btn mini'; b.textContent = `✦ Evoluir +${ev + 1} · ${c} 🪙`; b.onclick = async () => { await evoluir(c, ev); de(); }; el.querySelector('.bts').append(b); }
    }
    document.body.append(el); BAL = { el, r0 }; el.querySelector('.x').onclick = fecharBalao; document.body.classList.add('jg-com-balao');
    // ao lado do tabuleiro quando cabe; senão, em cima do seu personagem ou embaixo do rival
    const w = el.offsetWidth, W = document.documentElement.clientWidth, H = innerHeight, m = 10, a0 = q.left + ox, a1 = a0 + cs * COLS;
    let x, y, h = el.offsetHeight;
    if (W - a1 > w + m * 2) { x = a1 + m; y = r0.top + cs / 2 - h / 2; } else if (a0 > w + m * 2) { x = a0 - w - m; y = r0.top + cs / 2 - h / 2; }
    else { x = r0.left + cs / 2 - w / 2; const vao = Math.max(220, adv ? H - r0.bottom - m * 2 : r0.top - m * 2); el.style.maxHeight = Math.min(vao, H - m * 2) + 'px'; h = el.offsetHeight; y = adv ? r0.bottom + m : r0.top - h - m; }
    el.style.left = Math.max(m, Math.min(W - w - m, x)) + 'px'; el.style.top = Math.max(m, Math.min(H - h - m, y)) + 'px';
  }
  document.addEventListener('pointerdown', (e) => { if (BAL && !BAL.el.contains(e.target) && !e.target.closest('.jg-modal')) fecharBalao(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharBalao(); });
  addEventListener('scroll', (e) => { if (BAL && !(e.target.nodeType === 1 && BAL.el.contains(e.target))) fecharBalao(); }, true);
  addEventListener('resize', fecharBalao);
  async function comprarItem(id) {
    const it = ITENS[id];
    if (S.ouro < it.preco) return toast(`Ouro insuficiente: precisa de ${it.preco} 🪙.`);
    const w = fichaItem(id); w.insertAdjacentHTML('beforeend', `<p class="jg-q-p">Comprar <b>${it.nome}</b> por <b>${it.preco} 🪙</b>? Você tem ${S.ouro} 🪙.</p>`);
    if (!(await confirmar(w, `Sim, comprar · ${it.preco} 🪙`, 'Não'))) return;
    try { aplicarInv(await apiItem('comprar_item', id)); toast(`${it.nome} comprado e equipado!`); } catch (e) { toast(e.message); }
  }

  // ---------- painel de administrador do jogo (só aparece para a conta ADMIN; o servidor também confere) ----------
  async function recarregarJogo(msg) {
    try { const j = await api('sync'); aplicarPerfil(j.perfil); S.hist = j.historico || []; S.tipos = j.missoes || []; atualizarTudo(); painelAdmin(); avisarPainel(); if (msg) toast(msg); }
    catch (e) { toast(e.message); }
  }
  async function adm(acao, extra, msg) { try { await api(acao, extra || {}); await recarregarJogo(msg); } catch (e) { toast(e.message); } }
  function painelAdmin() {
    const box = $('#jg-admjogo'); if (!box || S.uid !== ADMIN || !S.perfil) return;
    const p = S.perfil;
    const opcoes = Object.keys(ITENS).filter((id) => !ITENS[id].rel).map((id) => `<option value="${id}">${({ arma: '⚔️', skin: '🎽', aura: '✨', titulo: '🏷️', elmo: '⛑️', peitoral: '🛡️', ombreiras: '🦾', capa: '🧣', botas: '🥾' })[ITENS[id].tipo]} ${esc(ITENS[id].nome)} (${RAR[ITENS[id].rar].n})</option>`).join('');
    box.innerHTML = `<h4>⚙️ Admin do jogo <small style="font-weight:600;color:#9a9aa6;text-transform:none;letter-spacing:0">só você vê esta aba · mexe apenas na sua conta</small></h4>
      <div class="jg-admg">
        <div class="jg-admc"><b>Estado atual</b><p>Nível ${p.nivel} · ${p.xp} XP · Fase ${p.fase} · ${S.ouro} 🪙 · Loja Nv ${lojaNv()} · ${p.vitorias}V/${p.derrotas}D</p>
          <button class="jg-btn" data-a="reset" style="background:#e04a5a;color:#fff">♻️ Resetar meu jogo do zero</button></div>
        <div class="jg-admc"><b>Ouro</b><div class="jg-admr"><button class="jg-btn sec mini" data-ouro="10">+10</button><button class="jg-btn sec mini" data-ouro="50">+50</button><button class="jg-btn sec mini" data-ouro="200">+200</button><button class="jg-btn sec mini" data-ouro="-${S.ouro}">Zerar</button></div></div>
        <div class="jg-admc"><b>Fase</b><div class="jg-admr"><input class="jg-in" id="adm-fase" type="number" min="1" max="99" value="${p.fase}" style="width:90px"><button class="jg-btn sec mini" data-a="fase">Ir para a fase</button></div></div>
        <div class="jg-admc"><b>Nível da loja</b><div class="jg-admr">${[1, 2, 3, 4, 5].map((n) => `<button class="jg-btn ${n === lojaNv() ? '' : 'sec '}mini" data-loja="${n}">${n}</button>`).join('')}</div><small>O nível de vendas também libera loja; o maior dos dois vale.</small></div>
        <div class="jg-admc"><b>XP de teste</b><div class="jg-admr"><button class="jg-btn sec mini" data-xp="100">+100</button><button class="jg-btn sec mini" data-xp="500">+500</button><button class="jg-btn sec mini" data-xp="2000">+2000</button><button class="jg-btn sec mini" data-a="xpzero">Tirar XP de teste</button></div><small>Serve para testar níveis e desbloqueios. O XP real das vendas não é mexido.</small></div>
        <div class="jg-admc"><b>Dar item</b><div class="jg-admr"><select class="jg-in" id="adm-item" style="flex:1;min-width:180px">${opcoes}</select><input class="jg-in" id="adm-nv" type="number" min="1" max="60" placeholder="Nv arma" style="width:90px"><button class="jg-btn sec mini" data-a="item">Dar</button></div></div>
      </div>`;
    box.querySelector('[data-a="reset"]').onclick = async () => {
      if (!(await confirmar('<div class="jg-q"><h3>Resetar seu jogo?</h3><p>Volta para a fase 1 com o ouro inicial, sem itens, e libera de novo o ouro das tarefas. O nível que vem das vendas continua.</p><p class="custo">Não dá para desfazer.</p></div>', 'Sim, resetar', 'Cancelar'))) return;
      try { Object.keys(localStorage).filter((k) => k.startsWith('jg_perdas_' + S.uid)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ok */ }
      adm('adm_reset', {}, 'Jogo resetado. Bem-vindo de volta à fase 1!');
    };
    box.querySelectorAll('[data-ouro]').forEach((b) => b.onclick = () => adm('adm_ouro', { qtd: Number(b.dataset.ouro) }, 'Ouro atualizado.'));
    box.querySelector('[data-a="fase"]').onclick = () => adm('adm_fase', { fase: Number($('#adm-fase').value) }, 'Fase alterada.');
    box.querySelectorAll('[data-loja]').forEach((b) => b.onclick = () => adm('adm_loja', { nivel: Number(b.dataset.loja) }, 'Nível da loja alterado.'));
    box.querySelectorAll('[data-xp]').forEach((b) => b.onclick = () => adm('adm_xp', { qtd: Number(b.dataset.xp) }, 'XP de teste adicionado.'));
    box.querySelector('[data-a="xpzero"]').onclick = () => adm('adm_xp_zerar', {}, 'XP de teste removido.');
    box.querySelector('[data-a="item"]').onclick = () => { const nv = $('#adm-nv').value; adm('adm_item', { id: $('#adm-item').value, nv: nv ? Number(nv) : undefined }, 'Item entregue.'); };
  }

  window.abrirArena = () => { const el = document.querySelector("[onclick*=\"nav('jogo'\"]"); if (typeof nav === 'function' && el) nav('jogo', el); scrollTo({ top: 0, behavior: 'smooth' }); };
  let _resumo = null;
  window.InfynixJogo = { abrir: carregar, _S: S, _inimigos: inimigosDaFase,
    atualizar: () => { _resumo = null; return window.InfynixJogo.resumo(); },
    resumo: () => (_resumo = _resumo || api('sync').then((j) => { if (!S.perfil) S.perfil = j.perfil; avisaNivel(j.perfil); return j.perfil; }).catch(() => { _resumo = null; return null; })),
    heroi: (tam) => heroiCanvas(tam), aura: () => auraCores(), nomeHeroi: () => nomeHeroi(), titulo: () => tituloHeroi(), perfil: () => S.perfil,
    mini: (id, tam) => (U[id] ? miniatura(id, tam) : null),
    nome: (id) => (U[id] ? U[id].nome : '') };
})();
