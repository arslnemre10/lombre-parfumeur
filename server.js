// L'Ombre Parfumeur - Express + SQLite (better-sqlite3)
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const Database = require('better-sqlite3');

const db = new Database('ombre.db');
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT UNIQUE, password TEXT, is_admin INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT, category_id INTEGER REFERENCES categories(id), name TEXT, notes TEXT, price REAL, stock INTEGER, color TEXT, image TEXT, story TEXT);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id), total REAL, address TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), qty INTEGER, price REAL);
`);

// İlk çalıştırmada örnek veriler
if (!db.prepare('SELECT COUNT(*) n FROM categories').get().n) {
  const cat = db.prepare('INSERT INTO categories(name) VALUES(?)');
  const prd = db.prepare('INSERT INTO products(category_id,name,notes,price,stock,color) VALUES(?,?,?,?,?,?)');
  const data = {
    'Tutulma': [['Corona Nocturne', 'Üst: bergamot • Kalp: safran • Alt: amber', 2450, 15, '#f59e0b'], ['Éclipse Dorée', 'Üst: portakal çiçeği • Kalp: tütsü • Alt: vanilya', 2890, 10, '#fb923c'], ['Soleil Noir', 'Üst: karabiber • Kalp: oud • Alt: deri', 3250, 8, '#7c2d12']],
    'Gölge': [['Misk Of Shadow', 'Üst: lavanta • Kalp: beyaz misk • Alt: sedir', 1990, 20, '#6d28d9'], ["Velours d'Ombre", 'Üst: erik • Kalp: iris • Alt: kadife odunsu notalar', 2290, 12, '#4c1d95'], ['Ombre Ambrée', 'Üst: tarçın • Kalp: amber • Alt: paçuli', 2150, 14, '#92400e']],
    'Gece Yarısı': [['The Midnight Prince', 'Üst: kardamom • Kalp: gece sümbülü • Alt: oud', 3490, 7, '#1e1b4b'], ['Encens Minuit', 'Üst: reçine • Kalp: tütsü • Alt: siyah vanilya', 2750, 11, '#312e81'], ['Lune Obscure', 'Üst: yasemin • Kalp: incir • Alt: misk', 2390, 13, '#581c87']],
    'Şafak': [['Aube Mystique', 'Üst: greyfurt • Kalp: şakayık • Alt: beyaz çay', 1850, 18, '#f9a8d4'], ['Rose Crépuscule', 'Üst: frambuaz • Kalp: Isparta gülü • Alt: odunsu notalar', 2150, 16, '#be185d'], ["Cendre d'Or", 'Üst: zencefil • Kalp: kehribar • Alt: küllü sedir', 2650, 9, '#d97706']]
  };
  for (const [c, list] of Object.entries(data)) {
    const id = Number(cat.run(c).lastInsertRowid);
    list.forEach(p => prd.run(id, ...p));
  }
}

// ---- Yönetici hesabı: şifre koda yazılmaz, ADMIN_PASSWORD ortam değişkeninden gelir ----
const ADMIN_EMAIL = 'admin@ombre.com';
const adminRow = db.prepare('SELECT id, password FROM users WHERE email=?').get(ADMIN_EMAIL);
if (process.env.ADMIN_PASSWORD) {
  const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10);
  if (adminRow) db.prepare('UPDATE users SET password=?, is_admin=1 WHERE id=?').run(hash, adminRow.id);
  else db.prepare('INSERT INTO users(name,email,password,is_admin) VALUES(?,?,?,1)').run('Yönetici', ADMIN_EMAIL, hash);
} else if (!adminRow) {
  const generated = crypto.randomBytes(6).toString('hex');
  db.prepare('INSERT INTO users(name,email,password,is_admin) VALUES(?,?,?,1)').run('Yönetici', ADMIN_EMAIL, bcrypt.hashSync(generated, 10));
  console.log('Yönetici hesabı oluşturuldu: ' + ADMIN_EMAIL + ' / ' + generated + '  (şifre sadece şimdi gösterilir; kalıcı şifre için ADMIN_PASSWORD kullan)');
}

// ---- Ürün görselleri ve hikâyeleri (eski veritabanlarına da otomatik eklenir) ----
const pcols = db.prepare('PRAGMA table_info(products)').all().map(c => c.name);
for (const col of ['image', 'story']) if (!pcols.includes(col)) db.exec(`ALTER TABLE products ADD COLUMN ${col} TEXT`);
// Eski ad yeni adla değiştirilir (hikâyesi de yenilenir)
db.prepare('UPDATE products SET name=?, story=NULL WHERE name=?').run('The Midnight Prince', 'Gece Yarısı Sihirbazı');
db.prepare('UPDATE products SET name=? WHERE name=?').run('Misk Of Shadow', 'Gölge Misk');
const extra = {
  "Corona Nocturne": ["img/corona-nocturne.jpg", "Tam tutulma anında güneşin çevresinde beliren altın halenin parfümü. Safranın sıcak parıltısı bergamotun serinliğiyle buluşur, amber ise ışığın ardından gelen sessizliği anlatır."],
  "Éclipse Dorée": ["img/eclipse-doree.jpg", "Gölgenin kıyısında süzülen son altın ışıktan esinlendi. Portakal çiçeği ve tütsü tutulmanın törensel havasını, vanilya ise yumuşak bir veda hissini taşır."],
  "Soleil Noir": ["img/soleil-noir.jpg", "Işığın karanlığa teslim olduğu an: kara güneş. Karabiberin keskinliği, oud ve derinin gizemli ağırlığıyla birleşip cesur bir iz bırakır."],
  "Misk Of Shadow": ["img/misk-of-shadow.jpg", "Gün batımından sonra uzayan gölgelerin dinginliğinden doğdu. Lavanta ve beyaz misk, sedirin sıcak gövdesinde ten kokusu gibi yumuşakça kaybolur."],
  "Velours d'Ombre": ["img/velours-dombre.jpg", "Gölgenin kadife dokusu. Erik ve iris derin odunsu notalarla sarılarak eski bir tiyatro perdesinin ardındaki sır gibi bir koku yaratır."],
  "Ombre Ambrée": ["img/ombre-ambree.jpg", "Kehribar rengi bir gölgenin sıcaklığı. Tarçının baharatlı dokunuşu paçuli ve amberle birleşip soğuk akşamlarda omuza alınan bir battaniye gibi hissettirir."],
  "The Midnight Prince": ["img/the-midnight-prince.jpg", "Gece yarısı asaletini taşıyan bir prensten esinlendi. Kardamomun gizemli kıvılcımı, gece sümbülünün baş döndüren çiçeksiliği ve oudun koyu gücüyle taçlanır."],
  "Encens Minuit": ["img/encens-minuit.jpg", "Gece yarısı yanan tütsünün dumanından doğdu. Reçine ve tütsü, siyah vanilyanın tatlı karanlığında eski bir ibadethane sessizliği yaratır."],
  "Lune Obscure": ["img/lune-obscure.jpg", "Ayın karanlık yüzünü anlatır. Yasemin ve incir, misk eşliğinde bulutların ardına saklanan ay ışığı gibi sakin ve esrarlı bir iz bırakır."],
  "Aube Mystique": ["img/aube-mystique.jpg", "Ormanda şafak vakti ağaçların arasından süzülen ilk ışıktan esinlendi. Taze greyfurt, şakayığın narin yaprakları ve beyaz çayın sakinliğiyle günün doğuşunu anlatır."],
  "Rose Crépuscule": ["img/rose-crepuscule.jpg", "Alacakaranlıkta moru andıran gül bahçesinin ışığından esinlendi. Frambuazın canlı tatlılığı Isparta gülünün zarafetiyle ve odunsu notalarla gün ile gece arasındaki eşiği anlatır."],
  "Cendre d'Or": ["img/cendre-dor.jpg", "Ormanda sönen bir ateşin altın küllerinden esinlendi. Zencefilin sıcak keskinliği kehribarın bal rengi parıltısıyla buluşur, küllü sedir dumanlı bir iz bırakır."]
};
const setExtra = db.prepare('UPDATE products SET image=COALESCE(image,?), story=COALESCE(story,?) WHERE name=?');
for (const [name, [img, story]] of Object.entries(extra)) setExtra.run(img, story, name);

const app = express();
app.use(express.json());
// Oturum anahtarı koda yazılmaz: SESSION_SECRET yoksa her açılışta rastgele üretilir
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.SESSION_SECRET) console.log('Bilgi: SESSION_SECRET ayarlı değil, bu açılış için rastgele anahtar kullanılıyor (sunucu yeniden başlayınca oturumlar kapanır).');
app.use(session({ secret: SESSION_SECRET, resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax' } }));
app.use(express.static('public'));

const fail = (code, msg) => { throw { code, msg }; };
const h = fn => (req, res) => {
  try { res.json(fn(req, res) ?? {}); }
  catch (e) { res.status(e.code || 500).json({ error: e.msg || e.message }); }
};
const user = req => req.session.user || fail(401, 'Önce giriş yapmalısın.');
const admin = req => { if (!user(req).is_admin) fail(403, 'Yetkin yok.'); };
const pub = u => ({ id: u.id, name: u.name, email: u.email, is_admin: u.is_admin });

app.get('/api/me', h(req => req.session.user || null));
app.post('/api/register', h(req => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) fail(400, 'Tüm alanlar zorunlu, şifre en az 6 karakter olmalı.');
  try {
    const r = db.prepare('INSERT INTO users(name,email,password) VALUES(?,?,?)').run(name, email, bcrypt.hashSync(password, 10));
    req.session.user = pub({ id: Number(r.lastInsertRowid), name, email, is_admin: 0 });
  } catch { fail(400, 'Bu e-posta zaten kayıtlı.'); }
  return req.session.user;
}));
app.post('/api/login', h(req => {
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(req.body.email || '');
  if (!u || !bcrypt.compareSync(req.body.password || '', u.password)) fail(400, 'E-posta veya şifre hatalı.');
  return (req.session.user = pub(u));
}));
app.post('/api/logout', h(req => { req.session.destroy(); }));

app.get('/api/categories', h(() => db.prepare('SELECT * FROM categories').all()));
app.get('/api/products', h(req => {
  const q = '%' + (req.query.q || '') + '%', c = Number(req.query.cat) || 0;
  return db.prepare(`SELECT p.*, c.name cat FROM products p JOIN categories c ON c.id=p.category_id
    WHERE (?=0 OR p.category_id=?) AND (p.name LIKE ? OR p.notes LIKE ?) ORDER BY p.id`).all(c, c, q, q);
}));
app.get('/api/products/:id', h(req =>
  db.prepare('SELECT p.*, c.name cat FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id=?').get(req.params.id) || fail(404, 'Ürün bulunamadı.')));
app.post('/api/products', h(req => {
  admin(req);
  const { category_id, name, notes, price, stock, color, image, story } = req.body;
  if (!name || !(price > 0)) fail(400, 'İsim ve geçerli fiyat gerekli.');
  const img = String(image || '').trim();
  const imgOk = !img || (/^img\/[\w\-./]+$/.test(img) && !img.includes('..')) || /^https?:\/\/[^\s"'<>]+$/.test(img);
  if (!imgOk) fail(400, 'Görsel "img/dosya.jpg" biçiminde ya da https:// ile başlayan bir adres olmalı.');
  db.prepare('INSERT INTO products(category_id,name,notes,price,stock,color,image,story) VALUES(?,?,?,?,?,?,?,?)')
    .run(Number(category_id), name, notes || '', Number(price), Number(stock) || 0, color || '#6d28d9', img || null, String(story || '').trim().slice(0, 1500) || null);
}));
app.delete('/api/products/:id', h(req => {
  admin(req);
  if (db.prepare('SELECT 1 FROM order_items WHERE product_id=?').get(req.params.id)) fail(400, 'Siparişi olan ürün silinemez.');
  db.prepare('DELETE FROM products WHERE id=?').run(req.params.id);
}));

app.post('/api/orders', h(req => {
  const u = user(req), { items, address } = req.body;
  if (!items?.length || !address) fail(400, 'Sepet ve adres gerekli.');
  db.exec('BEGIN');
  try {
    let total = 0;
    const rows = items.map(i => {
      const p = db.prepare('SELECT * FROM products WHERE id=?').get(i.id);
      const qty = Math.floor(Number(i.qty));
      if (!p || qty < 1) fail(400, 'Geçersiz ürün.');
      if (p.stock < qty) fail(400, `${p.name} için yeterli stok yok.`);
      total += p.price * qty;
      return { p, qty };
    });
    const oid = Number(db.prepare('INSERT INTO orders(user_id,total,address) VALUES(?,?,?)').run(u.id, total, address).lastInsertRowid);
    for (const { p, qty } of rows) {
      db.prepare('INSERT INTO order_items(order_id,product_id,qty,price) VALUES(?,?,?,?)').run(oid, p.id, qty, p.price);
      db.prepare('UPDATE products SET stock=stock-? WHERE id=?').run(qty, p.id);
    }
    db.exec('COMMIT');
    return { id: oid };
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}));
app.get('/api/orders', h(req => {
  const u = user(req);
  const orders = db.prepare(`SELECT o.*, us.name customer FROM orders o JOIN users us ON us.id=o.user_id
    ${u.is_admin ? '' : 'WHERE o.user_id=' + Number(u.id)} ORDER BY o.id DESC`).all();
  return orders.map(o => ({ ...o, items: db.prepare('SELECT oi.qty, oi.price, p.name FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?').all(o.id) }));
}));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("L'Ombre Parfumeur çalışıyor, port: " + PORT));
