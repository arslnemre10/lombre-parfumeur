const $ = s => document.querySelector(s), app = $('#app');
let loadProducts = null, me = null, cart = JSON.parse(localStorage.cart || '[]');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const tl = n => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺';
const api = (u, m = 'GET', b) => fetch('/api/' + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined })
  .then(async r => { const d = await r.json(); if (!r.ok) throw d.error; return d; });
const toast = m => { const t = $('#t'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 1500); };
const save = () => { localStorage.cart = JSON.stringify(cart); nav(); };

function nav() {
  const n = cart.reduce((a, i) => a + i.qty, 0);
  $('#nav').innerHTML = `<a href="#/about">Hakkımızda</a><a href="#/cart">Sepet (${n})</a>` + (me
    ? `<a href="#/orders">Siparişlerim</a>${me.is_admin ? '<a href="#/admin">Yönetim</a>' : ''}<button onclick="logout()">Çıkış (${esc(me.name)})</button>`
    : '<a href="#/login">Giriş</a><a href="#/register">Kayıt Ol</a>');
}
async function logout() { await api('logout', 'POST'); me = null; nav(); location.hash = '#/'; }

const card = p => `<div class="card"><a href="#/p/${p.id}">${p.image ? `<div class="thumb"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"></div>` : `<div class="bottle" style="--c:${esc(p.color)}"></div>`}<h3>${esc(p.name)}</h3></a>
  <small>${esc(p.cat)}</small><p class="price">${tl(p.price)}</p><button onclick="add(${p.id})">Sepete Ekle</button></div>`;

async function home() {
  const cats = await api('categories');
  app.innerHTML = `<a class="campaign" href="#/gece-yarisi" title="Gece Yarısı serisine git"><img src="img/kampanya.jpg" alt="Gece Yarısı serisinde 2 alana 1 bedava"></a>
  <div class="bar"><div id="chips"><button data-c="0" class="on">Tümü</button>${cats.map(c => `<button data-c="${c.id}">${esc(c.name)}</button>`).join('')}</div></div><div id="grid" class="grid"></div>`;
  initHero();
  let c = 0;
  const load = async () => { const l = await api(`products?cat=${c}&q=${encodeURIComponent($('#q').value)}`); $('#grid').innerHTML = l.map(card).join('') || '<p>Sonuç bulunamadı.</p>'; };
  loadProducts = load;
  $('#chips').onclick = e => { if (!e.target.dataset.c) return; c = e.target.dataset.c; document.querySelectorAll('#chips button').forEach(b => b.classList.toggle('on', b === e.target)); load(); };
  load();
}
async function geceView() {
  const cat = (await api('categories')).find(c => c.name === 'Gece Yarısı');
  const list = cat ? await api('products?cat=' + cat.id + '&q=') : [];
  app.innerHTML = `<section class="gece"><h1>Gece Yarısı</h1><p class="gece-sub">Serisinde 2 alana 1 bedava</p><div class="gece-line"></div></section>
  <div id="grid" class="grid">${list.map(card).join('') || '<p>Bu seride ürün bulunamadı.</p>'}</div>
  <p style="text-align:center;margin-top:24px"><a href="#/">← Tüm koleksiyon</a></p>`;
}
async function detail(id) {
  const p = await api('products/' + id);
  app.classList.add('flush');
  const parts = String(p.notes || '').split('•').map(s => s.trim()).filter(Boolean).map(s => s.split(':').map(x => x.trim()));
  const pyr = parts.length && parts.every(x => x.length === 2)
    ? `<div class="pyr">${parts.map(([k, v]) => `<div class="pd-sec"><small class="mut">${esc(k)} Notası</small><div class="pyr-v">${esc(v)}</div></div>`).join('')}</div>`
    : `<p class="pd-sec">${esc(p.notes)}</p>`;
  const rel = (await api('products?cat=' + p.category_id)).filter(x => x.id !== p.id);
  app.innerHTML = `<section class="pd-hero${p.image ? '' : ' noimg'}" style="--c:${esc(p.color)}">
    ${p.image ? `<img class="pd-img" src="${esc(p.image)}" alt="${esc(p.name)}">` : '<div class="bottle"></div>'}
    <div class="pd-over">
      <div class="pd-info"><div class="pd-cat">${esc(p.cat)} · Eau de Parfum</div><div class="pd-name">${esc(p.name)}</div>
        <div class="pd-notes">${esc(p.notes)}</div>${p.story ? `<div class="pd-story">${esc(p.story)}</div>` : ''}</div>
      <div class="pd-buy"><div class="pd-price">${tl(p.price)}</div>${p.stock > 0 ? `<button class="btn-yellow" onclick="add(${p.id})">Sepete Ekle</button>` : '<button class="btn-yellow" disabled>Tükendi</button>'}</div>
    </div></section>
  <div class="pd-wrap"><h2>Koku Piramidi</h2>${pyr}
    <h2>Detaylar</h2><div class="facts"><div class="pd-sec"><small class="mut">Kategori</small><div class="pyr-v">${esc(p.cat)}</div></div>
      <div class="pd-sec"><small class="mut">Tür</small><div class="pyr-v">Eau de Parfum</div></div>
      <div class="pd-sec"><small class="mut">Stok</small><div class="pyr-v">${p.stock > 0 ? p.stock + ' adet' : 'Tükendi'}</div></div></div>
    ${rel.length ? `<h2>Koleksiyonun Devamı</h2><div class="grid">${rel.map(card).join('')}</div>` : ''}</div>`;
}
function aboutView() {
  app.innerHTML = `<div class="about">
  <h1>Hakkımızda</h1>
  <div class="pd-sec"><p class="lead">L’Ombre Parfumeur, <b>Kasım 2026</b>’da <b>Emre Sefa Arslan</b> tarafından kuruldu.</p>
  <p>Emre Sefa Arslan, kokuların dilini çözmeye adanmış bir koku uzmanıdır. Bir parfümün ilk anda söylediği ile saatler sonra ten üzerinde fısıldadığı şey arasındaki farkı dinleyerek çalışır. Üst, kalp ve alt notaları bir orkestra şefi titizliğiyle bir araya getirir: bergamotun ilk parıltısından amberin sıcak sessizliğine kadar her notayı tek tek tartar.</p>
  <p>Hammaddeyi seçerken yalnızca kokusuna değil, ardındaki hikâyeye de bakar: tutulma anında beliren altın hale, gece yarısı yanan tütsünün dumanı, alacakaranlıkta gül bahçesinin ışığı. Koleksiyondaki her parfüm, bu hikâyeleri bir şişeye sığdırma arayışının sonucudur.</p>
  <p>Onun için güzel bir koku bir ürün değil, bir hatıradır. L’Ombre Parfumeur de bu inançla, gölge ile ışığın arasında duran kokuları sizinle buluşturmak için doğdu.</p></div>
  <h2>Vizyonlarımız</h2>
  <div class="pd-sec"><p class="lead">Parfümü bir ürün olmaktan çıkarıp bir deneyime dönüştüren, gökyüzünden ve doğadan ilham alan, dünya çapında tanınan bir koku markası olmak.</p></div>
  <div class="pyr vis">
    <div class="pd-sec"><small class="mut">01</small><div class="pyr-v">Sanatsal Mükemmellik</div><p>Her formülü bir sanat eseri titizliğiyle tasarlıyor, mükemmeli aramaktan hiçbir zaman vazgeçmiyoruz.</p></div>
    <div class="pd-sec"><small class="mut">02</small><div class="pyr-v">Doğadan İlham</div><p>Gökyüzü, orman ve toprak; koleksiyonlarımızın hikâyesi doğanın ritminden doğar.</p></div>
    <div class="pd-sec"><small class="mut">03</small><div class="pyr-v">Sürdürülebilir Gelecek</div><p>Hammadde seçiminden ambalaja kadar gezegene saygılı, sorumlu üretimi hedefliyoruz.</p></div>
    <div class="pd-sec"><small class="mut">04</small><div class="pyr-v">Müşteri Odaklılık</div><p>Her müşterimizin kendi hikâyesine uygun kokuyu bulmasını sağlayan kişisel bir deneyim sunuyoruz.</p></div>
    <div class="pd-sec"><small class="mut">05</small><div class="pyr-v">Sürekli Yenilik</div><p>Gelenekle yeniliği buluşturarak koku dünyasında yeni standartlar belirlemeyi amaçlıyoruz.</p></div>
  </div></div>`;
}

async function add(id) {
  const p = await api('products/' + id), i = cart.find(x => x.id == id);
  if (i) i.qty++; else cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
  save(); toast('Sepete eklendi');
}
function cartView() {
  const t = cart.reduce((a, i) => a + i.price * i.qty, 0);
  app.innerHTML = '<h2>Sepet</h2>' + (cart.length ? cart.map(i => `<div class="row"><b>${esc(i.name)}</b>
    <span><button onclick="qty(${i.id},-1)">−</button> ${i.qty} <button onclick="qty(${i.id},1)">+</button></span><span>${tl(i.price * i.qty)}</span></div>`).join('')
    + `<h3>Toplam: <span class="price">${tl(t)}</span></h3><textarea id="adr" rows="3" placeholder="Teslimat adresi"></textarea><button onclick="order()">Siparişi Tamamla</button>` : '<p>Sepetin boş.</p>');
}
function qty(id, d) { const i = cart.find(x => x.id == id); i.qty += d; if (i.qty < 1) cart = cart.filter(x => x !== i); save(); cartView(); }
async function order() {
  if (!me) { location.hash = '#/login'; return; }
  try { await api('orders', 'POST', { items: cart.map(i => ({ id: i.id, qty: i.qty })), address: $('#adr').value }); cart = []; save(); toast('Siparişin alındı!'); location.hash = '#/orders'; }
  catch (e) { alert(e); }
}
function authView(reg) {
  app.innerHTML = `<form id="f" class="box"><h2>${reg ? 'Kayıt Ol' : 'Giriş Yap'}</h2>${reg ? '<input name="name" placeholder="Ad Soyad" required>' : ''}
  <input name="email" type="email" placeholder="E-posta" required><input name="password" type="password" placeholder="Şifre" required><button>${reg ? 'Kayıt Ol' : 'Giriş'}</button>
  <a href="#/${reg ? 'login' : 'register'}">${reg ? 'Hesabın var mı? Giriş yap' : 'Hesabın yok mu? Kayıt ol'}</a></form>`;
  $('#f').onsubmit = async e => { e.preventDefault(); try { me = await api(reg ? 'register' : 'login', 'POST', Object.fromEntries(new FormData(e.target))); nav(); location.hash = '#/'; } catch (x) { alert(x); } };
}
const orderList = l => l.map(o => `<div class="card" style="text-align:left;margin-bottom:12px"><b>Sipariş #${o.id}</b> — ${esc(o.created_at)} ${o.customer ? '— ' + esc(o.customer) : ''}
  <p class="mut">${esc(o.address)}</p>${o.items.map(i => `<div>${i.qty} × ${esc(i.name)} — ${tl(i.price * i.qty)}</div>`).join('')}<p class="price">Toplam: ${tl(o.total)}</p></div>`).join('') || '<p>Sipariş yok.</p>';
async function orders() { if (!me) { location.hash = '#/login'; return; } app.innerHTML = '<h2>Siparişlerim</h2>' + orderList(await api('orders')); }
async function adminView() {
  if (!me?.is_admin) { location.hash = '#/'; return; }
  const [cats, prods, ords] = await Promise.all([api('categories'), api('products'), api('orders')]);
  app.innerHTML = `<h2>Yönetim Paneli</h2><form id="f" class="adm"><select name="category_id">${cats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
  <input name="name" placeholder="Ürün adı" required><input name="notes" placeholder="Notalar"><input name="image" placeholder="Görsel (img/dosya.jpg)"><textarea name="story" rows="2" placeholder="Hikâye / esinlenme yazısı"></textarea><input name="price" type="number" step="0.01" placeholder="Fiyat" required>
  <input name="stock" type="number" placeholder="Stok"><input name="color" type="color" value="#6d28d9"><button>Ürün Ekle</button></form>
  <p class="mut" style="margin:0 0 20px;font-size:.9rem">Görsel için <code>public/img</code> klasörüne koyduğun dosyanın adını (örn. <code>img/yeni.jpg</code>) ya da <code>https://</code> ile başlayan bir adres yaz. Boş bırakırsan şişe çizimi görünür.</p>
  ${prods.map(p => `<div class="row"><span>${esc(p.name)} <small class="mut">(${esc(p.cat)}, stok ${p.stock})</small></span><span>${tl(p.price)} <button onclick="del(${p.id})">Sil</button></span></div>`).join('')}
  <h2>Tüm Siparişler</h2>${orderList(ords)}`;
  $('#f').onsubmit = async e => { e.preventDefault(); try { await api('products', 'POST', Object.fromEntries(new FormData(e.target))); adminView(); } catch (x) { alert(x); } };
}
async function del(id) { if (confirm('Silinsin mi?')) try { await api('products/' + id, 'DELETE'); adminView(); } catch (x) { alert(x); } }

async function route() {
  loadProducts = null; app.classList.remove('flush'); scrollTo(0, 0);
  const [, r, a] = location.hash.split('/');
  try {
    if (r === 'p') await detail(a); else if (r === 'gece-yarisi') await geceView(); else if (r === 'cart') cartView(); else if (r === 'about') aboutView(); else if (r === 'login') authView(false);
    else if (r === 'register') authView(true); else if (r === 'orders') await orders(); else if (r === 'admin') await adminView(); else await home();
  } catch (e) { app.innerHTML = '<p>' + esc(e) + '</p>'; }
}
window.onhashchange = route;
api('me').then(u => { me = u.id ? u : null; }).finally(() => { nav(); route(); });

// Aşağı kaydırdıkça öğeler aşağıdan yukarı çıkarak gelir
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target);
    const t = e.target; setTimeout(() => { t.style.transitionDelay = ''; t.classList.add('done'); }, 1300); }
}), { threshold: 0.12 });
let pending;
new MutationObserver(() => { clearTimeout(pending); pending = setTimeout(reveal, 30); }).observe(app, { childList: true, subtree: true });
function reveal() {
  document.querySelectorAll('#app .card, #app .pd-sec, #app .sl, #app .row, #app h1, #app h2, #app h3, #app .bar, #app .box, #app .detail, #app .adm, #app textarea, #app > p, footer').forEach((el, i) => {
    if (el.classList.contains('reveal')) return;
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 6) * 70 + 'ms';
    io.observe(el);
  });
}

// Üstteki arama çubuğu: ana sayfadaysa listeyi süzer, değilse ana sayfaya götürür
$('#q').addEventListener('input', () => {
  if (loadProducts) { loadProducts(); const g = $('#grid'); if (g.getBoundingClientRect().top > innerHeight * 0.6) g.scrollIntoView({ behavior: 'smooth' }); }
  else location.hash = '#/';
});

// ===== Gizli ekran: aya 5 kez art arda tıklayınca açılır =====
(function () {
  const moon = document.querySelector('.fig-moon');
  if (!moon) return;
  let clicks = 0, timer = null, ov = null, raf = 0, onKey = null;
  moon.addEventListener('click', () => {
    if (ov) return;
    clicks++;
    clearTimeout(timer);
    timer = setTimeout(() => { clicks = 0; }, 1500);   // tıklamalar arası en fazla 1,5 sn
    if (clicks >= 5) { clicks = 0; openSecret(); }
  });

  function openSecret() {
    ov = document.createElement('div');
    ov.className = 'secret';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<canvas></canvas><button class="secret-x" aria-label="Kapat">×</button>' +
      '<div class="secret-box"><p class="secret-txt">Bu siteye girdiyseniz,<br>kalbime de girmişsiniz demektir</p>' +
      '<svg class="secret-face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="rgba(232,184,74,.12)" stroke="#e8b84a" stroke-width="3"/>' +
      '<circle cx="35" cy="40" r="5" fill="#e8b84a"/><circle cx="65" cy="40" r="5" fill="#e8b84a"/>' +
      '<path d="M27 58q23 26 46 0" fill="none" stroke="#e8b84a" stroke-width="4" stroke-linecap="round"/></svg></div>';
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => ov.classList.add('on'));
    ov.addEventListener('click', close);
    onKey = e => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', onKey);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) fireworks(ov.querySelector('canvas'));
  }

  function close() {
    if (!ov) return;
    cancelAnimationFrame(raf);
    removeEventListener('keydown', onKey);
    const o = ov; ov = null;
    o.classList.remove('on');
    setTimeout(() => o.remove(), 400);
    document.body.style.overflow = '';
  }

  // Havai fişek: yükselen fişekler patlayıp renkli kıvılcımlara dönüşür
  function fireworks(cv) {
    const ctx = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, rockets = [], sparks = [], next = 0, last = performance.now();
    const rnd = (a, b) => a + Math.random() * (b - a);
    const HUES = [40, 28, 330, 285, 200, 50];
    function size() { W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    size(); addEventListener('resize', size);
    function launch() {
      rockets.push({ x: rnd(W * 0.15, W * 0.85), y: H + 10, ty: rnd(H * 0.12, H * 0.5), vy: -rnd(520, 760), hue: HUES[(Math.random() * HUES.length) | 0] });
    }
    function explode(r) {
      const n = (rnd(60, 100)) | 0, big = Math.random() < 0.3;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 2 * i / n + rnd(-0.05, 0.05), s = rnd(60, big ? 340 : 240);
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: rnd(1.0, 1.9), hue: r.hue + rnd(-14, 14) });
      }
    }
    launch(); launch();
    function frame(t) {
      if (!cv.isConnected) return;
      const dt = Math.min((t - last) / 1000, 0.05); last = t; next -= dt;
      if (next <= 0) { launch(); if (Math.random() < 0.4) launch(); next = rnd(0.35, 0.8); }
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(0, 0, W, H);   // iz bırakma efekti
      ctx.globalCompositeOperation = 'lighter';
      for (const r of rockets) {
        r.y += r.vy * dt; r.vy *= 0.992;
        ctx.fillStyle = 'hsl(' + r.hue + ',100%,78%)'; ctx.beginPath(); ctx.arc(r.x, r.y, 2.2, 0, 6.283); ctx.fill();
        if (r.y <= r.ty || r.vy > -90) { r.dead = true; explode(r); }
      }
      rockets = rockets.filter(r => !r.dead);
      for (const s of sparks) {
        s.vx *= 0.985; s.vy = s.vy * 0.985 + 110 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life += dt;
        const a = Math.max(0, 1 - s.life / s.max);
        ctx.fillStyle = 'hsla(' + s.hue + ',100%,' + (55 + 25 * a) + '%,' + a + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.2 + 1.6 * a, 0, 6.283); ctx.fill();
      }
      sparks = sparks.filter(s => s.life < s.max);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
})();
