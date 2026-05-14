import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import {
  User,
  Settings,
  Shield,
  Bell,
  Activity,
  Server,
  Check,
  Lock,
  Globe,
  Download,
  Edit2,
  X,
  LogOut,
} from 'lucide-react';
import { toast } from 'sonner';

type TabId = 'profil' | 'tercihler' | 'guvenlik' | 'bildirimler' | 'etkinlik' | 'sistem';

export function Ayarlar() {
  const { activeUser } = useApp();
  const [activeTab, setActiveTab] = useState<TabId>('profil');
  const [passwordStrength, setPasswordStrength] = useState(0);

  const tabs = [
    { id: 'profil' as TabId, label: 'Profil', icon: User },
    { id: 'tercihler' as TabId, label: 'Tercihler', icon: Settings },
    { id: 'guvenlik' as TabId, label: 'Güvenlik', icon: Shield },
    { id: 'bildirimler' as TabId, label: 'Bildirimler', icon: Bell },
    { id: 'etkinlik' as TabId, label: 'Etkinlik Geçmişi', icon: Activity },
    ...(activeUser.role === 'yonetici' ? [{ id: 'sistem' as TabId, label: 'Sistem', icon: Server }] : []),
  ];

  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return (strength / 5) * 100;
  };

  const handleSave = () => {
    toast.success('Değişiklikler kaydedildi');
  };

  const handlePasswordChange = () => {
    toast.success('Şifre güncellendi');
  };

  return (
    <div className="p-6 h-full overflow-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
          Ayarlar
        </h1>
        <p style={{ color: 'var(--mb-text-muted)' }}>
          Hesap, gizlilik ve sistem tercihlerinizi yönetin
        </p>
      </div>

      <div className="flex gap-6">
        {/* Left Sidebar - Tabs */}
        <div
          className="flex-shrink-0 rounded-lg p-2"
          style={{ width: '240px', backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
        >
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left"
                  style={{
                    backgroundColor: activeTab === tab.id ? 'var(--mb-primary)' : 'transparent',
                    color: activeTab === tab.id ? 'white' : 'var(--mb-text)',
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 min-w-0">
          {/* TAB 1: PROFIL */}
          {activeTab === 'profil' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                {/* Left: Profile Card */}
                <div
                  className="rounded-lg p-6"
                  style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
                >
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4">
                      <div
                        className="w-32 h-32 rounded-full flex items-center justify-center text-4xl"
                        style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                      >
                        {activeUser.initials}
                      </div>
                      <button
                        className="absolute bottom-0 right-0 w-10 h-10 rounded-full flex items-center justify-center shadow-lg"
                        style={{ backgroundColor: 'var(--mb-surface-card)', border: '2px solid var(--mb-border)' }}
                      >
                        <Edit2 className="w-4 h-4" style={{ color: 'var(--mb-text)' }} />
                      </button>
                    </div>
                    <button className="text-sm mb-4" style={{ color: 'var(--mb-primary)' }}>
                      Fotoğraf Değiştir
                    </button>
                    <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
                      {activeUser.name}
                    </h3>
                    <span
                      className="px-3 py-1 rounded-full text-sm mb-3"
                      style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-primary)' }}
                    >
                      {activeUser.department}
                    </span>
                    <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                      MediBridge üyesi: Ocak 2024
                    </p>
                  </div>
                </div>

                {/* Right: Editable Fields */}
                <div
                  className="rounded-lg p-6"
                  style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                          Ad
                        </label>
                        <input
                          type="text"
                          defaultValue={activeUser.name.split(' ')[0]}
                          className="w-full px-3 py-2 rounded-lg border"
                          style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                          Soyad
                        </label>
                        <input
                          type="text"
                          defaultValue={activeUser.name.split(' ').slice(1).join(' ')}
                          className="w-full px-3 py-2 rounded-lg border"
                          style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                        Unvan
                      </label>
                      <input
                        type="text"
                        defaultValue={activeUser.role === 'doktor' ? 'Doktor' : 'Hemşire'}
                        className="w-full px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                        E-posta
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          defaultValue="canan.ercetin@medibridge.tr"
                          className="w-full px-3 py-2 pr-10 rounded-lg border"
                          style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                        />
                        <Check
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5"
                          style={{ color: 'var(--mb-success)' }}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                        Telefon
                      </label>
                      <input
                        type="tel"
                        defaultValue="+90 532 123 4567"
                        className="w-full px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
                        Departman
                      </label>
                      <input
                        type="text"
                        defaultValue={activeUser.department}
                        disabled
                        className="w-full px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: '#F3F4F6', borderColor: 'var(--mb-border)', color: 'var(--mb-text-muted)' }}
                      />
                      <p className="text-xs mt-1" style={{ color: 'var(--mb-text-muted)' }}>
                        Yöneticiniz tarafından atanır
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
                        Personel No
                      </label>
                      <input
                        type="text"
                        defaultValue="MED-04521"
                        disabled
                        className="w-full px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: '#F3F4F6', borderColor: 'var(--mb-border)', color: 'var(--mb-text-muted)' }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-6">
                    <button
                      className="px-4 py-2 rounded-lg border"
                      style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleSave}
                      className="px-6 py-2 rounded-lg font-medium"
                      style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                    >
                      Değişiklikleri Kaydet
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Change Card */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Şifre Değiştir
                </h3>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Mevcut Şifre
                    </label>
                    <input
                      type="password"
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Yeni Şifre
                    </label>
                    <input
                      type="password"
                      onChange={(e) => setPasswordStrength(calculatePasswordStrength(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Yeni Şifre Tekrar
                    </label>
                    <input
                      type="password"
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                  </div>
                </div>
                {/* Password Strength Meter */}
                <div className="mb-3">
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#E5E7EB' }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${passwordStrength}%`,
                        backgroundColor:
                          passwordStrength < 40
                            ? 'var(--mb-danger)'
                            : passwordStrength < 70
                            ? '#F59E0B'
                            : 'var(--mb-success)',
                      }}
                    />
                  </div>
                </div>
                <p className="text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
                  Şifreniz en az 12 karakter olmalıdır · Büyük harf, küçük harf, rakam ve özel karakter içermelidir
                </p>
                <button
                  onClick={handlePasswordChange}
                  className="px-6 py-2 rounded-lg font-medium"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  Şifreyi Güncelle
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: TERCİHLER */}
          {activeTab === 'tercihler' && (
            <div className="space-y-6">
              {/* Dil ve Bölge */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Dil ve Bölge
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Dil
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>Türkçe</option>
                      <option>English</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Tarih Formatı
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>DD/MM/YYYY</option>
                      <option>MM/DD/YYYY</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Saat Formatı
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>24 saat</option>
                      <option>12 saat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
                      Saat Dilimi
                    </label>
                    <input
                      type="text"
                      defaultValue="Europe/Istanbul"
                      disabled
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: '#F3F4F6', borderColor: 'var(--mb-border)', color: 'var(--mb-text-muted)' }}
                    />
                  </div>
                </div>
              </div>

              {/* Görünüm */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Görünüm
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Tema
                    </label>
                    <div className="flex gap-4">
                      {['Aydınlık', 'Karanlık', 'Sistemi takip et'].map((theme) => (
                        <label key={theme} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="theme"
                            defaultChecked={theme === 'Aydınlık'}
                            className="w-4 h-4"
                          />
                          <span className="text-sm" style={{ color: 'var(--mb-text)' }}>
                            {theme}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Yazı Boyutu
                    </label>
                    <div className="flex items-center gap-4">
                      <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                        Küçük
                      </span>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        defaultValue="1"
                        className="flex-1"
                        style={{ accentColor: 'var(--mb-primary)' }}
                      />
                      <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                        Büyük
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                        Yüksek Kontrast
                      </div>
                      <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                        Görme zorluğu yaşayanlar için
                      </div>
                    </div>
                    <button
                      className="relative w-12 h-6 rounded-full transition-colors"
                      style={{ backgroundColor: '#D1D5DB' }}
                    >
                      <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Çalışma Tercihleri */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Çalışma Tercihleri
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Varsayılan Açılış Sayfası
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>Hastalar</option>
                      <option>Randevular</option>
                      <option>Reçeteler</option>
                      <option>Laboratuvar</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                      Liste Görünümü: Rahat
                    </div>
                    <button
                      className="relative w-12 h-6 rounded-full transition-colors"
                      style={{ backgroundColor: 'var(--mb-success)' }}
                    >
                      <div
                        className="absolute top-1 w-4 h-4 rounded-full bg-white transition-transform"
                        style={{ transform: 'translateX(26px)' }}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                      Otomatik Kaydetme
                    </div>
                    <button
                      className="relative w-12 h-6 rounded-full transition-colors"
                      style={{ backgroundColor: 'var(--mb-success)' }}
                    >
                      <div
                        className="absolute top-1 w-4 h-4 rounded-full bg-white transition-transform"
                        style={{ transform: 'translateX(26px)' }}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={handleSave}
                className="px-6 py-2 rounded-lg font-medium"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                Tercihleri Kaydet
              </button>
            </div>
          )}

          {/* TAB 3: GÜVENLİK */}
          {activeTab === 'guvenlik' && (
            <div className="space-y-6">
              {/* Oturum Güvenliği */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Oturum Güvenliği
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Otomatik Kilit Süresi
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>1 dakika</option>
                      <option selected>5 dakika</option>
                      <option>15 dakika</option>
                      <option>Hiç</option>
                    </select>
                    <p className="text-xs mt-1" style={{ color: 'var(--mb-text-muted)' }}>
                      Etkinsiz kalındığında ekran kilitlenir
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                      Boşta kalınca oturumu kapat
                    </div>
                    <button
                      className="relative w-12 h-6 rounded-full transition-colors"
                      style={{ backgroundColor: '#D1D5DB' }}
                    >
                      <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform" />
                    </button>
                  </div>
                </div>
              </div>

              {/* İki Aşamalı Doğrulama */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  İki Aşamalı Doğrulama
                </h3>
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="px-3 py-1 rounded-full text-sm font-medium"
                    style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-success)' }}
                  >
                    Aktif · Rozet Tap
                  </span>
                </div>
                <p className="text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
                  Rozet kayıp ya da çalındıysa lütfen IT'ye 5 dakika içinde bildirin
                </p>
                <button
                  className="px-4 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                >
                  Yedek Kod Oluştur
                </button>
              </div>

              {/* Aktif Oturumlar */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Aktif Oturumlar
                </h3>
                <div className="overflow-hidden rounded-lg border" style={{ borderColor: 'var(--mb-border)' }}>
                  <table className="w-full">
                    <thead style={{ backgroundColor: 'var(--mb-surface)' }}>
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Cihaz
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Konum
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Son Aktivite
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Durum
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          İşlem
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { device: 'MacBook Pro', location: 'Ankara', time: 'Şu an', isCurrent: true },
                        { device: 'Windows 11 PC', location: 'Klinik 3', time: '2 saat önce', isCurrent: false },
                        { device: 'iPhone Safari', location: 'Ankara', time: '1 gün önce', isCurrent: false },
                      ].map((session, idx) => (
                        <tr
                          key={idx}
                          className="border-t"
                          style={{
                            borderColor: 'var(--mb-border)',
                            backgroundColor: session.isCurrent ? 'var(--mb-accent)' : 'transparent',
                          }}
                        >
                          <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text)' }}>
                            {session.device}
                          </td>
                          <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                            {session.location}
                          </td>
                          <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                            {session.time}
                          </td>
                          <td className="px-4 py-3">
                            {session.isCurrent ? (
                              <span
                                className="px-2 py-1 rounded-full text-xs"
                                style={{ backgroundColor: 'var(--mb-success)', color: 'white' }}
                              >
                                Bu cihaz
                              </span>
                            ) : (
                              <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                                Aktif
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {!session.isCurrent && (
                              <button className="text-sm" style={{ color: 'var(--mb-danger)' }}>
                                Sonlandır
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button
                  className="mt-4 px-4 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--mb-danger)', color: 'var(--mb-danger)' }}
                >
                  Tüm Diğer Oturumları Sonlandır
                </button>
              </div>

              {/* Şifre Geçmişi */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Şifre Geçmişi
                </h3>
                <p className="text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Son şifre değişikliği: <strong>12 Şubat 2026</strong> · 89 gün önce
                </p>
                <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  Şifrenizi her 90 günde bir değiştirmenizi öneririz
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: BİLDİRİMLER */}
          {activeTab === 'bildirimler' && (
            <div className="space-y-6">
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Bildirim Tercihleri
                </h3>
                <div className="overflow-hidden rounded-lg border" style={{ borderColor: 'var(--mb-border)' }}>
                  <table className="w-full">
                    <thead style={{ backgroundColor: 'var(--mb-surface)' }}>
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Kategori
                        </th>
                        <th className="px-4 py-3 text-center text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Uygulama İçi
                        </th>
                        <th className="px-4 py-3 text-center text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          E-posta
                        </th>
                        <th className="px-4 py-3 text-center text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          SMS
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Kritik Klinik Uyarılar', app: true, email: true, sms: true, locked: true },
                        { name: 'Yeni Lab Sonucu', app: true, email: true, sms: false, locked: false },
                        { name: 'Reçete Onayları', app: true, email: false, sms: false, locked: false },
                        { name: 'Sevk Bildirimleri', app: true, email: true, sms: false, locked: false },
                        { name: 'Randevu Hatırlatmaları', app: true, email: false, sms: false, locked: false },
                        { name: 'Sistem Duyuruları', app: false, email: true, sms: false, locked: false },
                        { name: 'Genel Duyurular', app: false, email: false, sms: false, locked: false },
                      ].map((pref, idx) => (
                        <tr key={idx} className="border-t" style={{ borderColor: 'var(--mb-border)' }}>
                          <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text)' }}>
                            {pref.name}
                            {pref.locked && <Lock className="w-3 h-3 inline ml-2" style={{ color: 'var(--mb-text-muted)' }} />}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              defaultChecked={pref.app}
                              disabled={pref.locked}
                              className="w-4 h-4"
                            />
                          </td>
                          <td className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              defaultChecked={pref.email}
                              disabled={pref.locked}
                              className="w-4 h-4"
                            />
                          </td>
                          <td className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              defaultChecked={pref.sms}
                              disabled={pref.locked}
                              className="w-4 h-4"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Additional Settings */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Sessiz Saatler
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="time"
                        defaultValue="22:00"
                        className="px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                      />
                      <span style={{ color: 'var(--mb-text-muted)' }}>→</span>
                      <input
                        type="time"
                        defaultValue="07:00"
                        className="px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                      />
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'var(--mb-text-muted)' }}>
                      Sadece kritik uyarılar gönderilir
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Bildirim Sesi
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>Varsayılan</option>
                      <option>Hafif Çan</option>
                      <option>Sessiz</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                      Tarayıcı Bildirimleri
                    </div>
                    <button
                      className="relative w-12 h-6 rounded-full transition-colors"
                      style={{ backgroundColor: '#D1D5DB' }}
                    >
                      <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ETKİNLİK GEÇMİŞİ */}
          {activeTab === 'etkinlik' && (
            <div className="space-y-6">
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--mb-text)' }}>
                    Etkinlik Geçmişi
                  </h3>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border"
                    style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                  >
                    <Download className="w-4 h-4" />
                    CSV İndir
                  </button>
                </div>
                <div className="flex gap-4 mb-4">
                  <input
                    type="date"
                    className="px-3 py-2 rounded-lg border"
                    style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                  />
                  <select
                    className="px-3 py-2 rounded-lg border"
                    style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                  >
                    <option>Tüm Eylemler</option>
                    <option>Giriş/Çıkış</option>
                    <option>Hasta Görüntüleme</option>
                    <option>Reçete</option>
                  </select>
                </div>
                <div className="overflow-hidden rounded-lg border" style={{ borderColor: 'var(--mb-border)' }}>
                  <table className="w-full">
                    <thead style={{ backgroundColor: 'var(--mb-surface)' }}>
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Zaman
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Eylem
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Hedef
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          IP
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          Detay
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { time: '10 May 2026 14:48', action: 'Reçete Onaylandı', target: 'Ayşe Yılmaz / RX-29481', ip: '10.0.4.21' },
                        { time: '10 May 2026 14:32', action: 'Hasta Görüntülendi', target: 'Ayşe Yılmaz', ip: '10.0.4.21' },
                        { time: '10 May 2026 14:15', action: 'Giriş Yapıldı', target: 'Rozet Tap', ip: '10.0.4.21' },
                        { time: '10 May 2026 09:20', action: 'Hasta Görüntülendi', target: 'Mehmet Demir', ip: '10.0.4.21' },
                        { time: '09 May 2026 17:45', action: 'Çıkış Yapıldı', target: 'Manuel', ip: '10.0.4.21' },
                        { time: '09 May 2026 15:30', action: 'Reçete Onaylandı', target: 'Zehra Kaya / RX-29480', ip: '10.0.4.21' },
                        { time: '09 May 2026 14:10', action: 'Lab Sonucu Görüntülendi', target: 'Selin Aksoy', ip: '10.0.4.21' },
                        { time: '09 May 2026 11:00', action: 'Hasta Görüntülendi', target: 'Canan Öztürk', ip: '10.0.4.21' },
                        { time: '09 May 2026 09:15', action: 'Giriş Yapıldı', target: 'Rozet Tap', ip: '10.0.4.21' },
                        { time: '08 May 2026 17:30', action: 'Çıkış Yapıldı', target: 'Manuel', ip: '10.0.4.21' },
                      ].map((log, idx) => (
                        <tr key={idx} className="border-t" style={{ borderColor: 'var(--mb-border)' }}>
                          <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                            {log.time}
                          </td>
                          <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text)' }}>
                            {log.action}
                          </td>
                          <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text)' }}>
                            {log.target}
                          </td>
                          <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                            {log.ip}
                          </td>
                          <td className="px-4 py-3">
                            <button className="text-sm" style={{ color: 'var(--mb-primary)' }}>
                              Detay
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    1-10 / 247 kayıt
                  </span>
                  <div className="flex gap-2">
                    <button
                      className="px-3 py-1.5 rounded border"
                      style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                    >
                      Önceki
                    </button>
                    <button
                      className="px-3 py-1.5 rounded"
                      style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                    >
                      Sonraki
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SİSTEM (only for yonetici) */}
          {activeTab === 'sistem' && activeUser.role === 'yonetici' && (
            <div className="space-y-6">
              {/* Bakım Modu */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Bakım Modu
                </h3>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                      Sistem Bakım Modu
                    </div>
                    <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                      Açık olduğunda yalnızca yöneticiler giriş yapabilir
                    </div>
                  </div>
                  <button
                    className="relative w-12 h-6 rounded-full transition-colors"
                    style={{ backgroundColor: '#D1D5DB' }}
                  >
                    <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform" />
                  </button>
                </div>
                <textarea
                  placeholder="Bakım mesajı..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border resize-none"
                  style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                />
              </div>

              {/* Veri Politikası */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Veri Politikası
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Yedekleme Sıklığı
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>Her 5 saniyede bir (SR-1)</option>
                      <option>Her dakikada bir</option>
                      <option>Her saatte bir</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Yedek Saklama Süresi
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>30 gün</option>
                      <option>90 gün</option>
                      <option>1 yıl</option>
                      <option>7 yıl (KVKK gereği)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      Çevrimdışı önbellek boyut limiti
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <option>100 MB</option>
                      <option>500 MB</option>
                      <option>1 GB</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Entegrasyonlar */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  Entegrasyonlar
                </h3>
                <div className="space-y-3">
                  {[
                    { name: 'Eczane API', status: 'Bağlı' },
                    { name: 'Sigorta API', status: 'Bağlı' },
                    { name: 'SMS Gateway (Twilio)', status: 'Bağlı' },
                    { name: 'Lab Sistemi', status: 'Bağlı' },
                  ].map((integration, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-lg"
                      style={{ backgroundColor: 'var(--mb-surface)' }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          {integration.name}
                        </span>
                        <span
                          className="px-2 py-1 rounded-full text-xs"
                          style={{ backgroundColor: 'var(--mb-success)', color: 'white' }}
                        >
                          {integration.status}
                        </span>
                      </div>
                      <button className="text-sm" style={{ color: 'var(--mb-primary)' }}>
                        Yapılandırma →
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* KVKK Uyumluluğu */}
              <div
                className="rounded-lg p-6"
                style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                  KVKK Uyumluluğu
                </h3>
                <div className="space-y-3 mb-4">
                  {[
                    { label: 'Veri Saklama Konumu: Türkiye (İstanbul)', checked: true },
                    { label: 'Şifreleme: AES-256', checked: true },
                    { label: 'Audit Log Bütünlüğü: Doğrulandı · Son denetim: 5 Mayıs 2026', checked: true },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <Check className="w-5 h-5" style={{ color: 'var(--mb-success)' }} />
                      <span className="text-sm" style={{ color: 'var(--mb-text)' }}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  className="flex items-center gap-2 px-4 py-2 rounded-lg"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  <Download className="w-4 h-4" />
                  KVKK Uyum Raporu İndir
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
