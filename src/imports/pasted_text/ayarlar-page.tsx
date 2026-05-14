Build the Ayarlar page at /ayarlar. It must be accessible from every role's sidebar (it already exists in the nav from Cycle 1 Prompt 0.1, but the route renders the placeholder · replace that placeholder with this real page).

LAYOUT
Standard internal-role shell. Main content has:
- Page header: "Ayarlar" + breadcrumb if needed
- Subtitle: "Hesap, gizlilik ve sistem tercihlerinizi yönetin"
- Left vertical tab nav (240px) + right content area

TABS (in order)
1. Profil
2. Tercihler
3. Güvenlik
4. Bildirimler
5. Etkinlik Geçmişi
6. Sistem (only visible if activeUser.role === "yonetici")

TAB 1 · PROFIL
Two-column form layout.

Left column · Profile Card
- Large avatar circle (120px) with initials, with overlay edit pencil
- "Fotoğraf Değiştir" link
- Name "Dr. Canan Erçetin" h3
- Role + department pill "Doktor · Kardiyoloji"
- Member-since "MediBridge üyesi: Ocak 2024"

Right column · Editable Fields
- Ad
- Soyad
- Unvan
- E-posta (with verified green check if domain matches hospital)
- Telefon
- Departman (read-only · gray · "Yöneticiniz tarafından atanır")
- Personel No (read-only · "MED-04521")
- Two buttons bottom-right: "İptal" + "Değişiklikleri Kaydet"

Below the form, a separate card · "Şifre Değiştir"
- Mevcut şifre · Yeni şifre · Yeni şifre tekrar
- Password strength meter (red/yellow/green bar)
- Helper text "Şifreniz en az 12 karakter olmalıdır · Büyük harf, küçük harf, rakam ve özel karakter içermelidir"
- Button "Şifreyi Güncelle"

TAB 2 · TERCİHLER
Stack of preference cards:

Dil ve Bölge
- Dil dropdown: Türkçe (default) / English
- Tarih Formatı: DD/MM/YYYY (default) / MM/DD/YYYY
- Saat Formatı: 24 saat (default) / 12 saat
- Saat Dilimi: Europe/Istanbul (read-only)

Görünüm
- Tema: Aydınlık (default) / Karanlık / Sistemi takip et · radio buttons
- Yazı Boyutu: Küçük / Normal (default) / Büyük · slider
- Kontrast: Standart / Yüksek · toggle

Çalışma Tercihleri
- Varsayılan Açılış Sayfası dropdown (lists current role's sidebar items, default first item)
- Liste Görünümü: Kompakt / Rahat (default) · toggle
- Otomatik kaydetme: Açık (default) · toggle

Button "Tercihleri Kaydet" bottom of section.

TAB 3 · GÜVENLİK
Multiple cards:

Oturum Güvenliği
- Otomatik Kilit Süresi · dropdown: 1 dk / 5 dk (default) / 15 dk / Hiç (SeR-1)
- Etkinsiz kalındığında ekran kilitlenir
- Toggle "Boşta kalınca oturumu kapat"

İki Aşamalı Doğrulama
- Status pill "Aktif · Rozet Tap" green
- Helper "Rozet kayıp ya da çalındıysa lütfen IT'ye 5 dakika içinde bildirin"
- Button "Yedek Kod Oluştur"

Aktif Oturumlar
Table:
- Cihaz, Konum, Son Aktivite, Durum, İşlem
- Current session highlighted "Bu Cihaz · Şu an" green
- Other sessions show "Oturumu Sonlandır" red button
- Mock rows:
  - MacBook Pro · Ankara · Şu an · Bu cihaz
  - Windows 11 PC · Klinik 3 · 2 saat önce · Aktif
  - iPhone Safari · Ankara · 1 gün önce · Aktif
- "Tüm Diğer Oturumları Sonlandır" red button bottom

Şifre Geçmişi
- Last password change: "12 Şubat 2026 · 89 gün önce"
- "Şifrenizi her 90 günde bir değiştirmenizi öneririz" warning if >90 days

TAB 4 · BİLDİRİMLER
Notification preferences matrix:

Channels: Uygulama İçi · E-posta · SMS (column headers)
Categories (rows):
- Kritik Klinik Uyarılar · all default ON · cannot be turned off (read-only checked + lock icon)
- Yeni Lab Sonucu · default app + email
- Reçete Onayları · default app
- Sevk Bildirimleri · default app + email
- Randevu Hatırlatmaları · default app
- Sistem Duyuruları · default email
- Pazarlama (Anthropic ürün güncellemeleri) · default OFF (joking · just say "Genel Duyurular")

Each cell is a toggle/checkbox.

Below matrix:
- Sessiz Saatler · time range picker "22:00 → 07:00 · Sadece kritik uyarılar gönderilir"
- Bildirim Sesi · dropdown (Varsayılan / Hafif Çan / Sessiz)
- Toggle "Tarayıcı bildirimleri" (default off, prompts for permission when on)

TAB 5 · ETKİNLİK GEÇMİŞİ
- Your own audit trail (FR-17 · self-view)
- Filter: tarih aralığı, eylem tipi
- Table: Zaman, Eylem, Hedef, IP, Detay
- 10 mock rows like:
  - 10 May 2026 14:48 · Reçete Onaylandı · Ayşe Yılmaz / RX-29481 · 10.0.4.21 · Detay
  - 10 May 2026 14:32 · Hasta Görüntülendi · Ayşe Yılmaz · 10.0.4.21 · Detay
  - 10 May 2026 14:15 · Giriş Yapıldı · Rozet Tap · 10.0.4.21 · Detay
  - etc.
- Pagination
- Export button "CSV İndir"

TAB 6 · SİSTEM (only for yonetici)
Global toggles and configurations:

Bakım Modu
- Toggle "Sistem Bakım Modu · Açık olduğunda yalnızca yöneticiler giriş yapabilir"
- Bakım mesajı textarea

Veri Politikası
- Yedekleme Sıklığı dropdown · "Her 5 saniyede bir (default · SR-1)" / "Her dakikada bir" / "Her saatte bir"
- Yedek Saklama Süresi · 30 gün / 90 gün / 1 yıl / 7 yıl (KVKK gereği)
- Çevrimdışı önbellek boyut limiti · 100 MB / 500 MB / 1 GB

Entegrasyonlar
- Eczane API · Status badge "Bağlı" green + "Yapılandırma →"
- Sigorta API · Status badge "Bağlı" green + "Yapılandırma →"
- SMS Gateway (Twilio) · Status badge "Bağlı" green + "Yapılandırma →"
- Lab Sistemi · Status badge "Bağlı" green + "Yapılandırma →"

KVKK Uyumluluğu
- "Veri Saklama Konumu: Türkiye (İstanbul)" green check
- "Şifreleme: AES-256" green check
- "Audit Log Bütünlüğü: Doğrulandı" green check + "Son denetim: 5 Mayıs 2026"
- Button "KVKK Uyum Raporu İndir"

PRESERVE all other routes.