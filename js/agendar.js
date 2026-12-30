{
  // Coloque aqui o WhatsApp com 55 + DDD + número, só números. Ex.: '5511999998888'
  const WHATSAPP = '556285918716';
  const $ = (i) => document.getElementById(i);
  const R = [
    ['Rosto', 'no rosto', 150, 50, 34, 36],
    ['Pescoço e ombros', 'no pescoço e nos ombros', 150, 112, 72, 26],
    ['Costas', 'nas costas', 150, 162, 48, 40],
    ['Lombar', 'na lombar', 150, 226, 46, 24],
    ['Braços', 'nos braços', 0, 0, 0, 0],
    ['Pernas', 'nas pernas', 150, 356, 62, 58],
    ['Corpo todo', 'no corpo todo', 150, 210, 130, 230],
  ];
  let s = { r: [0], m: 0 };
  // marca ou desmarca; 'Corpo todo' vale por todas
  const marca = (q) => {
    s.r = s.r.includes(q) ? s.r.filter((x) => x != q) : q == 6 ? [6] : [...s.r.filter((x) => x != 6), q].sort();
  };
  $('reg').innerHTML = R.map((z, i) => `<button type="button" data-r="${i}">${z[0]}</button>`).join('');
  $('sexo').innerHTML = ['Feminino', 'Masculino'].map((z, i) => `<button type="button" data-m="${i}">${z}</button>`).join('');
  $('av').innerHTML = [
    'Uso de ácidos, retinoides ou isotretinoína',
    'Pele irritada, ferida ou queimada de sol',
    'Alergia a cosméticos, cremes ou óleos',
    'Procedimento estético ou cirurgia recente',
    'Gravidez ou pós-parto',
    'Trombose, varizes ou problema do coração',
    'Diabetes ou câncer, em tratamento ou no passado',
    'Febre, infecção, tratamento de saúde ou remédio de uso contínuo, como os que afinam o sangue',
  ]
    .map((t) => `<li><svg viewBox="-90 -380 180 384" aria-hidden="true"><use href="#slim"/></svg>${t}</li>`)
    .join('');
  const text = () => 'Olá, Juh! Quero marcar um horário.';
  function draw() {
    corpo(s.r, s.m);
    document.querySelectorAll('#sexo button').forEach((e) => e.setAttribute('aria-pressed', e.dataset.m == s.m));
    document.querySelectorAll('#reg button').forEach((e) => e.setAttribute('aria-pressed', s.r.includes(+e.dataset.r)));

    $('msg').textContent = text();
    document.querySelectorAll('.wa').forEach((e) => (e.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text())));
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-r],[data-m]');
    if (!t) return;
    if (t.dataset.m) s.m = +t.dataset.m;
    else marca(+t.dataset.r);
    $('st').textContent = note;
    draw();
  });

  const note = WHATSAPP ? '' : 'Número ainda não cadastrado: por enquanto, o WhatsApp abre para você escolher o contato.';
  $('st').textContent = note;
  // atalhos internos rolam até a parte certa em qualquer navegador
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'),
      d = a && document.querySelector(a.hash);
    if (!d) return;
    e.preventDefault();
    d.scrollIntoView();
    if (!d.hasAttribute('tabindex')) d.tabIndex = -1;
    d.focus({ preventScroll: true });
    try {
      history.replaceState(null, '', a.hash);
    } catch {}
  });
  $('cp1').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text());
      $('st').textContent = 'Mensagem copiada.';
    } catch {
      getSelection().selectAllChildren($('msg'));
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {}
      $('st').textContent = ok ? 'Mensagem copiada.' : 'Texto selecionado. Agora é só copiar.';
    }
  });
  if (WHATSAPP) {
    const d = WHATSAPP.slice(2);
    $('tel').textContent = `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;
    $('tel').classList.remove('conf');
  }
  corpo.pick = (q) => {
    marca(q);
    $('st').textContent = note;
    draw();
  };
  draw();
}
