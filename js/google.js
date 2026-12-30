// PERFIL DA EMPRESA NO GOOGLE
// Quando o perfil estiver verificado, cole os dois links entre as aspas. Vazio = não aparece no site.
const GOOGLE_PERFIL = ''; // botão "Compartilhar" do perfil no Google Maps
const GOOGLE_AVALIAR = ''; // "Pedir avaliações" no painel do perfil

for (const [nome, link] of [
  ['perfil', GOOGLE_PERFIL],
  ['avaliar', GOOGLE_AVALIAR],
]) {
  const a = document.querySelector(`[data-g="${nome}"]`);
  a.hidden = !link;
  if (link) {
    a.href = link;
    a.target = '_blank';
    a.rel = 'noopener';
    document.getElementById('google').hidden = false;
  }
}
