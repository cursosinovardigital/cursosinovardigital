/* InfynixHub · páginas criadas pelo produtor (venda, captura, obrigado)
   InfxPagina.html(pagina) devolve o HTML completo do corpo; InfxPagina.ligar(raiz, pagina, sb) liga contador e formulário.
   InfxPagina.modelo(tipo, produto) devolve os blocos iniciais de cada modelo. */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const br = (s) => esc(s).replace(/\n/g, '<br>');
  const url = (u) => { u = String(u || '').trim(); return /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(u) ? u : (u ? 'https://' + u : '#'); };
  const din = (v) => { const n = Number(String(v ?? '').replace(/\./g, '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : esc(v); };
  const ytId = (u) => { const m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : ''; };
  const vimeoId = (u) => { const m = String(u || '').match(/vimeo\.com\/(?:video\/)?(\d+)/); return m ? m[1] : ''; };

  const TIPOS = {
    hero: 'Topo (título e botão)', video: 'Vídeo', beneficios: 'Benefícios', texto: 'Texto e imagem', depoimentos: 'Depoimentos',
    oferta: 'Oferta e preço', garantia: 'Garantia', contador: 'Contador regressivo', faq: 'Perguntas frequentes', captura: 'Formulário de contato', cta: 'Chamada final', bonus: 'Bônus', autor: 'Quem sou eu',
  };

  function linkCompra(p, b) {
    if (b && b.link) return url(b.link);
    if (!p.produto_id) return '#';
    let l = '/pay.html?id=' + encodeURIComponent(p.produto_id);
    try { const q = new URLSearchParams(location.search); ['ref', 'src', 'sck', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => { const v = (k === 'ref' && p.ref) || q.get(k); if (v) l += '&' + k + '=' + encodeURIComponent(v); }); } catch (e) {}
    return l;
  }
  const botao = (txt, href, cls) => txt ? `<a class="ip-bt ${cls || ''}" href="${esc(href)}">${esc(txt)}</a>` : '';

  const R = {
    hero: (b, p) => `<section class="ip-hero${b.img ? ' com-img' : ''}"><div class="ip-in">
      <div class="ip-hero-tx">${b.selo ? `<span class="ip-selo">${esc(b.selo)}</span>` : ''}<h1>${br(b.titulo)}</h1>${b.sub ? `<p class="ip-lead">${br(b.sub)}</p>` : ''}${botao(b.botao, linkCompra(p, b))}</div>
      ${b.img ? `<div class="ip-hero-img"><img src="${esc(url(b.img))}" alt=""></div>` : ''}</div></section>`,
    video: (b) => { const y = ytId(b.url), v = vimeoId(b.url); const src = y ? `https://www.youtube-nocookie.com/embed/${y}?rel=0` : v ? `https://player.vimeo.com/video/${v}` : ''; return src ? `<section class="ip-sec"><div class="ip-in ip-estreito">${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}<div class="ip-video"><iframe src="${src}" title="Vídeo" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div></div></section>` : ''; },
    beneficios: (b) => `<section class="ip-sec"><div class="ip-in">${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}<div class="ip-grade dois">${(b.itens || []).filter(Boolean).map((i) => `<div class="ip-card"><span class="ip-ok">✓</span><p>${br(i)}</p></div>`).join('')}</div></div></section>`,
    texto: (b) => `<section class="ip-sec"><div class="ip-in ip-duas${b.img ? '' : ' so-texto'}">${b.img ? `<img class="ip-foto" src="${esc(url(b.img))}" alt="">` : ''}<div>${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}<p class="ip-corpo">${br(b.texto)}</p></div></div></section>`,
    autor: (b) => `<section class="ip-sec"><div class="ip-in ip-duas${b.img ? '' : ' so-texto'}">${b.img ? `<img class="ip-foto redonda" src="${esc(url(b.img))}" alt="">` : ''}<div><span class="ip-selo">${esc(b.selo || 'Quem vai te ensinar')}</span><h2>${esc(b.nome)}</h2><p class="ip-corpo">${br(b.texto)}</p></div></div></section>`,
    depoimentos: (b) => `<section class="ip-sec ip-alt"><div class="ip-in">${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}<div class="ip-grade">${(b.itens || []).filter((i) => i && i.texto).map((i) => `<figure class="ip-card ip-dep"><div class="ip-estrelas">★★★★★</div><blockquote>${br(i.texto)}</blockquote><figcaption>${i.foto ? `<img src="${esc(url(i.foto))}" alt="">` : `<span class="ip-ini">${esc((i.nome || '?').trim().charAt(0).toUpperCase())}</span>`}<b>${esc(i.nome)}</b></figcaption></figure>`).join('')}</div></div></section>`,
    bonus: (b) => `<section class="ip-sec"><div class="ip-in">${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}<div class="ip-grade">${(b.itens || []).filter((i) => i && i.nome).map((i, k) => `<div class="ip-card ip-bonus"><span class="ip-selo">Bônus ${k + 1}</span><b>${esc(i.nome)}</b>${i.texto ? `<p>${br(i.texto)}</p>` : ''}${i.valor ? `<small>Vale ${din(i.valor)}</small>` : ''}</div>`).join('')}</div></div></section>`,
    oferta: (b, p) => `<section class="ip-sec" id="oferta"><div class="ip-in ip-estreito"><div class="ip-oferta">${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}
      ${(b.itens || []).filter(Boolean).length ? `<ul>${(b.itens || []).filter(Boolean).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      ${b.de ? `<div class="ip-de">De <s>${din(b.de)}</s> por</div>` : ''}${b.parcelas ? `<div class="ip-parc">${esc(b.parcelas)}</div>` : ''}<div class="ip-por">${din(b.por)}</div>${b.obs ? `<div class="ip-obs">${esc(b.obs)}</div>` : ''}
      ${botao(b.botao || 'Quero garantir minha vaga', linkCompra(p, b), 'grande')}<div class="ip-seguro">🔒 Compra segura · Pix e cartão</div></div></div></section>`,
    garantia: (b) => `<section class="ip-sec"><div class="ip-in ip-estreito"><div class="ip-garantia"><div class="ip-selo-g"><b>${esc(b.dias || 7)}</b><span>dias</span></div><div><h2>${esc(b.titulo || 'Garantia incondicional')}</h2><p>${br(b.texto)}</p></div></div></div></section>`,
    contador: (b) => `<section class="ip-sec ip-faixa"><div class="ip-in"><b>${esc(b.titulo || 'A oferta termina em')}</b><div class="ip-cont" data-fim="${esc(b.fim || '')}" data-min="${esc(b.minutos || '')}"><span><b>00</b>dias</span><span><b>00</b>horas</span><span><b>00</b>min</span><span><b>00</b>seg</span></div></div></section>`,
    faq: (b) => `<section class="ip-sec"><div class="ip-in ip-estreito">${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}${(b.itens || []).filter((i) => i && i.p).map((i) => `<details class="ip-faq"><summary>${esc(i.p)}</summary><p>${br(i.r)}</p></details>`).join('')}</div></section>`,
    captura: (b) => `<section class="ip-sec" id="contato"><div class="ip-in ip-estreito"><form class="ip-form" data-ok="${esc(b.obrigado || 'Pronto! Seu contato foi enviado.')}" data-ir="${esc(b.redirecionar || '')}">${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}${b.sub ? `<p>${br(b.sub)}</p>` : ''}
      <input name="nome" placeholder="Seu nome" maxlength="120" autocomplete="name" required><input name="email" type="email" placeholder="Seu melhor e-mail" maxlength="160" autocomplete="email" required>${b.telefone ? '<input name="telefone" type="tel" placeholder="WhatsApp com DDD" maxlength="30" autocomplete="tel">' : ''}
      <button class="ip-bt grande" type="submit">${esc(b.botao || 'Quero receber')}</button><small class="ip-msg" role="status"></small><small class="ip-priv">Seus dados ficam só com o criador desta página. Nada de spam.</small></form></div></section>`,
    cta: (b, p) => `<section class="ip-sec ip-final"><div class="ip-in ip-estreito"><h2>${br(b.titulo)}</h2>${b.sub ? `<p class="ip-lead">${br(b.sub)}</p>` : ''}${botao(b.botao, linkCompra(p, b), 'grande')}</div></section>`,
  };

  function css(t) {
    t = t || {};
    const cor = /^#[0-9a-f]{6}$/i.test(t.cor || '') ? t.cor : '#FF5A1F';
    const claro = t.fundo === 'claro';
    const fonte = t.fonte === 'classica' ? "'Playfair Display',Georgia,serif" : t.fonte === 'impacto' ? "'Anton',Impact,sans-serif" : "'Inter Tight',system-ui,sans-serif";
    return `:root{--c:${cor};--bg:${claro ? '#ffffff' : '#0a0a0c'};--s1:${claro ? '#f5f5f7' : '#141418'};--ln:${claro ? '#e6e6ea' : '#25252b'};--tx:${claro ? '#111114' : '#f6f6f8'};--mt:${claro ? '#55555f' : '#a3a3ad'};--ft:${fonte}}`;
  }

  function html(p) {
    const d = p.dados || {};
    const corpo = (d.blocos || []).map((b) => { try { return R[b.t] ? R[b.t](b, p) : ''; } catch (e) { return ''; } }).join('');
    const rodape = `<footer class="ip-rod"><div class="ip-in">${esc(d.rodape || p.titulo || '')}${d.rodape_link === false ? '' : ' · <a href="https://infynixhub.com.br/" target="_blank" rel="noopener">Feito com InfynixHub</a>'}</div></footer>`;
    return `<style>${css(d.tema)}</style>${corpo}${rodape}`;
  }

  function ligar(raiz, p, sb) {
    raiz.querySelectorAll('.ip-cont').forEach((el) => {
      let fim = Date.parse(el.dataset.fim || '');
      const min = Number(el.dataset.min);
      if (!fim && min > 0) { const k = 'ip_cont_' + (p.slug || 'x'); let ini = 0; try { ini = Number(localStorage.getItem(k)) || 0; if (!ini) { ini = Date.now(); localStorage.setItem(k, String(ini)); } } catch (e) { ini = Date.now(); } fim = ini + min * 60000; }
      if (!fim) { el.closest('.ip-sec').remove(); return; }
      const v = el.querySelectorAll('b');
      const tick = () => { let s = Math.max(0, Math.floor((fim - Date.now()) / 1000)); const n = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]; n.forEach((x, i) => { v[i].textContent = String(x).padStart(2, '0'); }); if (s <= 0) clearInterval(t); };
      tick(); const t = setInterval(tick, 1000);
    });
    raiz.querySelectorAll('.ip-form').forEach((f) => f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = f.querySelector('.ip-msg'), bt = f.querySelector('button');
      if (!sb || !p.id) { msg.textContent = 'Prévia: no ar, o contato vai para a sua lista.'; return; }
      bt.disabled = true; msg.textContent = 'Enviando...';
      const fd = new FormData(f);
      const { error } = await sb.from('paginas_leads').insert({ pagina_id: p.id, nome: String(fd.get('nome') || '').trim().slice(0, 120), email: String(fd.get('email') || '').trim().toLowerCase().slice(0, 160), telefone: String(fd.get('telefone') || '').trim().slice(0, 30) || null });
      bt.disabled = false;
      if (error) { msg.textContent = 'Não foi possível enviar agora. Confira o e-mail e tente de novo.'; return; }
      f.reset(); msg.textContent = f.dataset.ok;
      try { if (window.fbq) fbq('track', 'Lead'); if (window.gtag) gtag('event', 'generate_lead'); } catch (er) {}
      if (f.dataset.ir) setTimeout(() => { location.href = url(f.dataset.ir); }, 900);
    }));
  }

  function modelo(tipo, prod) {
    const nome = (prod && prod.nome) || 'Seu produto';
    const preco = prod && Number(prod.preco) > 0 ? String(prod.preco).replace('.', ',') : '97';
    const desc = (prod && (prod.descricao_vitrine || prod.descricao)) || 'Explique em uma frase a transformação que o seu produto entrega.';
    // página feita por afiliado: só o que é verdade sobre o produto, com o aviso de comissão
    if (prod && prod.afi) {
      const por = Number(prod.preco || 0).toFixed(2).replace('.', ','), tema = { cor: '#FF5A1F', fundo: 'escuro', fonte: 'moderna' }, rodape = 'Página de afiliado. Ganho comissão pelas compras feitas aqui.';
      if (tipo === 'captura') return { tema, rodape, blocos: [
        { t: 'hero', titulo: nome, sub: desc, botao: 'Quero receber o link', link: '#contato', img: prod.capa_url || '' },
        { t: 'captura', titulo: 'Deixe o seu contato', sub: 'Eu envio o link para você ver o produto por dentro.', botao: 'Enviar', telefone: true, obrigado: 'Recebi o seu contato. Obrigado!' },
      ] };
      return { tema, rodape, blocos: [
        { t: 'hero', titulo: nome, sub: desc, botao: 'Comprar agora', img: prod.capa_url || '' },
        ...(prod.quem ? [{ t: 'texto', titulo: 'Para quem é', texto: prod.quem }] : []),
        { t: 'oferta', titulo: nome, itens: ['Acesso na sua conta depois do pagamento', 'Pagamento por Pix ou cartão', '7 dias para pedir o dinheiro de volta'], de: '', por, parcelas: '', botao: 'Comprar agora' },
        { t: 'faq', titulo: 'Perguntas frequentes', itens: [{ p: 'Como recebo o acesso?', r: 'Depois que o pagamento é confirmado, o acesso fica na sua conta da InfynixHub, no mesmo e-mail da compra.' }, { p: 'Posso pagar no Pix?', r: 'Sim. O pagamento aceita Pix e cartão de crédito.' }, { p: 'E se eu não gostar?', r: 'Você tem 7 dias para pedir o reembolso total.' }] },
        { t: 'cta', titulo: 'Quer começar?', sub: 'O pagamento é feito na InfynixHub, com Pix ou cartão.', botao: 'Comprar agora' },
      ] };
    }
    if (tipo === 'captura') return { tema: { cor: '#FF5A1F', fundo: 'escuro', fonte: 'moderna' }, blocos: [
      { t: 'hero', selo: 'Material gratuito', titulo: 'Baixe grátis: o guia de ' + nome, sub: 'Deixe seu e-mail e receba agora o passo a passo que já ajudou outras pessoas a começar.', botao: 'Quero receber grátis', link: '#contato' },
      { t: 'beneficios', titulo: 'O que você vai receber', itens: ['O passo a passo completo, do zero', 'Os erros que mais travam quem está começando', 'Um checklist pronto para aplicar hoje'] },
      { t: 'captura', titulo: 'Receba agora no seu e-mail', sub: 'É grátis. Leva 10 segundos.', botao: 'Quero receber', telefone: true, obrigado: 'Pronto! Confira seu e-mail.' },
    ] };
    if (tipo === 'obrigado') return { tema: { cor: '#2FD27A', fundo: 'escuro', fonte: 'moderna' }, blocos: [
      { t: 'hero', selo: 'Compra confirmada', titulo: 'Parabéns! Seu acesso está liberado.', sub: 'Enviamos os dados de acesso para o seu e-mail. Se não encontrar, olhe também a caixa de spam e as promoções.', botao: 'Acessar minha área', link: '/aluno.html' },
      { t: 'texto', titulo: 'Próximos passos', texto: '1. Abra o e-mail que enviamos.\n2. Entre na sua área de membros.\n3. Comece pela primeira aula hoje mesmo.' },
      { t: 'cta', titulo: 'Ficou com alguma dúvida?', sub: 'Fale com o suporte e responderemos o quanto antes.', botao: 'Falar com o suporte', link: 'mailto:' + ((prod && prod.email_suporte) || '') },
    ] };
    return { tema: { cor: '#FF5A1F', fundo: 'escuro', fonte: 'moderna' }, blocos: [
      { t: 'hero', selo: 'Inscrições abertas', titulo: nome, sub: desc, botao: 'Quero começar agora', img: (prod && prod.capa_url) || '' },
      { t: 'video', titulo: 'Assista antes de decidir', url: '' },
      { t: 'beneficios', titulo: 'O que você vai conquistar', itens: ['Um método claro, passo a passo', 'Acesso imediato pelo celular ou computador', 'Suporte para tirar suas dúvidas', 'Atualizações sem custo extra'] },
      { t: 'autor', nome: 'Seu nome aqui', texto: 'Conte em poucas linhas quem você é, por que pode ensinar isso e o resultado que já conquistou.', img: '' },
      { t: 'depoimentos', titulo: 'Quem já fez, aprovou', itens: [{ nome: 'Nome do aluno', texto: 'Cole aqui um depoimento real de quem já comprou.' }] },
      { t: 'oferta', titulo: 'Comece hoje', itens: ['Acesso completo a ' + nome, 'Todos os bônus inclusos', 'Garantia de 7 dias'], de: '', por: preco, parcelas: '', botao: 'Quero garantir minha vaga' },
      { t: 'garantia', dias: 7, titulo: 'Risco zero para você', texto: 'Se em até 7 dias você achar que não é para você, devolvemos 100% do valor. Sem perguntas.' },
      { t: 'faq', titulo: 'Perguntas frequentes', itens: [{ p: 'Como recebo o acesso?', r: 'Logo após a confirmação do pagamento, você recebe o acesso no seu e-mail.' }, { p: 'Posso pagar no Pix?', r: 'Sim. Aceitamos Pix e cartão de crédito.' }, { p: 'E se eu não gostar?', r: 'Você tem 7 dias de garantia para pedir o reembolso total.' }] },
      { t: 'cta', titulo: 'A decisão é sua.', sub: 'Daqui a um mês você pode estar no mesmo lugar, ou bem mais perto do seu objetivo.', botao: 'Quero entrar agora' },
    ] };
  }

  function vazio(t) {
    const B = { hero: { titulo: 'Seu título principal', sub: '', botao: 'Quero agora' }, video: { titulo: '', url: '' }, beneficios: { titulo: 'Benefícios', itens: ['Benefício 1', 'Benefício 2', 'Benefício 3'] }, texto: { titulo: 'Título', texto: 'Seu texto aqui.' }, autor: { nome: 'Seu nome', texto: 'Sua história em poucas linhas.' }, depoimentos: { titulo: 'Depoimentos', itens: [{ nome: 'Nome', texto: 'Depoimento real.' }] }, bonus: { titulo: 'Bônus exclusivos', itens: [{ nome: 'Bônus', texto: '', valor: '' }] }, oferta: { titulo: 'Oferta especial', itens: [], de: '', por: '97', botao: 'Comprar agora' }, garantia: { dias: 7, titulo: 'Garantia incondicional', texto: 'Devolvemos 100% do valor em até 7 dias.' }, contador: { titulo: 'A oferta termina em', fim: '', minutos: 15 }, faq: { titulo: 'Perguntas frequentes', itens: [{ p: 'Pergunta', r: 'Resposta' }] }, captura: { titulo: 'Deixe seu contato', botao: 'Enviar', telefone: false }, cta: { titulo: 'Pronto para começar?', botao: 'Quero agora' } };
    return Object.assign({ t }, JSON.parse(JSON.stringify(B[t] || {})));
  }

  window.InfxPagina = { html, ligar, modelo, vazio, TIPOS, esc };
})();
