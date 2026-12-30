// Monta o pedido no aparelho e abre o WhatsApp. O site não guarda nada.
document.getElementById('lgpd').onsubmit = (e) => {
  e.preventDefault();
  const c = (i) => document.getElementById(i);
  let ruim;
  for (const i of ['nome', 'tipo']) {
    const f = !c(i).value.trim();
    c(i).setAttribute('aria-invalid', f);
    c('e-' + i).hidden = !f;
    if (f && !ruim) ruim = c(i);
  }
  if (ruim) {
    ruim.focus();
    return;
  }
  const d = c('det').value.trim();
  window.open(
    'https://wa.me/556285918716?text=' +
      encodeURIComponent(
        `Pedido sobre meus dados (LGPD)\nNome: ${c('nome').value.trim()}\nPedido: ${c('tipo').value}` + (d ? `\nDetalhes: ${d}` : ''),
      ),
    '_blank',
    'noopener',
  );
};
