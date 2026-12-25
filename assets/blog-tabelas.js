// Copia o título de cada coluna para as células, para as tabelas virarem cartões no celular.
document.querySelectorAll('.tabela').forEach(function (t) {
  var h = Array.prototype.map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
  t.querySelectorAll('tbody tr').forEach(function (tr) {
    Array.prototype.forEach.call(tr.children, function (td, i) { if (h[i]) td.setAttribute('data-label', h[i]); });
  });
});
