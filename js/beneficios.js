// Botões pequenos que abrem os benefícios de cada procedimento
document.querySelectorAll('.mini button').forEach(
  (b) =>
    (b.onclick = () => {
      const v = b.getAttribute('aria-expanded') != 'true';
      b.setAttribute('aria-expanded', v);
      document.getElementById(b.getAttribute('aria-controls')).hidden = !v;
    }),
);
