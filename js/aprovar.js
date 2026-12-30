// Junta as respostas em uma mensagem e abre o WhatsApp. Nada fica guardado.
document.getElementById('aprova').onsubmit = (e) => {
  e.preventDefault();
  const linhas = [...e.target.querySelectorAll('textarea')]
    .filter((c) => c.value.trim())
    .map((c) => `*${document.querySelector(`label[for="${c.id}"]`).textContent}*\n${c.value.trim()}`);
  const texto = ['Site da Jucineide Sousa', document.getElementById('nota').value, ...linhas].join('\n\n');
  window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
};
