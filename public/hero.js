// Animasyonlu banner: bulutlar izleyiciye doğru akar, ışık huzmeleri yavaşça döner
function initHero() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  const cv = hero.querySelector('canvas'), ctx = cv.getContext('2d');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Düzensiz ışık huzmeleri (conic-gradient)
  const rays = () => {
    const c = [];
    for (let a = 0; a < 180; a++) {
      const r = Math.random();
      c.push(`rgba(255,${(170 + r * 70) | 0},${(90 + r * 90) | 0},${(r ** 2.2 * 0.4).toFixed(3)})`);
    }
    c.push(c[0]);
    return `conic-gradient(${c.map((x, i) => x + ' ' + i * 2 + 'deg').join(',')})`;
  };
  hero.querySelector('.r1').style.background = rays();
  hero.querySelector('.r2').style.background = rays();

  // Yumuşak bulut sprite'ları
  const sprite = rgb => {
    const s = document.createElement('canvas'); s.width = s.height = 256;
    const g = s.getContext('2d');
    for (let i = 0; i < 14; i++) {
      const x = rnd(60, 196), y = rnd(80, 176), r = rnd(40, 80);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }
    return s;
  };
  const sprites = ['150,90,210', '210,90,160', '255,150,90'].map(sprite);
  const spawn = c => { c.ux = rnd(-1, 1); c.uy = rnd(-0.8, 0.8); c.s = sprites[(Math.random() * 3) | 0]; c.sp = rnd(0.03, 0.055); c.sz = rnd(0.7, 1.2); return c; };
  const clouds = Array.from({ length: 18 }, () => { const c = spawn({}); c.z = Math.random(); return c; });
  const stars = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.4, 1.3), p: rnd(0, 6.28), v: rnd(0.5, 2) }));
  let W = 0, H = 0, last = performance.now(), time = 0;

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2), w = hero.clientWidth, h = hero.clientHeight;
    if (w !== W || h !== H) {
      W = w; H = h; cv.width = w * d; cv.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      hero.style.setProperty('--h', h + 'px');
    }
  }
  function draw(dt) {
    time += dt;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    for (const s of stars) {
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * s.v + s.p);
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.283); ctx.fill();
    }
    for (const c of clouds) {
      c.z += c.sp * dt;
      if (c.z >= 1) { spawn(c); c.z = 0; }
      const k = c.z * c.z * 1.6 + c.z * 0.2;          // dışa doğru hızlanan akış = derinlik hissi
      const w = W * 0.55 * (0.15 + c.z * 1.9) * c.sz, h = w * 0.6;
      ctx.globalAlpha = Math.min(c.z * 5, 1) * Math.pow(1 - c.z, 0.7) * 0.85;
      ctx.drawImage(c.s, W / 2 + c.ux * k * W * 0.55 - w / 2, H / 2 + c.uy * k * H * 0.55 - h / 2, w, h);
    }
    ctx.globalAlpha = 1;
  }
  function frame(t) {
    if (!hero.isConnected) return;                     // sayfa değişince durur
    const dt = Math.min((t - last) / 1000, 0.1); last = t;
    resize(); draw(dt);
    requestAnimationFrame(frame);
  }
  resize(); draw(0);
  if (!reduce) requestAnimationFrame(frame);
}
