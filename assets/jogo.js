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
    elfa:     { nome: 'Elfa',  cla: 'Aliança',   cl: 'Ágil',      custo: 1, hp: 450, atk: 52, as: .8,  rng: 4, hab: 'flecha' },
    ladino:   { nome: 'Ladino',         cla: 'Sombra',    cl: 'Ágil',      custo: 1, hp: 500, atk: 55, as: .85, rng: 1, hab: 'salto' },
    orc:      { nome: 'Orc',   cla: 'Fúria',     cl: 'Guerreiro', custo: 2, hp: 950, atk: 58, as: .65, rng: 1, hab: 'golpe' },
    mago:     { nome: 'Mago',           cla: 'Ancestral', cl: 'Arcano',    custo: 2, hp: 560, atk: 50, as: .7,  rng: 3, hab: 'orbe' },
    paladino: { nome: 'Paladino',       cla: 'Aliança',   cl: 'Guerreiro', custo: 3, hp: 1050, atk: 72, as: .75, rng: 1, hab: 'cura' },
    necro:    { nome: 'Necromante',     cla: 'Sombra',    cl: 'Arcano',    custo: 4, hp: 860, atk: 92, as: .8,  rng: 3, hab: 'orbe' },
    drago:    { nome: 'Dragonato',      cla: 'Fúria',     cl: 'Guerreiro', custo: 5, hp: 1550, atk: 125, as: .8, rng: 1, hab: 'golpe' },
  };
  const IDS = Object.keys(U);
  // nível da loja: chances de cada custo aparecer
  const CHANCES = { 1: [1, 0, 0, 0, 0], 2: [.7, .3, 0, 0, 0], 3: [.5, .35, .15, 0, 0], 4: [.35, .33, .22, .1, 0], 5: [.25, .3, .25, .13, .07] };
  const CUSTO_LOJA = [0, 4, 8, 14, 20];
  const lojaNv = () => (S.perfil && S.perfil.loja_nivel) || 1;
  U.heroi = { nome: 'Herói', cla: 'Aliança', cl: 'Guerreiro', custo: 0, hp: 600, atk: 50, as: .8, rng: 1, hab: 'golpe' };
  const INIMIGOS = ['Bandidos da Névoa', 'Culto da Lua Rubra', 'Horda do Vale', 'Guarda de Ferro', 'Ladrões da Cidade', 'Harpias do Pico', 'Mortos do Pântano', 'Dragões do Abismo'];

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
  const nivelSin = (c) => (c >= 4 ? 2 : c >= 2 ? 1 : 0);

  // ---------- estado ----------
  const S = { perfil: null, time: [], banco: [], ouro: 0, loja: [], sel: null, luta: null, provas: [], tipos: [], hist: [], uid: null, salvando: null };
  let raiz, cv, ctx, cs = 60, ox = 0;

  function lojaNova() {
    const pesos = CHANCES[lojaNv()] || CHANCES[1];
    const r = Math.random;
    S.loja = Array.from({ length: 5 }, () => { let x = r(), custo = 1; for (let k = 0; k < 5; k++) { if (x < pesos[k]) { custo = k + 1; break; } x -= pesos[k]; } const op = IDS.filter((i) => U[i].custo === custo); return op[Math.floor(r() * op.length)]; });
    guardarLoja();
  }
  const chaveLoja = () => 'infx_loja_' + (S.uid || 'x');
  function guardarLoja() { try { localStorage.setItem(chaveLoja(), JSON.stringify(S.loja)); } catch (e) { /* sem armazenamento */ } }
  function lerLoja() { try { const l = JSON.parse(localStorage.getItem(chaveLoja()) || 'null'); if (Array.isArray(l) && l.some((id) => id && (!U[id] || U[id].custo > lojaNv()))) return false; if (Array.isArray(l) && l.length === 5 && l.every((x) => x === null || U[x])) { S.loja = l; return true; } } catch (e) { /* ignora */ } return false; }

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
          <div class="jg-palco-h"><div><h3>Fase <em id="jg-fase2">1</em> · <span id="jg-inimigo">Bandidos da Névoa</span></h3><p><span id="jg-tema">Cenário</span> · toque num personagem para ver os atributos e depois numa casa para mover</p></div><button class="jg-btn jg-lutar" id="jg-lutar">⚔️ Lutar</button></div>
          <canvas id="jg-cv"></canvas>
          <div class="jg-det" id="jg-det">
            <div class="jg-det-fig" id="jg-det-fig"></div>
            <div class="jg-det-c"><div id="jg-info">Toque num personagem do tabuleiro ou do banco para ver os atributos.</div></div>
            <div class="jg-det-a"><button class="jg-btn sec" id="jg-ver" hidden>Ficha completa</button><button class="jg-btn sec" id="jg-vender" disabled>Vender</button></div>
          </div>
          <div class="jg-res" id="jg-res"><div><h2 id="jg-res-t">Vitória</h2><p id="jg-res-p"></p><button class="jg-btn" id="jg-res-ok">Continuar</button></div></div>
        </div>
        <aside class="jg-side">
          <div class="jg-tabs" role="tablist"><button class="on" data-t="loja">🛒 Loja</button><button data-t="time">👥 Time</button><button data-t="heroi">🛡️ Herói</button><button data-t="itens">✨ Itens</button><button data-t="sin">📜 Sinergias</button></div>
          <div class="jg-tp on" id="jg-t-loja">
            <div class="jg-tp-h"><b>Recrutar</b><span id="jg-ouro2"></span></div>
            <div class="jg-cartas" id="jg-cartas"></div>
            <div class="jg-acoes"><button class="jg-btn sec" id="jg-rolar">🔄 Nova loja · 2 🪙</button><button class="jg-btn sec" id="jg-subir">⬆ Loja Nv 1</button></div>
            <div class="jg-chances" id="jg-chances"></div>
          </div>
          <div class="jg-tp" id="jg-t-time"><div class="jg-tp-h"><b>Seu time</b><span id="jg-lim2"></span></div><div id="jg-timelista"></div></div>
          <div class="jg-tp" id="jg-t-heroi"><div id="jg-heroi-p"></div></div>
          <div class="jg-tp" id="jg-t-itens"><div id="jg-itens-p"></div></div>
          <div class="jg-tp" id="jg-t-sin"><div id="jg-sin"></div>
            <h4 class="jg-tp-sub">Como funciona</h4><ul class="jg-como"><li><b>Loja:</b> “Nova loja” troca os 5 personagens. Para aparecerem os mais fortes (2 a 5 🪙), suba o <b>nível da loja</b>.</li><li><b>3 iguais</b> viram 1 com mais estrelas (bem mais forte).</li><li><b>Herói:</b> luta junto e não ocupa vaga. A arma dele dá bônus ao time todo.</li><li><b>Vagas no tabuleiro</b> sobem com o seu nível de vendas.</li><li>Perdeu? Os inimigos daquela fase ficam 10% mais fracos a cada derrota (até 30%).</li></ul>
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
    $('#jg-lutar').onclick = lutar;
    $('#jg-rolar').onclick = rolar;
    $('#jg-subir').onclick = subirLoja;
    $('#jg-vender').onclick = vender;
    $('#jg-coletar').onclick = coletar;
    $('#jg-res-ok').onclick = () => { $('#jg-res').classList.remove('on'); S.luta = null; desenhar(); };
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
      aplicarPerfil(j.perfil); setTimeout(avisarPainel, 0);
      S.hist = j.historico || []; S.tipos = j.missoes || [];
      if (!lerLoja()) lojaNova();
      if (S.uid === ADMIN) { $('#jg-aba-adm').hidden = false; $('#jg-aba-admjogo').hidden = false; }
      try { const r = await _supabase.from('jogo_provas').select('missao,status,link').eq('user_id', S.uid); S.provas = r.data || []; } catch (e) { S.provas = []; }
      atualizarTudo();
    } catch (e) { $('#jg-xptxt').textContent = e.message; toast(e.message); }
  }
  function aplicarPerfil(p) {
    S.perfil = p; S.ouro = p.ouro; S.time = (p.time || []).filter(Boolean); S.banco = (p.banco || []).filter(Boolean);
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
    $('#jg-inimigo').textContent = INIMIGOS[(p.fase - 1) % INIMIGOS.length];
    $('#jg-vd').textContent = `${p.vitorias}V · ${p.derrotas}D`;
    $('#jg-lim').textContent = `${S.time.length}/${p.limite_time}`;
    $('#jg-nome').textContent = nomeHeroi();
    const tm = $('#jg-tema'); if (tm) tm.textContent = temaDaFase(p.fase).n;
    $('#jg-rolar').disabled = S.ouro < 2 || !!S.luta;
    const o2 = $('#jg-ouro2'); if (o2) o2.textContent = `🪙 ${S.ouro} ouro`;
  }

  function cartas() {
    const box = $('#jg-cartas'); box.innerHTML = '';
    const ln = lojaNv(), ch = CHANCES[ln], sb = $('#jg-subir');
    if (sb) { sb.textContent = ln >= 5 ? '⬆ Loja no máximo' : `⬆ Loja Nv ${ln} → ${ln + 1} · ${CUSTO_LOJA[ln]} 🪙`; sb.disabled = ln >= 5; }
    const chx = $('#jg-chances'); if (chx) chx.innerHTML = `<b>Loja Nv ${ln}</b> · chance de aparecer: ` + ch.map((v, k) => v ? `<span class="c${k + 1}">${k + 1}🪙 ${Math.round(v * 100)}%</span>` : '').join('') + (ln < 5 ? ` <em>· no Nv ${ln + 1}: ${CHANCES[ln + 1].map((v, k) => v ? (k + 1) + '🪙 ' + Math.round(v * 100) + '%' : '').filter(Boolean).join(' · ')}</em>` : '');
    S.loja.forEach((id, i) => {
      const d = document.createElement('div');
      if (!id) { d.className = 'jg-carta vazia'; d.innerHTML = '<b>—</b>'; box.appendChild(d); return; }
      const u = U[id];
      d.className = 'jg-carta c' + u.custo;
      d.title = `${u.nome} · ${u.cla} / ${u.cl} · ${HAB[u.hab]}`;
      d.appendChild(miniatura(id, 48));
      d.insertAdjacentHTML('beforeend', `<span class="custo">${u.custo} 🪙</span><b>${u.nome}</b><small>${u.cla} · ${u.cl}</small>`);
      d.onclick = () => comprar(i, true);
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
  async function comprar(i, perguntar) {
    if (S.luta) return;
    const id = S.loja[i]; if (!id) return;
    if (perguntar) {
      const w = fichaGuerreiro(id, 1);
      w.insertAdjacentHTML('beforeend', `<p class="jg-q-p">Recrutar <b>${U[id].nome}</b> por <b>${U[id].custo} 🪙</b>? Você tem ${S.ouro} 🪙.${S.ouro < U[id].custo ? ' <b style="color:#ff6a6a">Ouro insuficiente.</b>' : ''}</p>`);
      if (!(await confirmar(w, `Sim, recrutar · ${U[id].custo} 🪙`, 'Não'))) return;
    }
    if (S.ouro < U[id].custo) return toast('Ouro insuficiente.');
    try { const j = await api('comprar', { id }); S.ouro = j.ouro; S.time = j.time; S.banco = j.banco; if (j.diario) S.perfil.diario = j.diario; S.loja[i] = null; guardarLoja(); S.sel = null; atualizarTudo(); toast(j.fundiu ? `⭐ Três iguais! ${U[id].nome} subiu de estrela.` : `${U[id].nome} entrou no seu banco.`); }
    catch (e) { toast(e.message); }
  }
  async function rolar() {
    if (S.luta || S.ouro < 2) return;
    try { const j = await api('rolar'); S.ouro = j.ouro; lojaNova(); topo(); cartas(); } catch (e) { toast(e.message); }
  }
  async function subirLoja() {
    const ln = lojaNv(); if (ln >= 5) return;
    const custo = CUSTO_LOJA[ln];
    const ok = await confirmar(`<div class="jg-q"><h3>Subir a loja para o Nv ${ln + 1}?</h3><p>Guerreiros mais fortes passam a aparecer:</p><p>${CHANCES[ln + 1].map((v, k) => v ? `${k + 1}🪙 <b>${Math.round(v * 100)}%</b>` : '').filter(Boolean).join(' · ')}</p><p class="custo">Custa ${custo} 🪙 · você tem ${S.ouro} 🪙</p></div>`, `Sim, subir · ${custo} 🪙`, 'Não');
    if (!ok) return;
    try { const j = await api('subir_loja'); S.ouro = j.ouro; S.perfil.ouro = j.ouro; S.perfil.inventario = j.inventario; S.perfil.loja_nivel = j.loja_nivel; lojaNova(); topo(); cartas(); objetivo(); toast(`Loja no nível ${j.loja_nivel}! Loja renovada.`); }
    catch (e) { toast(e.message); }
  }
  async function vender() {
    if (S.sel && S.sel.onde !== 'heroi') { const uu = (S.sel.onde === 'time' ? S.time : S.banco)[S.sel.i]; if (uu && !(await confirmar(`<div class="jg-q"><h3>Vender ${U[uu.id].nome} ${estrelas(uu.e)}?</h3><p class="custo">Você recebe ${U[uu.id].custo * Math.pow(3, uu.e - 1)} 🪙.</p></div>`, 'Sim, vender', 'Não'))) return; }
    if (!S.sel || S.luta || S.sel.onde === 'heroi') return;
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

    const hp = heroiPos(), ehHeroi = (a) => a.tipo === 'tab' && a.c === hp.c && a.l === hp.l;
    if (!S.sel) {
      if (ehHeroi(alvo)) { S.sel = { onde: 'heroi' }; info(); desenhar(); return; }
      if (alvo.tipo === 'tab') { const i = noTime(alvo.c, alvo.l); if (i >= 0) S.sel = { onde: 'time', i }; }
      else if (S.banco[alvo.i]) S.sel = { onde: 'banco', i: alvo.i };
      info(); desenhar(); return;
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

  // barras de atributo (relativas ao mais forte do jogo)
  const MAXA = { hp: 1550 * 3.24, atk: 125 * 3.24, as: 1.2, rng: 4 };
  function barra(rot, val, max, txt, cor) { const p = Math.max(6, Math.min(100, Math.round((val / max) * 100))); return `<div class="jg-bar"><small>${rot}</small><i><b style="width:${p}%;background:${cor}"></b></i><em>${txt}</em></div>`; }
  function figura(el, canvas, cor) { el.innerHTML = ''; el.style.setProperty('--k', cor || '#FF5A1F'); el.appendChild(canvas); }
  function info() {
    const el = $('#jg-info'), vb = $('#jg-vender'), vf = $('#jg-ver'), fig = $('#jg-det-fig'), det = $('#jg-det');
    if (!S.sel) {
      el.innerHTML = '<span class="jg-det-vazio">Toque num personagem do tabuleiro ou do banco para ver os atributos.</span>';
      fig.innerHTML = ''; det.classList.remove('on'); vb.disabled = true; vb.textContent = 'Vender'; vf.hidden = true; timeLista(); return;
    }
    det.classList.add('on');
    if (S.sel.onde === 'heroi') {
      const h = heroiFicha(), W = bonusArma(), a = INV().equip.arma;
      const hp = Math.round(h.hp * (1 + (W.hp || 0))), atk = Math.round(h.atk * (1 + (W.dano || 0))), as = h.as * (1 + (W.as || 0));
      figura(fig, heroiCanvas(84, 0), '#FFC93C');
      el.innerHTML = `<div class="jg-det-n"><b>★ ${esc(h.nome)}</b><span class="jg-chip" style="--k:#FFC93C">Herói</span>${a && ITENS[a] ? `<span class="jg-chip">${esc(nomeArma(a))}</span>` : ''}</div>
        <div class="jg-bars">${barra('Vida', hp, MAXA.hp, hp, '#3DDC97')}${barra('Ataque', atk, MAXA.atk, atk, '#FF5A3D')}${barra('Velocidade', as, MAXA.as, as.toFixed(2).replace('.', ',') + '/s', '#7FD8FF')}${barra('Alcance', h.rng, MAXA.rng, h.rng + (h.rng > 1 ? ' casas' : ' casa'), '#FFC93C')}</div>
        <p class="jg-det-h">✦ ${HAB[h.hab]} · a arma dá bônus ao time todo</p>`;
      vb.disabled = true; vb.textContent = 'Vender'; vf.hidden = false; vf.textContent = 'Equipar'; vf.onclick = () => abaLado('heroi'); timeLista(); return;
    }
    const u = (S.sel.onde === 'time' ? S.time : S.banco)[S.sel.i]; if (!u) { S.sel = null; return info(); }
    const d = U[u.id], m = mult(u.e), hp = Math.round(d.hp * m), atk = Math.round(d.atk * m);
    figura(fig, miniatura(u.id, 84), CLAS[d.cla].cor);
    el.innerHTML = `<div class="jg-det-n"><b>${d.nome} <span class="est">${estrelas(u.e)}</span></b><span class="jg-chip" style="--k:${CLAS[d.cla].cor}">${d.cla}</span><span class="jg-chip" style="--k:${CLASSES[d.cl].cor}">${d.cl}</span><span class="jg-chip">${S.sel.onde === 'time' ? 'No tabuleiro' : 'No banco'}</span></div>
      <div class="jg-bars">${barra('Vida', hp, MAXA.hp, hp, '#3DDC97')}${barra('Ataque', atk, MAXA.atk, atk, '#FF5A3D')}${barra('Velocidade', d.as, MAXA.as, d.as.toFixed(2).replace('.', ',') + '/s', '#7FD8FF')}${barra('Alcance', d.rng, MAXA.rng, d.rng + (d.rng > 1 ? ' casas' : ' casa'), '#FFC93C')}</div>
      <p class="jg-det-h">✦ ${HAB[d.hab]}${u.e < 3 ? ` · junte 3 iguais para ${estrelas(u.e + 1)}` : ' · estrela máxima'}</p>`;
    vf.hidden = false; vf.textContent = 'Ficha completa'; vf.onclick = () => confirmar(fichaGuerreiro(u.id, u.e), 'Fechar', 'Voltar');
    vb.disabled = false; vb.textContent = `Vender · +${d.custo * Math.pow(3, u.e - 1)} 🪙`;
    timeLista();
  }
  function abaLado(t) {
    raiz.querySelectorAll('.jg-tabs button').forEach((x) => x.classList.toggle('on', x.dataset.t === t));
    raiz.querySelectorAll('.jg-tp').forEach((p) => p.classList.toggle('on', p.id === 'jg-t-' + t));
    if (t === 'heroi') heroiPainel(); if (t === 'itens') lojaItens(); if (t === 'time') timeLista();
  }
  function timeLista() {
    const box = $('#jg-timelista'); if (!box || !S.perfil) return;
    const lim = $('#jg-lim2'); if (lim) lim.textContent = `${S.time.length}/${S.perfil.limite_time} no tabuleiro · ${S.banco.length}/9 no banco`;
    box.innerHTML = '';
    const linha = (u, onde, i) => {
      const d = U[u.id], m = mult(u.e), r = document.createElement('button'); r.type = 'button';
      r.className = 'jg-tl' + (S.sel && S.sel.onde === onde && S.sel.i === i ? ' on' : '');
      r.appendChild(miniatura(u.id, 44));
      r.insertAdjacentHTML('beforeend', `<div><b>${d.nome} <span class="est">${estrelas(u.e)}</span></b><small>${d.cla} · ${d.cl}</small></div><span class="jg-tl-s">❤ ${Math.round(d.hp * m)}<br>⚔ ${Math.round(d.atk * m)}</span>`);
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
    return lista;
  }

  // ---------- simulação da luta ----------
  function criarLado(lista, lado, hpMul) {
    const n = contarSinergias(lista);
    const lv = (t) => nivelSin(n[t] || 0);
    const b = {
      arm: [0, 20, 50][lv('Guerreiro')], crit: [0.05, 0.25, 0.5][lv('Ágil')], amp: [1, 1.25, 1.6][lv('Arcano')],
      as: [1, 1.2, 1.45][lv('Atirador')], cura: [0, 0.02, 0.04][lv('Aliança')], esq: [0, 0.15, 0.3][lv('Sombra')],
      dano: [1, 1.12, 1.3][lv('Fúria')], mana: [0, 20, 40][lv('Ancestral')],
    };
    const W = lado === 'a' ? bonusArma() : {};
    return lista.map((u) => {
      const d = U[u.id], m = mult(u.e);
      const r = lado === 'a' ? 4 + u.p.l : 3 - u.p.l;
      const temCla = (t) => d.cla === t || d.cl === t;
      return {
        id: u.id, e: u.e, lado, x: u.p.c + .5, y: r + .5,
        max: Math.round(d.hp * m * hpMul * (1 + (W.hp || 0))), hp: Math.round(d.hp * m * hpMul * (1 + (W.hp || 0))), atk: d.atk * m * hpMul, as: d.as * (temCla('Atirador') ? b.as : 1) * (1 + (W.as || 0)), rng: d.rng, hab: d.hab,
        arm: 15 + (temCla('Guerreiro') ? b.arm : 0), crit: (temCla('Ágil') ? b.crit : 0.05) + (W.crit || 0), amp: (temCla('Arcano') ? b.amp : 1) * (1 + (W.amp || 0)),
        cura: (temCla('Aliança') ? b.cura : 0) + (W.cura || 0), esq: temCla('Sombra') ? b.esq : 0, dano: (temCla('Fúria') ? b.dano : 1) * (1 + (W.dano || 0)),
        mana: Math.min(90, (temCla('Ancestral') ? b.mana : 0) + (W.mana || 0)), cd: 0.3 + Math.random() * 0.3, vivo: true, alvo: null, flash: 0, lunge: 0, quadro: 0, qt: Math.random(),
      };
    });
  }

  function heroiNaLuta() {
    const h = heroiFicha(), W = bonusArma(), p = heroiPos();
    const hp = Math.round(h.hp * (1 + (W.hp || 0)));
    return { id: 'heroi', e: 1, lado: 'a', x: p.c + .5, y: 4 + p.l + .5, max: hp, hp, atk: h.atk, as: h.as * (1 + (W.as || 0)), rng: h.rng, hab: h.hab,
      arm: 25, crit: .1 + (W.crit || 0), amp: 1 + (W.amp || 0), cura: W.cura || 0, esq: 0, dano: 1 + (W.dano || 0), mana: Math.min(90, 10 + (W.mana || 0)),
      cd: 0.3, vivo: true, alvo: null, flash: 0, lunge: 0, quadro: 0, qt: 0 };
  }
  function lutar() {
    if (S.luta || !S.perfil) return;
    if (!S.time.length) return toast('Coloque pelo menos 1 guerreiro no tabuleiro.');
    salvarAgora();
    const fase = S.perfil.fase;
    const hpMul = 1 + Math.max(0, fase - 8) * 0.05;
    S.sel = null; info();
    S.luta = { t: 0, fase, us: [heroiNaLuta(), ...criarLado(S.time, 'a', 1), ...criarLado(inimigosDaFase(fase), 'b', hpMul * fraqueza(fase))], proj: [], txt: [], fim: null };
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

  const chavePerda = (f) => 'jg_perdas_' + (S.uid || 'x') + '_' + f;
  function perdas(f) { try { return Number(localStorage.getItem(chavePerda(f)) || 0); } catch (e) { return 0; } }
  const fraqueza = (f) => Math.max(0.7, 1 - 0.1 * perdas(f));
  async function terminar(venceu) {
    const L = S.luta; L.fim = venceu ? 'v' : 'd';
    try { if (venceu) localStorage.removeItem(chavePerda(L.fase)); else localStorage.setItem(chavePerda(L.fase), String(Math.min(3, perdas(L.fase) + 1))); } catch (e) { /* sem armazenamento */ }
    setTimeout(async () => {
      let texto = '';
      try {
        const j = await api('batalha', { fase: L.fase, venceu });
        S.ouro = j.ouro; S.perfil.fase = j.fase; S.perfil.vitorias = j.vitorias; S.perfil.derrotas = j.derrotas; if (j.diario) S.perfil.diario = j.diario;
        texto = venceu ? `+${j.ganho} ouro. Próxima: fase ${j.fase}.` : `+${j.ganho} ouro de consolo. Reorganize o time e tente de novo.`;
      } catch (e) { texto = e.message; }
      lojaNova();
      $('#jg-res-t').textContent = venceu ? 'Vitória!' : 'Derrota';
      $('#jg-res-t').className = venceu ? 'v' : 'd';
      $('#jg-res-p').textContent = texto + ' A loja foi renovada de graça.';
      $('#jg-res').classList.add('on');
      $('#jg-lutar').disabled = false;
      topo(); cartas(); objetivo(); diarias();
    }, 900);
  }

  // ---------- desenho ----------
  function desenharUnidade(x, y, id, e, inimigo, quadro, extra) {
    const t = cs * .82, px = x - t / 2, py = y - t / 2 - cs * .06;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + cs * .32, cs * .28, cs * .08, 0, 0, 7); ctx.fill();
    const spr = id === 'heroi' ? heroiSprite(INV().equip.skin || 'aco', INV().equip.arma, quadro) : sprite(id, inimigo, quadro);
    if (id === 'heroi') desenharAura(x, y + cs * .32, cs * .4, performance.now() / 1000);
    if (id === 'heroi') ctx.drawImage(spr, px, py, t, t);
    else { const f = (t * 1.12) / Math.max(spr.width, spr.height), w = spr.width * f, h = spr.height * f, bob = quadro ? -cs * .02 : 0; ctx.imageSmoothingEnabled = false; ctx.drawImage(spr, x - w / 2, py + t - h + bob, w, h); if (extra && extra.flash) { ctx.globalAlpha = .6; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(spr, x - w / 2, py + t - h + bob, w, h); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; } }
    if (id === 'heroi') { ctx.fillStyle = '#FFC93C'; ctx.font = `800 ${Math.round(cs * .17)}px Inter Tight, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('★ HERÓI', x, py + 1); }
    if (extra && extra.flash && id === 'heroi') { ctx.globalAlpha = .6; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(spr, px, py, t, t); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    if (e > 1) { ctx.fillStyle = '#FFC93C'; ctx.font = `800 ${Math.round(cs * .2)}px Inter Tight, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(estrelas(e), x, py + 2); }
  }

  function desenhar() {
    if (!ctx) return;
    const W = cs * 9, H = yBanco() + cs, tt = performance.now() / 1000;
    ctx.clearRect(0, 0, W, H);
    const tema = temaDaFase(S.luta ? S.luta.fase : (S.perfil ? S.perfil.fase : 1));
    ctx.drawImage(fundo(tema, W, cs * ROWS), 0, 0, W, cs * ROWS);
    particulas(tema, W, cs * ROWS, tt);
    // casas
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const { x, y } = celula(c, r), lado = r < 4;
      ctx.fillStyle = (r + c) % 2 ? (lado ? 'rgba(255,70,70,.10)' : 'rgba(255,255,255,.08)') : (lado ? 'rgba(255,70,70,.05)' : 'rgba(255,255,255,.04)');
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
    // Herói no tabuleiro
    if (S.perfil) { const hp = heroiPos(), { x, y } = celula(hp.c, 4 + hp.l); if (S.sel && S.sel.onde === 'heroi') { ctx.strokeStyle = '#FFC93C'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, cs - 6, cs - 6); } desenharUnidade(x + cs / 2, y + cs / 2, 'heroi', 1, false, Math.floor(performance.now() / 420) % 2); }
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

  // ---------- HERÓI: armas, visuais e auras ----------
  const RAR = { comum: { n: 'Comum', c: '#B9BFCC' }, raro: { n: 'Raro', c: '#4FA8FF' }, epico: { n: 'Épico', c: '#B57BFF' }, lendario: { n: 'Lendário', c: '#FFB23C' }, mitico: { n: 'Mítico', c: '#FF4F7B' } };
  const ITENS = {
    espada_treino: { tipo: 'arma', nome: 'Espada de Treino', req: 1, preco: 3, rar: 'comum', forma: 'espada', cor: '#C9D1DC', b: { dano: .06 }, d: '+6% de dano no time' },
    arco_curto: { tipo: 'arma', nome: 'Arco Curto', req: 1, preco: 3, rar: 'comum', forma: 'arco', cor: '#B07A45', b: { as: .08 }, d: '+8% de velocidade de ataque' },
    cetro_aprendiz: { tipo: 'arma', nome: 'Cetro do Aprendiz', req: 2, preco: 4, rar: 'comum', forma: 'cetro', cor: '#7FD8FF', b: { amp: .12 }, d: '+12% de dano das habilidades' },
    lanca_ferro: { tipo: 'arma', nome: 'Lança de Ferro', req: 3, preco: 8, rar: 'raro', forma: 'lanca', cor: '#AEB6C2', b: { hp: .10 }, d: '+10% de vida no time' },
    katana_lua: { tipo: 'arma', nome: 'Katana da Lua', req: 4, preco: 10, rar: 'raro', forma: 'espada', cor: '#DDE6FF', b: { dano: .10, crit: .05 }, d: '+10% de dano e +5% de crítico' },
    arco_tengu: { tipo: 'arma', nome: 'Arco do Tengu', req: 5, preco: 12, rar: 'raro', forma: 'arco', cor: '#5FD39A', b: { as: .15 }, d: '+15% de velocidade de ataque' },
    cetro_lotus: { tipo: 'arma', nome: 'Cetro de Lótus', req: 6, preco: 18, rar: 'epico', forma: 'cetro', cor: '#FF8AD8', b: { cura: .01, amp: .10 }, d: 'Cura 1% da vida/s e +10% nas habilidades' },
    odachi_trovao: { tipo: 'arma', nome: 'Odachi do Trovão', req: 7, preco: 22, rar: 'epico', forma: 'espada', cor: '#FFE45C', b: { dano: .18 }, d: '+18% de dano no time' },
    leque_kitsune: { tipo: 'arma', nome: 'Leque da Kitsune', req: 9, preco: 35, rar: 'lendario', forma: 'leque', cor: '#FF7A2F', b: { mana: 30, dano: .10 }, d: '+30 de mana inicial e +10% de dano' },
    lamina_mugen: { tipo: 'arma', nome: 'Lâmina Mugen', req: 10, preco: 60, rar: 'mitico', forma: 'espada', cor: '#FF4F7B', b: { dano: .20, hp: .12, crit: .08 }, d: '+20% de dano, +12% de vida e +8% de crítico' },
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
  const INV = () => (S.perfil && S.perfil.inventario) || { itens: { aco: { nv: 1 } }, equip: { skin: 'aco' } };
  const nomeArma = (id) => { const i = INV().itens[id]; return (i && i.nome) || ITENS[id].nome; };
  function bonusArma() {
    const id = INV().equip.arma; if (!id || !ITENS[id]) return {};
    const k = escala((INV().itens[id] || {}).nv || 1), b = ITENS[id].b, o = {};
    for (const x in b) o[x] = x === 'mana' ? Math.round(b[x] * k) : b[x] * k;
    return o;
  }
  function textoBonus(id, nv) {
    const b = ITENS[id].b, k = escala(nv), p = (v) => Math.round(v * k * 100) + '%';
    const t = [];
    if (b.dano) t.push(`+${p(b.dano)} de dano`); if (b.as) t.push(`+${p(b.as)} vel. de ataque`); if (b.amp) t.push(`+${p(b.amp)} nas habilidades`);
    if (b.hp) t.push(`+${p(b.hp)} de vida`); if (b.crit) t.push(`+${p(b.crit)} de crítico`); if (b.mana) t.push(`+${Math.round(b.mana * k)} de mana inicial`);
    if (b.cura) t.push(`cura ${(b.cura * k * 100).toFixed(1).replace('.', ',')}% da vida/s`);
    return t.join(' · ');
  }

  // sprite do Herói (16x16) com visual e arma
  const HCACHE = {};
  function heroiSprite(skin, arma, quadro) {
    const k = skin + '|' + (arma || '') + '|' + quadro; if (HCACHE[k]) return HCACHE[k];
    const P = (ITENS[skin] || ITENS.aco).p;
    const cv2 = document.createElement('canvas'); cv2.width = 16; cv2.height = 16; const g = cv2.getContext('2d');
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const A = arma && ITENS[arma] ? ITENS[arma] : null, ac = A ? A.cor : '#E8EEF5';
    if (A && A.forma === 'arco') { px(1, 4, 1, 1, ac); px(0, 5, 1, 6, ac); px(1, 11, 1, 1, ac); px(1, 5, 1, 6, '#ddd'); }
    if (A && A.forma === 'lanca') { px(13, 0, 1, 14, '#8B5A2B'); px(12, 0, 3, 1, ac); px(13, -1, 1, 2, '#fff'); }
    if (A && A.forma === 'cetro') { px(13, 3, 1, 11, '#8B5A2B'); px(12, 1, 3, 2, ac); px(13, 0, 1, 1, '#fff'); }
    px(1, 8, 2, 5, P.ca); px(1, 9, 1, 3, P.ca);                       // capa
    const pa = quadro ? [3, 2] : [2, 3];
    px(5, 12, 2, pa[0], '#4B5563'); px(9, 12, 2, pa[1], '#4B5563'); px(5, 12 + pa[0], 2, 1, '#1F2937'); px(9, 12 + pa[1], 2, 1, '#1F2937');
    px(4, 8, 8, 4, P.ar); px(7, 8, 2, 4, P.cr); px(4, 11, 8, 1, P.sb); px(3, 8, 1, 3, P.el); px(12, 8, 1, 2, P.el);
    px(4, 2, 8, 5, P.el); px(5, 3, 6, 3, '#20232c'); px(6, 4, 1, 1, P.ol); px(9, 4, 1, 1, P.ol); px(4, 7, 8, 1, P.sb);
    px(5, 1, 6, 1, P.cr); px(7, 0, 2, 1, P.cr);
    if (!A || A.forma === 'espada') { const c = A ? ac : '#E8EEF5'; px(13, 2, 1, 7, c); px(13, 1, 1, 1, '#fff'); px(12, 9, 3, 1, '#FFC93C'); px(13, 10, 1, 1, '#8B4513'); }
    if (A && A.forma === 'leque') { px(12, 6, 4, 1, ac); px(12, 5, 3, 1, ac); px(13, 4, 2, 1, ac); px(13, 7, 1, 3, '#8B4513'); }
    HCACHE[k] = cv2; return cv2;
  }
  function heroiCanvas(tam, quadro) {
    const e = INV().equip, c = document.createElement('canvas'); c.width = tam; c.height = tam;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(heroiSprite(e.skin || 'aco', e.arma, quadro || 0), 0, 0, tam, tam); return c;
  }
  const heroiPos = () => { const hp = INV().heroi_pos; return hp && Number.isInteger(hp.c) ? hp : { c: 0, l: 3 }; };
  function heroiFicha() {
    const nv = (S.perfil && S.perfil.nivel) || 1, a = INV().equip.arma, f = a && ITENS[a] ? ITENS[a].forma : 'espada';
    const rng = f === 'arco' ? 4 : f === 'cetro' ? 3 : f === 'lanca' ? 2 : 1;
    const hab = f === 'arco' ? 'flecha' : f === 'cetro' ? (a === 'cetro_lotus' ? 'cura' : 'orbe') : f === 'leque' ? 'salto' : 'golpe';
    return { nome: nomeHeroi(), hp: 560 + 70 * nv, atk: 42 + 6 * nv, as: f === 'arco' ? .9 : .8, rng, hab };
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
    ctx.drawImage(heroiSprite(e.skin || 'aco', e.arma, q), x - tam / 2, y - tam / 2 - (q ? 1 : 0), tam, tam);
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
      <p class="sin"><b style="color:${cla.cor}">${u.cla}:</b> ${cla.ef[0]} com 2 · ${cla.ef[1]} com 4<br><b style="color:${cl.cor}">${u.cl}:</b> ${cl.ef[0]} com 2 · ${cl.ef[1]} com 4</p></div>`);
    return box;
  }
  function fichaItem(id) {
    const it = ITENS[id], r = RAR[it.rar], box = document.createElement('div'); box.className = 'jg-ficha';
    const fig = document.createElement('div'); fig.className = 'jg-ficha-fig'; fig.style.setProperty('--k', r.c);
    fig.appendChild(previaItem(id, 96)); box.appendChild(fig);
    const nv = (INV().itens[id] || {}).nv || 1;
    const efeito = it.tipo === 'arma' ? textoBonus(id, nv) : it.tipo === 'skin' ? 'Novo visual para o seu Herói (só aparência)' : it.tipo === 'titulo' ? 'Título exibido embaixo do nome do Herói e no painel (só aparência)' : 'Aura em volta do seu Herói' + (it.premium ? ', com efeito especial' : '') + ' (só aparência)';
    box.insertAdjacentHTML('beforeend', `<div class="jg-ficha-t"><h3>${esc(it.tipo === 'arma' ? nomeArma(id) : it.nome)}</h3><p class="tags"><span style="--k:${r.c}">${r.n}</span><span>${({ arma: 'Arma', skin: 'Visual', aura: 'Aura', titulo: 'Título' })[it.tipo]}</span><span>Nível ${it.req}+</span></p><p class="hab">${efeito}</p>${it.tipo === 'arma' ? `<p class="sin">Armas sobem até o nível ${ARMA_NV_MAX}: cada nível deixa o efeito 3% mais forte. Armas raras ou melhores ganham nome próprio no nível 50.</p>` : ''}</div>`);
    return box;
  }
  function previaItem(id, tam) {
    const it = ITENS[id], e = INV().equip;
    const skin = it.tipo === 'skin' ? id : (e.skin || 'aco'), arma = it.tipo === 'arma' ? id : e.arma;
    const w = document.createElement('div'); w.className = 'jg-prev'; w.style.width = w.style.height = tam + 'px';
    if (it.tipo === 'aura') { w.classList.add('com-aura', 'est-' + (it.est || 'anel')); w.style.setProperty('--a', it.a); w.style.setProperty('--a2', it.a2); }
    const c = document.createElement('canvas'); c.width = c.height = tam; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(heroiSprite(skin, arma, 0), 0, 0, tam, tam);
    w.appendChild(c); return w;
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
    el.innerHTML = `<div class="obj-a"><span class="obj-k">🎯 Objetivo</span><b>Vença a Fase ${p.fase}: ${INIMIGOS[(p.fase - 1) % INIMIGOS.length]}</b><small>${tema.n} · ${ini.length} inimigo${ini.length > 1 ? 's' : ''} · prêmio +${premio} 🪙</small><div class="obj-forca"><span>Seu poder <b>${Math.round(meu)}</b></span><span>Inimigos <b>${Math.round(deles)}</b></span><span class="dif" style="--k:${dif[1]}">${dif[0]}</span></div>${perdas(p.fase) ? `<small style="color:#9fe8c4">Inimigos ${perdas(p.fase) * 10}% mais fracos por causa das derrotas nesta fase.</small>` : ''}</div>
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
  function aplicarInv(j) { setTimeout(avisarPainel, 0); if (j.inventario) S.perfil.inventario = j.inventario; if (j.ouro != null) { S.ouro = j.ouro; S.perfil.ouro = j.ouro; } if (j.diario) S.perfil.diario = j.diario; Object.keys(HCACHE).forEach((k) => delete HCACHE[k]); topo(); heroiPainel(); lojaItens(); objetivo(); diarias(); }
  function heroiPainel() {
    const box = $('#jg-heroi-p'); if (!box || !S.perfil) return;
    const I = INV(), e = I.equip, cores = auraCores();
    const meus = (tipo) => Object.keys(I.itens || {}).filter((id) => ITENS[id] && ITENS[id].tipo === tipo);
    box.innerHTML = `<div class="jg-vest">
      <div class="jg-vest-fig"><div class="jg-prev grande${cores ? ' com-aura est-' + cores[2] : ''}" id="jg-heroi-fig" ${cores ? `style="--a:${cores[0]};--a2:${cores[1]}"` : ''}></div>
        <h3 id="jg-hnome">${esc(nomeHeroi())}</h3>${tituloHeroi() ? `<p class="jg-titulo">« ${esc(tituloHeroi())} »</p>` : ''}<button class="jg-btn sec" id="jg-hrenomear">✏️ Mudar nome do Herói</button>
        <p class="jg-vest-b">${e.arma ? `<b>${esc(nomeArma(e.arma))}</b> Nv ${(I.itens[e.arma] || {}).nv || 1}<br>${textoBonus(e.arma, (I.itens[e.arma] || {}).nv || 1)} para todo o time` : 'Sem arma. Compre uma na Loja de itens: o bônus vale para o time inteiro.'}</p></div>
      <div class="jg-vest-l">
        <h4>⚔️ Armas</h4><div class="jg-inv">${meus('arma').map((id) => cartaoInv(id, e.arma === id)).join('') || '<p class="vazio">Nenhuma arma ainda.</p>'}</div>
        <h4>🎽 Visuais</h4><div class="jg-inv">${meus('skin').map((id) => cartaoInv(id, e.skin === id)).join('')}</div>
        <h4>✨ Auras</h4><div class="jg-inv">${meus('aura').map((id) => cartaoInv(id, e.aura === id)).join('') || '<p class="vazio">Nenhuma aura ainda.</p>'}</div>${e.aura ? '<button class="jg-btn sec mini" data-tirar="aura" style="margin-top:8px">Tirar aura</button>' : ''}
        <h4>🏷️ Títulos</h4><div class="jg-inv">${meus('titulo').map((id) => cartaoInv(id, e.titulo === id)).join('') || '<p class="vazio">Nenhum título ainda. Compre na Loja de itens.</p>'}</div>${e.titulo ? '<button class="jg-btn sec mini" data-tirar="titulo" style="margin-top:8px">Tirar título</button>' : ''}
      </div></div>`;
    $('#jg-heroi-fig').appendChild(heroiCanvas(150));
    $('#jg-hrenomear').onclick = renomearHeroi;
    box.querySelectorAll('.jg-inv-c').forEach((c) => { if (ITENS[c.dataset.id].tipo !== 'titulo') c.insertBefore(previaItem(c.dataset.id, 56), c.firstChild); else c.insertAdjacentHTML('afterbegin', '<span class="jg-tit-ic">🏷️</span>'); });
    box.querySelectorAll('[data-eq]').forEach((b) => b.onclick = async () => { try { aplicarInv(await api('equipar', { slot: ITENS[b.dataset.eq].tipo, id: b.dataset.eq })); toast('Equipado!'); } catch (x) { toast(x.message); } });
    box.querySelectorAll('[data-tirar]').forEach((b) => b.onclick = async () => { try { aplicarInv(await api('equipar', { slot: b.dataset.tirar, id: null })); } catch (x) { toast(x.message); } });
    box.querySelectorAll('[data-up]').forEach((b) => b.onclick = () => melhorar(b.dataset.up));
    box.querySelectorAll('[data-nome]').forEach((b) => b.onclick = () => renomearArma(b.dataset.nome));
  }
  function cartaoInv(id, eq) {
    const it = ITENS[id], r = RAR[it.rar], nv = (INV().itens[id] || {}).nv || 1;
    const extra = it.tipo === 'arma' ? `<small>Nv ${nv}/${ARMA_NV_MAX} · ${textoBonus(id, nv)}</small>
      ${nv < ARMA_NV_MAX ? `<button class="jg-btn sec mini" data-up="${id}">🔨 Melhorar · ${custoMelhoria(nv)} 🪙</button>` : ''}
      ${nv >= 50 && it.rar !== 'comum' ? `<button class="jg-btn sec mini" data-nome="${id}">✏️ Dar nome</button>` : ''}` : '';
    return `<div class="jg-inv-c${eq ? ' eq' : ''}" data-id="${id}" style="--k:${r.c}"><b>${esc(it.tipo === 'arma' ? nomeArma(id) : it.nome)}</b><span class="rar">${r.n}</span>${extra}${eq ? '<span class="jg-tag ok">Equipado</span>' : `<button class="jg-btn mini" data-eq="${id}">Equipar</button>`}</div>`;
  }
  async function melhorar(id) {
    const nv = (INV().itens[id] || {}).nv || 1, custo = custoMelhoria(nv);
    if (S.ouro < custo) return toast('Ouro insuficiente.');
    const ok = await confirmar(`<div class="jg-q"><h3>Melhorar ${esc(nomeArma(id))}?</h3><p>Nv ${nv} → <b>Nv ${nv + 1}</b></p><p>${textoBonus(id, nv)}<br>→ <b>${textoBonus(id, nv + 1)}</b></p><p class="custo">Custa ${custo} 🪙 · você tem ${S.ouro} 🪙</p></div>`, `Melhorar · ${custo} 🪙`, 'Cancelar');
    if (!ok) return;
    try { aplicarInv(await api('melhorar', { id })); toast('Arma melhorada!'); } catch (e) { toast(e.message); }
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
    const I = INV(), nv = S.perfil.nivel;
    const sec = (tipo, titulo) => `<h4>${titulo}</h4><div class="jg-li">${Object.keys(ITENS).filter((id) => ITENS[id].tipo === tipo && ITENS[id].preco > 0).sort((a, b) => ITENS[a].req - ITENS[b].req || ITENS[a].preco - ITENS[b].preco).map((id) => {
      const it = ITENS[id], r = RAR[it.rar], tem = !!I.itens[id], trava = nv < it.req;
      return `<div class="jg-li-c${tem ? ' tem' : ''}${trava ? ' trava' : ''}" data-id="${id}" style="--k:${r.c}"><b>${it.nome}</b><span class="rar">${r.n}</span><small>${it.tipo === 'arma' ? it.d : it.tipo === 'skin' ? 'Visual do Herói' : it.tipo === 'titulo' ? '« ' + it.nome + ' »' : it.premium ? '✦ Premium · efeito ' + ({ duplo: 'anel duplo', petalas: 'pétalas', chamas: 'chamas subindo', arcoiris: 'arco-íris com estrelas', coroa: 'coroa flutuante' })[it.est] : 'Aura do Herói'}</small>${tem ? '<span class="jg-tag ok">Você tem</span>' : trava ? `<span class="jg-tag">🔒 Nível ${it.req}</span>` : `<button class="jg-btn mini" data-buy="${id}">${it.preco} 🪙</button>`}</div>`;
    }).join('')}</div>`;
    box.innerHTML = `<p class="jg-li-i">Seu nível: <b>${nv}</b> · Ouro: <b>${S.ouro} 🪙</b>. Itens novos liberam conforme você sobe de nível vendendo.</p>${sec('arma', '⚔️ Armas (bônus para o time todo)')}${sec('aura', '✨ Auras (as premium têm efeitos especiais)')}${sec('skin', '🎽 Visuais do Herói')}${sec('titulo', '🏷️ Títulos (aparecem no seu Herói e no painel)')}`;
    box.querySelectorAll('.jg-li-c').forEach((c) => { const it0 = ITENS[c.dataset.id]; if (it0.premium) c.classList.add('premium'); if (it0.tipo === 'titulo') c.insertAdjacentHTML('afterbegin', '<span class="jg-tit-ic">🏷️</span>'); else c.insertBefore(previaItem(c.dataset.id, 56), c.firstChild); c.onclick = (e) => { if (!e.target.closest('[data-buy]')) verItem(c.dataset.id); }; });
    box.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => comprarItem(b.dataset.buy));
  }
  function verItem(id) { confirmar(fichaItem(id), 'Fechar', 'Voltar'); }
  async function comprarItem(id) {
    const it = ITENS[id];
    if (S.ouro < it.preco) return toast(`Ouro insuficiente: precisa de ${it.preco} 🪙.`);
    const w = fichaItem(id); w.insertAdjacentHTML('beforeend', `<p class="jg-q-p">Comprar <b>${it.nome}</b> por <b>${it.preco} 🪙</b>? Você tem ${S.ouro} 🪙.</p>`);
    if (!(await confirmar(w, `Sim, comprar · ${it.preco} 🪙`, 'Não'))) return;
    try { aplicarInv(await api('comprar_item', { id })); toast(`${it.nome} comprado e equipado!`); } catch (e) { toast(e.message); }
  }

  // ---------- painel de administrador do jogo (só aparece para a conta ADMIN; o servidor também confere) ----------
  async function recarregarJogo(msg) {
    try { const j = await api('sync'); aplicarPerfil(j.perfil); S.hist = j.historico || []; S.tipos = j.missoes || []; lojaNova(); atualizarTudo(); painelAdmin(); avisarPainel(); if (msg) toast(msg); }
    catch (e) { toast(e.message); }
  }
  async function adm(acao, extra, msg) { try { await api(acao, extra || {}); await recarregarJogo(msg); } catch (e) { toast(e.message); } }
  function painelAdmin() {
    const box = $('#jg-admjogo'); if (!box || S.uid !== ADMIN || !S.perfil) return;
    const p = S.perfil;
    const opcoes = Object.keys(ITENS).map((id) => `<option value="${id}">${({ arma: '⚔️', skin: '🎽', aura: '✨', titulo: '🏷️' })[ITENS[id].tipo]} ${esc(ITENS[id].nome)} (${RAR[ITENS[id].rar].n})</option>`).join('');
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
      try { localStorage.removeItem(chaveLoja()); Object.keys(localStorage).filter((k) => k.startsWith('jg_perdas_' + S.uid)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ok */ }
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
    resumo: () => (_resumo = _resumo || api('sync').then((j) => { if (!S.perfil) S.perfil = j.perfil; return j.perfil; }).catch(() => { _resumo = null; return null; })),
    heroi: (tam) => heroiCanvas(tam), aura: () => auraCores(), nomeHeroi: () => nomeHeroi(), titulo: () => tituloHeroi(), perfil: () => S.perfil,
    mini: (id, tam) => (U[id] ? miniatura(id, tam) : null),
    nome: (id) => (U[id] ? U[id].nome : '') };
})();
