// Gökyüzü: sabit ve yanıp sönen yıldızlar, kayan yıldızlar, kuyruklu yıldız
(function () {
  const cv = document.getElementById('sky');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const COLORS = ['255,255,255', '255,236,190', '215,195,255', '255,205,160'];
  let W = 0, H = 0, stars = [], shoots = [], comets = [];
  let nextShoot = 1.5, nextComet = 7, last = performance.now(), time = 0;

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(Math.max(W * H / 6500, 80), 240));
    stars = Array.from({ length: n }, () => {
      const r = rnd(0.4, 1.5), c = COLORS[(Math.random() * COLORS.length) | 0];
      return { x: Math.random(), y: Math.random(), r, fs: 'rgb(' + c + ')', a: rnd(0.35, 0.9),
        tw: Math.random() < 0.45 ? rnd(0.8, 2.6) : 0, p: rnd(0, 6.28), d: rnd(0.04, 0.3),
        spark: r > 1.25 && Math.random() < 0.4 };
    });
    if (reduce) draw();
  }

  function spawnShoot() {
    const dir = Math.random() < 0.5 ? 1 : -1, ang = rnd(0.35, 0.75), sp = rnd(700, 1100);
    shoots.push({ x: dir > 0 ? rnd(-0.1 * W, 0.8 * W) : rnd(0.2 * W, 1.1 * W), y: rnd(-20, H * 0.45),
      vx: Math.cos(ang) * dir * sp, vy: Math.sin(ang) * sp, len: rnd(110, 200), life: 0, max: rnd(0.7, 1.1) });
  }
  function spawnComet() {
    const dir = Math.random() < 0.5 ? 1 : -1, y0 = rnd(0.05, 0.35) * H;
    const x0 = dir > 0 ? -100 : W + 100, x1 = dir > 0 ? W + 100 : -100, y1 = y0 + rnd(0.25, 0.5) * H;
    comets.push({ x0, y0, x1, y1, t: 0, T: rnd(10, 14) });
  }

  function tail(x, y, ang, len, w, rgb, alpha, bend) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(0, -w / 2);
    ctx.quadraticCurveTo(len * 0.5, -w * 0.35 + bend, len, bend * 1.6);
    ctx.quadraticCurveTo(len * 0.5, w * 0.35 + bend, 0, w / 2);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const sy = window.scrollY || 0;
    for (const s of stars) {
      let y = (s.y * H - sy * s.d) % H; if (y < 0) y += H;
      const x = s.x * W, a = s.a * (s.tw ? 0.55 + 0.45 * Math.sin(time * s.tw + s.p) : 1);
      ctx.globalAlpha = a; ctx.fillStyle = s.fs;
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.283); ctx.fill();
      if (s.spark) {
        const l = s.r * 5; ctx.strokeStyle = s.fs; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(x - l, y); ctx.lineTo(x + l, y); ctx.moveTo(x, y - l); ctx.lineTo(x, y + l); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1; ctx.lineCap = 'round';
    for (const s of shoots) {
      const sp = Math.hypot(s.vx, s.vy), ux = s.vx / sp, uy = s.vy / sp;
      const a = Math.sin(Math.PI * Math.min(s.life / s.max, 1)), tx = s.x - ux * s.len, ty = s.y - uy * s.len;
      const g = ctx.createLinearGradient(s.x, s.y, tx, ty);
      g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, 1.7, 0, 6.283); ctx.fill();
    }
    for (const c of comets) {
      const p = c.t / c.T, x = c.x0 + (c.x1 - c.x0) * p, y = c.y0 + (c.y1 - c.y0) * p;
      const a = Math.min(1, p * 6, (1 - p) * 6), back = Math.atan2(c.y0 - c.y1, c.x0 - c.x1);
      ctx.globalAlpha = a;
      tail(x, y, back + 0.1, 380, 26, '255,190,100', 0.55, 40);   // toz kuyruğu (altın, kıvrık)
      tail(x, y, back - 0.06, 320, 12, '160,200,255', 0.5, 0);    // iyon kuyruğu (mavi, düz)
      const g = ctx.createRadialGradient(x, y, 0, x, y, 22);
      g.addColorStop(0, 'rgba(255,248,220,1)'); g.addColorStop(0.35, 'rgba(255,180,80,.45)'); g.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(t) {
    const dt = Math.min((t - last) / 1000, 0.1); last = t; time += dt;
    nextShoot -= dt; nextComet -= dt;
    if (nextShoot <= 0) { spawnShoot(); if (Math.random() < 0.25) spawnShoot(); nextShoot = rnd(2.5, 6); }
    if (nextComet <= 0) { spawnComet(); nextComet = rnd(20, 35); }
    for (const s of shoots) { s.x += s.vx * dt; s.y += s.vy * dt; s.life += dt; }
    shoots = shoots.filter(s => s.life < s.max && s.x > -250 && s.x < W + 250 && s.y < H + 50);
    for (const c of comets) c.t += dt;
    comets = comets.filter(c => c.t < c.T);
    draw();
    requestAnimationFrame(frame);
  }

  addEventListener('resize', resize);
  resize();
  if (!reduce) requestAnimationFrame(frame);
})();
