/* Categorias do marketplace InfynixHub (tabela public.categorias no Supabase).
   Uso: InfxCat.ligar(supabaseClient, selectCategoria, selectSubcategoria)
        InfxCat.definir(selectCategoria, selectSubcategoria, 'Categoria', 'Sub')  -> Promise
        InfxCat.carregar(supabaseClient) -> Promise<{ principais: [{id,nome,icone,slug,subs:[...]}], porNome: {} }> */
(function () {
  let cache = null;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function carregar(sb) {
    if (cache) return cache;
    cache = sb.from('categorias').select('id,pai_id,nome,slug,icone,ordem,tipos').eq('ativo', true).order('ordem').then(({ data, error }) => {
      if (error || !data) { cache = null; return { principais: [], porNome: {} }; }
      const principais = data.filter((c) => !c.pai_id).map((c) => ({ ...c, subs: [] }));
      const porId = {}; principais.forEach((c) => { porId[c.id] = c; });
      data.filter((c) => c.pai_id && porId[c.pai_id]).forEach((s) => porId[s.pai_id].subs.push(s));
      const porNome = {}; principais.forEach((c) => { porNome[c.nome] = c; });
      return { principais, porNome };
    });
    return cache;
  }

  function opcoesSub(selSub, cat, valor) {
    if (!selSub) return;
    const subs = cat ? cat.subs.map((s) => s.nome) : [];
    if (valor && !subs.includes(valor)) subs.unshift(valor);
    selSub.innerHTML = '<option value="">' + (cat ? 'Selecione (opcional)' : 'Escolha a categoria primeiro') + '</option>' +
      subs.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    selSub.disabled = !cat && !valor;
    selSub.value = valor || '';
  }

  // tipo (opcional): mostra só as categorias que servem para esse tipo de produto (coluna tipos; vazia = serve para todos)
  const normTipo = (t) => (t === 'encapsulado' ? 'fisico' : t);
  const serve = (c, tipo) => { tipo = normTipo(tipo); return !tipo || !c.tipos || !c.tipos.length || c.tipos.includes(tipo); };
  async function definir(selCat, selSub, valorCat, valorSub, tipo) {
    const sb = selCat._infxSb;
    const d0 = await carregar(sb);
    if (tipo === undefined && selCat._infxTipo) tipo = selCat._infxTipo.value;
    const d = { principais: d0.principais.filter((c) => serve(c, tipo)), porNome: d0.porNome };
    const nomes = d.principais.map((c) => c.nome);
    let extra = '';
    if (valorCat && !nomes.includes(valorCat)) extra = `<option value="${esc(valorCat)}">${esc(valorCat)}</option>`;
    selCat.innerHTML = '<option value="">Selecione uma categoria</option>' + extra +
      d.principais.map((c) => `<option value="${esc(c.nome)}">${esc((c.icone ? c.icone + '  ' : '') + c.nome)}</option>`).join('');
    selCat.value = valorCat || '';
    opcoesSub(selSub, d.porNome[valorCat], valorSub);
  }

  function ligar(sb, selCat, selSub, selTipo) {
    if (!selCat) return;
    selCat._infxSb = sb;
    if (selTipo && !selTipo._infxLigado) {
      selTipo._infxLigado = true; selCat._infxTipo = selTipo;
      selTipo.addEventListener('change', async () => {
        const d = await carregar(sb), atual = d.porNome[selCat.value];
        const manter = atual && serve(atual, selTipo.value);
        definir(selCat, selSub, manter ? selCat.value : '', manter && selSub ? selSub.value : '', selTipo.value);
      });
    }
    if (!selCat._infxLigado) {
      selCat._infxLigado = true;
      selCat.addEventListener('change', async () => { const d = await carregar(sb); opcoesSub(selSub, d.porNome[selCat.value], ''); });
    }
    if (selCat.options.length <= 1) definir(selCat, selSub, selCat.value, selSub ? selSub.value : '');
  }

  window.InfxCat = { carregar, ligar, definir };
})();
