{
  // Movimento: água da abertura, respiração, pétalas e som
  const $ = (i) => document.getElementById(i),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let still = calm;
  $('pets').innerHTML = [0, 1]
    .map((k) =>
      [0, 1, 2, 3, 4, 5, 6, 7]
        .map(
          (i) =>
            `<use href="#pet" fill="url(#r${k ? 1 : 2})" fill-opacity="${k ? 0.92 : 0.8}" transform="rotate(${i * 45 + k * 22.5}) scale(${k ? 0.4 : 0.53})"/>`,
        )
        .join(''),
    )
    .join('');
  document
    .querySelectorAll('.ptl')
    .forEach(
      (q, k) =>
        (q.innerHTML = Array.from(
          { length: k ? 11 : 7 },
          (_, i) =>
            `<svg class="cai" viewBox="-68 -374 136 376" style="left:${k ? (i * 37 + 5) % 97 : 52 + ((i * 17) % 46)}%;--t:${17 + ((i * 5) % 13)}s;--d:-${i * 4.3}s;--o:${0.3 + (i % 4) * 0.12}"><use href="#slim"/></svg>`,
        ).join('')),
    );
  let ab = false,
    tm;
  const resp = () => {
    clearTimeout(tm);
    if (still) return;
    ab = !ab;
    $('flor').classList.toggle('in1', ab);
    $('fase').textContent = ab ? 'Inspire' : 'Solte o ar';
    tm = setTimeout(resp, ab ? 4000 : 6000);
  };
  if (calm) {
    $('flor').classList.add('in1');
    $('fase').textContent = 'Inspire em 4 segundos, solte em 6';
    $('mov').hidden = true;
  } else setTimeout(resp, 60);
  $('mov').onclick = () => {
    still = !still;
    document.body.classList.toggle('still', still);
    $('mov').textContent = still ? 'Retomar movimento' : 'Pausar movimento';
    $('mov').setAttribute('aria-pressed', still);
    resp();
    if (!still) loop();
  };
  // textos e fotos surgem com suavidade
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('ok');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll('.pad h2,.foto,#atendimentos .two>div>ul>li,#sessao li,#antes li,#sobre .full').forEach((e) => {
      if (e.getBoundingClientRect().top > innerHeight) {
        e.classList.add('rv');
        io.observe(e);
      }
    });
  }
  // som de água feito no próprio navegador
  let ac, vol;
  $('som').onclick = () => {
    const on = $('som').getAttribute('aria-pressed') != 'true';
    if (!ac) {
      ac = new (window.AudioContext || webkitAudioContext)();
      vol = ac.createGain();
      vol.gain.value = 0;
      vol.connect(ac.destination);
      const n = ac.sampleRate * 8,
        bf = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = bf.getChannelData(c);
        let v = 0;
        for (let i = 0; i < n; i++) {
          v = (v + 0.03 * (Math.random() * 2 - 1)) / 1.02;
          d[i] = v * 3;
        }
        for (let i = 0; i < 4000; i++) {
          const k = i / 4000;
          d[i] = d[i] * k + d[n - 4000 + i] * (1 - k);
        }
      }
      const q = ac.createBufferSource();
      q.buffer = bf;
      q.loop = true;
      q.loopEnd = (n - 4000) / ac.sampleRate;
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 700;
      const l = ac.createOscillator(),
        lg = ac.createGain();
      l.frequency.value = 0.1;
      lg.gain.value = 380;
      l.connect(lg).connect(f.frequency);
      l.start();
      q.connect(f).connect(vol);
      q.start();
      [146.83, 220, 293.66].forEach((h, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.frequency.value = h;
        g.gain.value = 0.05 / (i + 1);
        o.connect(g).connect(vol);
        o.start();
      });
    }
    ac.resume();
    vol.gain.cancelScheduledValues(ac.currentTime);
    vol.gain.setTargetAtTime(on ? 0.5 : 0, ac.currentTime, 0.9);
    $('som').setAttribute('aria-pressed', on);
    $('som').textContent = on ? 'Desligar som' : 'Ligar som de água';
  };
  // água viva sobre a imagem
  const cv = $('aguagl'),
    im = $('agua'),
    g = cv.getContext('webgl', { antialias: false });
  let run = 0,
    vis = true,
    pr,
    U,
    T = 0,
    L = 0,
    rip = [
      [-9, 0, -99],
      [-9, 0, -99],
      [-9, 0, -99],
      [-9, 0, -99],
    ],
    ri = 0;
  const FS = `precision highp float;uniform sampler2D I,M;uniform vec2 R,O;uniform float T;uniform vec3 P[4];varying vec2 v;
void main(){vec2 u=(v-.5)*R+O;float m=texture2D(M,u).r;float dep=clamp((u.y-.46)/.54,0.,1.);vec2 d=vec2(0.);
vec2 q=vec2(u.x*1.6,u.y*3.4);d.x+=sin(q.y*21.-T*1.1+sin(q.x*5.+T*.4)*1.4)*.0026;d.y+=sin(q.x*15.+T*.9+q.y*9.)*.0018;
vec2 c=vec2((u.x-.708)*1.6,(u.y-.79)*3.6);float l=length(c);float w=sin(l*34.-T*2.4)*exp(-l*1.5);d+=normalize(c+1e-4)*w*.0052;float gl=w*.05;
for(int i=0;i<4;i++){float a=T-P[i].z;vec2 e=vec2((u.x-P[i].x)*1.6,(u.y-P[i].y)*3.6);float r=length(e);float k=sin((r-a*.42)*46.)*exp(-pow((r-a*.42)*7.,2.))*exp(-a*.75)*step(0.,a);d+=normalize(e+1e-4)*k*.011;gl+=k*.13;}
float s=m*(.35+dep);vec2 z=u+d*s;z=mix(u,z,smoothstep(0.,.25,texture2D(M,z).r));
vec3 col=texture2D(I,z).rgb+gl*m*vec3(1.,.9,.68);
float br=smoothstep(.9,1.,dot(texture2D(I,z).rgb,vec3(.333)));br*=1.-smoothstep(.57,.6,u.x)*(1.-smoothstep(.72,.75,u.x));
if(u.y<.46)col=mix(col,col*vec3(.99,.9,.87),br*(.5+.5*sin(T*.8+u.x*17.+u.y*11.)));
float fl=.6+.22*sin(T*7.3)+.18*sin(T*11.7+1.);vec2 fc=vec2((u.x-.96)*1.6,u.y-.535);col+=vec3(1.,.62,.22)*fl*.20*exp(-dot(fc,fc)*70.);
gl_FragColor=vec4(col,1.);}`;
  if (g && !calm) {
    const sh = (t, s) => {
      const o = g.createShader(t);
      g.shaderSource(o, s);
      g.compileShader(o);
      g.attachShader(pr, o);
    };
    pr = g.createProgram();
    sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}');
    sh(g.FRAGMENT_SHADER, FS);
    g.linkProgram(pr);
    if (g.getProgramParameter(pr, g.LINK_STATUS)) {
      g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0);
      g.bindAttribLocation(pr, 0, 'a');
      g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
      U = (n) => g.getUniformLocation(pr, n);
      const tx = (u, i) => {
        g.activeTexture(g.TEXTURE0 + u);
        g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, i);
        for (const p of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, p, g.CLAMP_TO_EDGE);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      };
      const mk = new Image(),
        ci = new Image(),
        sc = document.createElement('script');
      sc.src = 'js/agua-imagens.js';
      sc.onload = () => {
        mk.src = AGUA_IMAGENS.mascara;
        ci.src = AGUA_IMAGENS.cena;
        Promise.all([mk.decode(), ci.decode()])
          .then(() => {
            tx(0, ci);
            tx(1, mk);
            g.uniform1i(U('I'), 0);
            g.uniform1i(U('M'), 1);
            run = 1;
            size();
            loop();
            cv.classList.add('on');
          })
          .catch(() => {});
      };
      addEventListener('load', () => document.head.append(sc));
    }
  }
  let bx;
  function size() {
    if (!run) return;
    const w = cv.clientWidth,
      h = cv.clientHeight,
      k = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = w * k;
    cv.height = h * k;
    g.viewport(0, 0, cv.width, cv.height);
    const s = Math.max(w / 1600, h / 1000),
      rx = w / (1600 * s),
      ry = h / (1000 * s),
      [px, py] = getComputedStyle(im)
        .objectPosition.split(' ')
        .map((x) => parseFloat(x) / 100);
    bx = [rx, ry, rx / 2 + (1 - rx) * px, ry / 2 + (1 - ry) * py];
    g.uniform2f(U('R'), bx[0], bx[1]);
    g.uniform2f(U('O'), bx[2], bx[3]);
  }
  let af;
  function loop(t) {
    cancelAnimationFrame(af);
    if (!run || still || !vis) {
      L = 0;
      return;
    }
    const n = performance.now();
    T += L ? Math.min(0.05, (n - L) / 1000) : 0;
    L = n;
    if (T - (loop.p || 0) > 3.4) {
      loop.p = T;
      drop(0.12 + Math.random() * 0.36, 0.72 + Math.random() * 0.24);
    }
    g.uniform1f(U('T'), T);
    g.uniform3fv(U('P'), rip.flat());
    g.drawArrays(g.TRIANGLES, 0, 3);
    af = requestAnimationFrame(loop);
  }
  function drop(x, y) {
    rip[ri] = [x, y, T];
    ri = (ri + 1) % 4;
  }
  let lp = 0;
  $('hero').addEventListener('pointermove', (e) => {
    if (!run || performance.now() - lp < 420) return;
    const b = cv.getBoundingClientRect(),
      x = ((e.clientX - b.left) / b.width - 0.5) * bx[0] + bx[2],
      y = ((e.clientY - b.top) / b.height - 0.5) * bx[1] + bx[3];
    if (y > 0.52) {
      lp = performance.now();
      drop(x, y);
    }
  });
  const dk = [...document.querySelectorAll('.dock a')],
    ob = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting)
            dk.forEach((a) => (a.hash == '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
  dk.forEach((a) => ob.observe(document.querySelector(a.hash)));
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver((e) => {
    vis = e[0].isIntersecting;
    loop();
  }).observe($('hero'));
}
