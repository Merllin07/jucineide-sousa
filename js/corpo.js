// Modelo do corpo: 22 ângulos em 3D de cada pessoa, com a luz da massagem na região escolhida
var corpo = (() => {
  const N = 22,
    CO = 6,
    FW = 360,
    FH = 792,
    MW = 120,
    MH = 264,
    cv = document.getElementById('corpo'),
    g = cv.getContext('2d'),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ARQ = ['js/corpo-feminino.js', 'js/corpo-masculino.js'],
    pediu = [];
  const mk = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  // por região: afastamento, largura e altura do movimento, tamanho do toque
  const K = [
    [0.12, 0.1, 0.26, 30],
    [0.23, 0.13, 0.3, 46],
    [0.2, 0.12, 0.36, 50],
    [0.2, 0.15, 0.3, 44],
    [0.42, 0.03, 0.42, 46],
    [0.28, 0.04, 0.42, 48],
    [0.17, 0.07, 0.4, 70],
  ];
  const P = [null, null],
    o = mk(240, 528),
    og = o.getContext('2d');
  let reg = [0],
    mod = 0,
    ant = 0,
    fade = 1,
    sheet = null,
    box = {},
    pos = 6,
    alvo = 2,
    giro = 0,
    T = 0,
    L = 0,
    vis = false,
    af,
    arr = null,
    nasc = 0;
  // baixa as imagens de um modelo, uma vez só
  function carrega(m) {
    if (pediu[m]) return;
    pediu[m] = true;
    const s = document.createElement('script');
    s.src = ARQ[m];
    s.onerror = () => {
      pediu[m] = false;
    };
    s.onload = () =>
      Promise.all(
        CORPO_IMAGENS[m].map((u) => {
          const i = new Image();
          i.src = u;
          return i.decode().then(() => i);
        }),
      ).then((im) => {
        const d = im.slice(1).map((i) => {
          const c = mk(CO * MW, 4 * MH),
            x = c.getContext('2d', { willReadFrequently: true });
          x.drawImage(i, 0, 0);
          return x.getImageData(0, 0, c.width, c.height).data;
        });
        P[m] = { b: im[0], d };
        if (m == mod) {
          if (ant != m && P[ant]) fade = 0;
          luz();
          pede();
        }
      });
    document.head.append(s);
  }
  function luz() {
    const p = P[mod];
    if (!p) return;
    box = {};
    sheet = null;
    if (reg.includes(6)) {
      box[6] = Array.from({ length: N }, () => [32, 8, 88, 256]);
      return;
    }
    if (!reg.length) return;
    const w = CO * MW,
      h = 4 * MH,
      c = mk(w, h),
      x = c.getContext('2d'),
      im = x.createImageData(w, h),
      a = im.data;
    a.fill(255);
    for (let k = 3; k < a.length; k += 4) a[k] = 0;
    for (const q of reg) {
      const B = (box[q] = Array.from({ length: N }, () => [MW, MH, 0, 0])),
        d = p.d[q > 2 ? 1 : 0],
        ch = q % 3;
      for (let y = 0; y < h; y++)
        for (let i = 0; i < w; i++) {
          const k = (y * w + i) * 4,
            v = d[k + ch];
          a[k + 3] = Math.min(255, a[k + 3] + v * 1.25);
          if (v > 90) {
            const b = B[((y / MH) | 0) * CO + ((i / MW) | 0)];
            if (b) {
              const u = i % MW,
                z = y % MH;
              b[0] = Math.min(b[0], u);
              b[1] = Math.min(b[1], z);
              b[2] = Math.max(b[2], u);
              b[3] = Math.max(b[3], z);
            }
          }
        }
    }
    x.putImageData(im, 0, 0);
    sheet = c;
  }
  const cel = (im, n, w, h) => [im, (n % CO) * w, ((n / CO) | 0) * h, w, h];
  function fig(m, f, al) {
    const p = P[m];
    if (!p) return;
    const a = Math.floor(f),
      b = Math.min(N - 1, a + 1),
      k = f - a;
    g.globalAlpha = al;
    g.drawImage(...cel(p.b, a, FW, FH), 0, 0, cv.width, cv.height);
    if (k > 0.02) {
      g.globalAlpha = al * k;
      g.drawImage(...cel(p.b, b, FW, FH), 0, 0, cv.width, cv.height);
    }
    g.globalAlpha = 1;
  }
  function pinta() {
    const dpr = Math.min(devicePixelRatio || 1, 2),
      H = Math.round(cv.clientHeight * dpr),
      W = Math.round((H * FW) / FH);
    if (H && cv.height != H) {
      cv.height = H;
      cv.width = W;
    }
    g.clearRect(0, 0, cv.width, cv.height);
    const f = Math.max(0, Math.min(N - 1, pos + giro)),
      p = P[mod];
    if (!p) {
      if (ant != mod) fig(ant, f, 1);
      return;
    }
    g.save();
    const hw = cv.width / 2,
      hh = cv.height;
    const s = 1 + 0.004 * Math.sin(T * 1.25);
    g.translate(hw, hh);
    g.scale(s, 1 + 0.0025 * Math.sin(T * 1.25));
    g.translate(-hw, -hh);
    if (fade < 1) fig(ant, f, 1 - fade);
    fig(mod, f, fade);
    const n = Math.round(f);
    if (reg.length) {
      const q = T * 1.5,
        on = Math.min(1, (T - nasc) / 0.7),
        cauda = reg.length > 2 ? 2 : 4;
      og.globalCompositeOperation = 'source-over';
      og.clearRect(0, 0, 240, 528);
      og.fillStyle = `rgba(255,232,206,${(reg[0] == 6 ? 0.16 : 0.34) + 0.09 * Math.sin(T * 1.25)})`;
      og.fillRect(0, 0, 240, 528);
      for (const v of reg) {
        const b = box[v] && box[v][n];
        if (!b || b[2] <= b[0]) continue;
        const [x0, y0, x1, y1] = b.map((z) => z * 2),
          w = x1 - x0,
          h = y1 - y0,
          cx = x0 + w / 2,
          cy = y0 + h / 2,
          k = K[v];
        for (const sd of [-1, 1])
          for (let e = cauda; e >= 0; e--) {
            const u = q + v * 0.9 - e * 0.13,
              x = cx + sd * w * (k[0] + k[1] * Math.cos(u)),
              y = cy + h * k[2] * Math.sin(u),
              r = k[3] * (1 - e * 0.1),
              z = og.createRadialGradient(x, y, 0, x, y, r),
              al = e ? 0.17 : 0.8;
            z.addColorStop(0, `rgba(255,250,238,${al})`);
            z.addColorStop(0.4, `rgba(255,226,186,${al * 0.55})`);
            z.addColorStop(1, 'rgba(255,214,180,0)');
            og.fillStyle = z;
            og.fillRect(x - r, y - r, 2 * r, 2 * r);
          }
      }
      og.globalCompositeOperation = 'destination-in';
      sheet ? og.drawImage(...cel(sheet, n, MW, MH), 0, 0, 240, 528) : og.drawImage(...cel(p.b, n, FW, FH), 0, 0, 240, 528);
      g.globalAlpha = fade * on;
      g.drawImage(o, 0, 0, cv.width, cv.height);
    }
    g.restore();
  }
  const parado = () => calm || document.body.classList.contains('still');
  function quadro() {
    af = 0;
    const t = performance.now(),
      d = L ? Math.min(0.05, (t - L) / 1000) : 0;
    L = t;
    if (parado()) {
      fade = 1;
      pos = alvo;
      T = nasc + 1;
      pinta();
      L = 0;
      return;
    }
    T += d;
    fade = Math.min(1, fade + d / 0.8);
    if (!arr) {
      giro *= Math.exp(-d * 0.5);
      const sw = alvo + Math.sin(T * 0.42) * (alvo == 2 ? 2 : 6.5);
      pos += (sw - pos) * (1 - Math.exp(-d * 2.2));
    }
    pinta();
    if (vis) af = requestAnimationFrame(quadro);
    else L = 0;
  }
  function pede() {
    if (!af) af = requestAnimationFrame(quadro);
  }
  new IntersectionObserver((e) => {
    vis = e[0].isIntersecting;
    if (vis) pede();
  }).observe(cv);
  new IntersectionObserver(
    (e, o) => {
      if (e.some((x) => x.isIntersecting)) {
        carrega(mod);
        o.disconnect();
      }
    },
    { rootMargin: '1000px' },
  ).observe(cv);
  document.addEventListener('click', () => setTimeout(pede, 30));
  addEventListener('resize', pede);
  cv.addEventListener('pointerdown', (e) => {
    arr = { x: e.clientX, g: giro, m: 0 };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => {
    if (!arr) return;
    const d = e.clientX - arr.x;
    arr.m = Math.max(arr.m, Math.abs(d));
    if (arr.m > 5) {
      giro = Math.max(-pos, Math.min(N - 1 - pos, arr.g + d / 11));
      pede();
    }
  });
  cv.addEventListener('pointercancel', () => (arr = null));
  cv.addEventListener('pointerup', (e) => {
    const a = arr;
    arr = null;
    if (!a || a.m > 5 || !P[mod]) return;
    const b = cv.getBoundingClientRect(),
      x = (((e.clientX - b.left) / b.width) * MW) | 0,
      y = (((e.clientY - b.top) / b.height) * MH) | 0,
      n = Math.round(Math.max(0, Math.min(N - 1, pos + giro)));
    let me = 60,
      q = -1;
    for (let dy = -3; dy <= 3; dy += 3)
      for (let dx = -3; dx <= 3; dx += 3) {
        const u = x + dx,
          v = y + dy;
        if (u < 0 || v < 0 || u >= MW || v >= MH) continue;
        const i = ((((n / CO) | 0) * MH + v) * CO * MW + (n % CO) * MW + u) * 4;
        for (let r = 0; r < 6; r++) {
          const w = P[mod].d[r > 2 ? 1 : 0][i + (r % 3)];
          if (w > me) {
            me = w;
            q = r;
          }
        }
      }
    if (q >= 0) f.pick?.(q);
  });
  const f = (r, m) => {
    const nr = r.join() != reg.join(),
      nm = m != mod;
    if (nm) {
      ant = mod;
      mod = m;
      carrega(m);
      fade = P[m] ? 0 : 1;
      if (!parado()) giro = giro > 0 ? -7 : 7;
    }
    if (nr) {
      reg = r.slice();
      giro = 0;
    }
    if (nr || nm) {
      nasc = T;
      alvo = !r.includes(0) ? 11 : r.length > 1 ? 6 : 2;
      luz();
    }
    pede();
  };
  return f;
})();
