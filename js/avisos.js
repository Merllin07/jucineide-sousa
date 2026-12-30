// AVISO DE COOKIES E SCRIPTS DE MEDIÇÃO
// Vazio = o site não carrega nenhum rastreador. Se um dia for usar, cole o código aqui.
// Mesmo com o código, nada carrega antes de a pessoa aceitar.
const GOOGLE_ANALYTICS = ''; // ex.: 'G-XXXXXXXXXX'  (contar visitas)
const META_PIXEL = ''; // ex.: '1234567890'    (propaganda no Instagram e Facebook)

(() => {
  const CHAVE = 'aviso-cookies',
    tem = !!(GOOGLE_ANALYTICS || META_PIXEL);
  const ler = () => {
    try {
      return JSON.parse(localStorage.getItem(CHAVE));
    } catch {
      return null;
    }
  };
  const gravar = (v) => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(v));
    } catch {}
  };
  const script = (u) => {
    const s = document.createElement('script');
    s.async = true;
    s.src = u;
    document.head.append(s);
  };
  const rodape = document.querySelector('footer');
  let carregou = false;

  function carregar(v) {
    if (GOOGLE_ANALYTICS && v.medicao) {
      carregou = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        dataLayer.push(arguments);
      };
      gtag('js', new Date());
      gtag('config', GOOGLE_ANALYTICS, { allow_google_signals: false, allow_ad_personalization_signals: false });
      script('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GOOGLE_ANALYTICS));
    }
    if (META_PIXEL && v.propaganda) {
      carregou = true;
      const f = (window.fbq = function () {
        f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments);
      });
      window._fbq = f;
      f.push = f;
      f.loaded = true;
      f.version = '2.0';
      f.queue = [];
      f('init', META_PIXEL);
      f('track', 'PageView');
      script('https://connect.facebook.net/pt_BR/fbevents.js');
    }
  }
  function apagarCookies() {
    const partes = location.hostname.split('.');
    document.cookie
      .split(';')
      .map((c) => c.split('=')[0].trim())
      .filter((n) => /^(_ga|_gid|_gat|_fbp|_fbc)/.test(n))
      .forEach((n) => {
        document.cookie = n + '=;max-age=0;path=/';
        partes.forEach((_, i) => (document.cookie = n + '=;max-age=0;path=/;domain=.' + partes.slice(i).join('.')));
      });
  }

  const css = document.createElement('style');
  css.textContent = `#cookies{position:fixed;z-index:7;left:16px;right:16px;bottom:16px;max-width:560px;margin:auto;padding:18px 20px;background:#fff;color:#43251f;border:1px solid #b87563;border-radius:20px;box-shadow:0 12px 40px #5b302b40;font:400 15px/1.5 Mulish,"Segoe UI",sans-serif}
#cookies p{margin:0 0 12px;max-width:none}#cookies a{color:inherit;text-underline-offset:4px}#cookies .bt{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
#cookies button{min-height:44px;padding:8px 20px;border:1px solid #b87563;border-radius:22px;background:#fbe6de;color:#43251f;font:600 15px/1.2 Mulish,sans-serif;cursor:pointer}#cookies button:hover{background:#f6d5c8}
#cookies fieldset{border:0;padding:0;margin:0 0 12px}#cookies legend{padding:0;font-weight:700}#cookies label{display:flex;gap:10px;align-items:center;min-height:36px}#cookies input{width:20px;height:20px;accent-color:#8a4c41}
@media(max-width:820px){body:has(.dock) #cookies{bottom:calc(74px + env(safe-area-inset-bottom))}}`;
  document.head.append(css);

  function abrir(foco) {
    document.getElementById('cookies')?.remove();
    const v = ler() || {},
      d = document.createElement('section');
    d.id = 'cookies';
    d.setAttribute('aria-label', 'Aviso de cookies');
    d.tabIndex = -1;
    d.innerHTML = tem
      ? `<p>Com a sua permissão, usamos cookies para as finalidades abaixo. Se recusar, o site funciona igual. <a href="privacidade.html#cookies-uso">Saiba mais</a></p>
<fieldset><legend>Escolha o que permitir</legend>${GOOGLE_ANALYTICS ? `<label><input type="checkbox" name="medicao" ${v.medicao ? 'checked' : ''}>Contar visitas (Google Analytics)</label>` : ''}${META_PIXEL ? `<label><input type="checkbox" name="propaganda" ${v.propaganda ? 'checked' : ''}>Propaganda (Instagram e Facebook)</label>` : ''}</fieldset>
<div class="bt"><button type="button" data-c="nao">Recusar tudo</button><button type="button" data-c="sim">Aceitar tudo</button><button type="button" data-c="salvar">Salvar escolha</button></div>`
      : `<p>Este site não usa cookies de propaganda nem de contagem de visitas. Ao clicar em Entendi, só fica guardado neste aparelho que você já viu este aviso. <a href="privacidade.html#cookies-uso">Saiba mais</a></p><div class="bt"><button type="button" data-c="ok">Entendi</button></div>`;
    d.onclick = (e) => {
      const c = e.target.closest('button')?.dataset.c;
      if (!c) return;
      const m = (n) => c === 'sim' || (c === 'salvar' && !!d.querySelector(`[name=${n}]`)?.checked);
      const n = {
        rastreio: tem,
        medicao: tem && m('medicao'),
        propaganda: tem && m('propaganda'),
        data: new Date().toISOString().slice(0, 10),
      };
      gravar(n);
      d.remove();
      document.documentElement.style.scrollPaddingBottom = '';
      if (rodape) rodape.style.paddingBottom = '';
      volta?.focus();
      if (carregou) {
        apagarCookies();
        location.reload();
      } else carregar(n);
    };
    const volta = foco;
    const pular = document.querySelector('.pular');
    pular ? pular.after(d) : document.body.prepend(d);
    document.documentElement.style.scrollPaddingBottom = d.offsetHeight + 100 + 'px';
    if (rodape) rodape.style.paddingBottom = d.offsetHeight + 60 + 'px'; // o aviso não cobre os links do fim
    if (foco) d.focus();
  }

  document.querySelectorAll('[data-rastreio]').forEach((e) => (e.hidden = (e.dataset.rastreio === 'sim') !== tem));
  document.querySelectorAll('[data-cookies]').forEach((b) => (b.onclick = () => abrir(b)));
  // Se os rastreadores forem ligados depois, a pessoa é perguntada de novo
  const s = ler();
  if (s && s.rastreio === tem) carregar(s);
  else abrir();
})();
