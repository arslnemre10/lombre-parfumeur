L'Ombre Parfumeur by Emre Sefa Arslan

- Kurucu / Geliştirici: Emre Sefa Arslan
- Kuruluş: Kasım 2026
- Slogan: *We don't make parfums, We create the art of fragrances*

---

1). Proje Hakkında

L'Ombre Parfumeur, veritabanı destekli tam bir e-ticaret sitesidir. Ziyaretçiler parfümleri kategorilere göre gezebilir, arayabilir, sepete ekleyebilir, kayıt olup sipariş verebilir. Yönetici ise ürün ekleyip silebilir ve gelen siparişleri görebilir.

Sitenin teması bir güneş tutulmasından esinlenmiştir: koyu mor gökyüzü, turuncu hale ve altın rengi yazılar. Ürün isimleri ve kategoriler de bu mistik temaya göre seçilmiştir.

2). Kullanılan Teknolojiler

 Katman | Teknoloji |

 Sunucu | Node.js + Express |
 Veritabanı | SQLite |
 Oturum / Güvenlik | express-session |
 Ön yüz | HTML, CSS, JavaScript |
 Animasyon | CSS animasyonları, Canvas |

**Yönetici hesabı (test amaçlı):** `admin@ombre.com` / `admin123`

4). Özellikler

Müşteri tarafı
- Ana sayfa: hareketli tutulma banner'ı, slogan, kategori filtresi
- Üst menüde ortalanmış arama çubuğu (parfüm adı veya nota ile arama)
- Parfüm detay sayfası: tam genişlikte görsel, notalar, esinlenme hikâyesi, fiyat ve sepete ekle butonu, koku piramidi
- Sepet (adet artırma/azaltma, toplam tutar)
- Kayıt ol / giriş yap / çıkış yap
- Sipariş verme ve "Siparişlerim" sayfası
- Hakkımızda ve Vizyonlarımız sayfası

**Yönetici paneli**
- Yeni ürün ekleme, ürün silme
- Tüm müşterilerin siparişlerini görme

Tasarım ve animasyonlar

- Banner ve sayfa öğeleri için aşağıdan yukarı çıkan animasyonlar
- Bulutları sana doğru akan, ışın huzmeleri dönen hareketli banner
- Arka planda sabit/yanıp sönen yıldızlar, kayan yıldızlar ve kuyruklu yıldız
- Kartlara ve butonlara fare üzerine gelince büyüme ve gölge efekti
- Üst menünün iki köşesinde Ouija tahtasından esinlenen güneş ve ay figürleri


| Tablo | Açıklama |
|---|---|
| `users` | Kayıtlı kullanıcılar ve yönetici hesabı |
| `categories` | Tutulma, Gölge, Gece Yarısı, Şafak |
| `products` | Parfümler (ad, notalar, fiyat, stok, görsel, hikâye) |
| `orders` | Verilen siparişler (kim, toplam tutar, adres, tarih) |
| `order_items` | Her siparişin içindeki ürünler ve adetleri |


7). Ürün Koleksiyonu

| Kategori | Parfümler |
|---|---|
| **Tutulma** | Corona Nocturne, Éclipse Dorée, Soleil Noir |
| **Gölge** | Misk Of Shadow, Velours d'Ombre, Ombre Ambrée |
| **Gece Yarısı** | The Midnight Prince, Encens Minuit, Lune Obscure |
| **Şafak** | Aube Mystique, Rose Crépuscule, Cendre d'Or |

8). Geliştirme Süreci

Proje, **Emre Sefa Arslan** yönetiminde, yapay zekâ asistanı **Claude (Anthropic)** ile birlikte geliştirilmiştir. Fikir, marka, tema, içerik ve tasarım kararları Emre'ye, yazılım dizileri ise Claude ile ortak çalışmaya aittir. Süreç şu sırayla ilerlemiştir:

| # | Adım | Karar / içerik | Uygulama |
|---|---|---|---|
| 1 | Fikir ve marka: parfüm e-ticaret sitesi, "L'Ombre Parfumeur" adı, tutulma temalı mistik görünüm | Emre | Emre |
| 2 | Teknoloji seçimi: Node.js + Express + SQLite | Emre (ağabeyine danışarak), Claude önerisiyle | Emre |
| 3 | Node.js kurulumu ve geliştirme ortamının hazırlanması | Emre | Emre |
| 4 | Veritabanı tasarımı: 5 tablo, ilişkiler, örnek ürünler | Emre (onay) | Claude |
| 5 | Temel site: ürün listesi, arama, sepet, giriş/kayıt, sipariş, yönetim paneli | Emre (istek) | Claude |
| 6 | Sayfa animasyonları ve yeni yazı tipleri | Emre | Claude |
| 7 | Hareketli banner: akan bulutlar ve ışık huzmeleri | Emre | Claude |
| 8 | Parfüm detay sayfası tasarımı (tam genişlik görsel, bilgiler solda, fiyat ve buton sağda) | Emre | Claude |
| 9 | 12 parfümün görselleri, isim değişiklikleri (The Midnight Prince, Misk Of Shadow) | Emre (görselleri sağladı) | Claude |
| 10 | Kart ve buton hover efektleri | Emre | Claude |
| 11 | Gökyüzü: yıldızlar, kayan yıldızlar, kuyruklu yıldız | Emre | Claude |
| 12 | Ouija tahtasından esinlenen güneş ve ay figürleri | Emre | Claude |
| 13 | Hakkımızda ve Vizyonlarımız sayfası, slogan ve imza | Emre | Claude |
| 14 | Veritabanını inceleme (DB Browser for SQLite) ve değişiklikler | Emre | Emre / Claude |

**Emre'nin yaptıkları:** Fikir ve marka kimliği, tema ve renk kararları, ürün isimleri ve kategoriler, parfüm görselleri, her özelliğin istenmesi ve yönlendirilmesi, sitenin test edilip geri bildirim verilmesi, ortamın kurulması ve çalıştırılması.

**Claude'un yaptıkları:** Lazım olan kodların Emre'ye verilmesi (sunucu, veritabanı sorguları, ön yüz, animasyonlar) ve Emre'nin isteklerine göre düzenlenmesi.

