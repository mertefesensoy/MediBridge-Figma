import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Lock, Globe, Shield, Server } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export function Login() {
  const [activeTab, setActiveTab] = useState<'badge' | 'password'>('badge');
  const [autoAdvanceTimer, setAutoAdvanceTimer] = useState(3);
  const navigate = useNavigate();
  const { setActiveUser, roles, setIsAuthenticated } = useApp();

  const handleLogin = useCallback(() => {
    // Set user to Resepsiyon role
    const receptionUser = roles.find(r => r.role === 'resepsiyon');
    if (receptionUser) {
      setActiveUser(receptionUser);
    }
    setIsAuthenticated(true);
    navigate('/randevular');
  }, [roles, setActiveUser, setIsAuthenticated, navigate]);

  // Auto-advance timer for badge login
  useEffect(() => {
    if (activeTab === 'badge') {
      setAutoAdvanceTimer(3); // Reset timer when switching to badge tab

      const interval = setInterval(() => {
        setAutoAdvanceTimer(prev => {
          if (prev <= 0) return 0;
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [activeTab]);

  // Handle login when timer reaches 0
  useEffect(() => {
    if (activeTab === 'badge' && autoAdvanceTimer === 0) {
      handleLogin();
    }
  }, [activeTab, autoAdvanceTimer, handleLogin]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative"
      style={{
        background: 'linear-gradient(to bottom, #E8F2FB, #D5E8F0)',
      }}
    >
      {/* Top Right Status Card */}
      <div
        className="fixed top-6 right-6 p-4 rounded-lg shadow-lg"
        style={{ backgroundColor: 'var(--mb-surface-card)', width: '280px' }}
      >
        <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
          Sistem Durumu
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2" style={{ color: 'var(--mb-text)' }}>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--mb-success)' }} />
            <span>Tüm servisler aktif</span>
          </div>
          <div className="flex items-center gap-2" style={{ color: 'var(--mb-text)' }}>
            <Server className="w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
            <span>Bulut Vault: Bağlı</span>
          </div>
        </div>
      </div>

      {/* Main Login Card */}
      <div
        className="rounded-lg shadow-2xl p-8"
        style={{ backgroundColor: 'var(--mb-surface-card)', width: '480px' }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--mb-primary)' }}>
            MediBridge
          </h1>
          <p className="text-lg mb-1" style={{ color: 'var(--mb-text)' }}>
            Hastane Yönetim Sistemi v1.0
          </p>
          <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
            TED Üniversitesi · SENG 214 · Grup 5 Demo
          </p>
        </div>

        {/* Tabs */}
        <div
          className="flex gap-2 p-1 rounded-lg mb-6"
          style={{ backgroundColor: 'var(--mb-surface)' }}
        >
          <button
            onClick={() => setActiveTab('badge')}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all"
            style={{
              backgroundColor: activeTab === 'badge' ? 'var(--mb-surface-card)' : 'transparent',
              color: activeTab === 'badge' ? 'var(--mb-primary)' : 'var(--mb-text-muted)',
              boxShadow: activeTab === 'badge' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}
          >
            <CreditCard className="w-4 h-4" />
            <span className="font-medium">Rozet ile Giriş</span>
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all"
            style={{
              backgroundColor: activeTab === 'password' ? 'var(--mb-surface-card)' : 'transparent',
              color: activeTab === 'password' ? 'var(--mb-primary)' : 'var(--mb-text-muted)',
              boxShadow: activeTab === 'password' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}
          >
            <Lock className="w-4 h-4" />
            <span className="font-medium">Şifre ile Giriş</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="mb-6">
          {activeTab === 'badge' ? (
            <div className="space-y-6">
              {/* Hospital Badge */}
              <div className="flex justify-center">
                <div
                  className="relative p-6 rounded-lg shadow-lg transform rotate-12 hover:rotate-0 transition-transform duration-300"
                  style={{
                    background: 'linear-gradient(135deg, var(--mb-primary), #1E5A8C)',
                    width: '320px',
                  }}
                >
                  <div className="text-white space-y-2">
                    <div className="text-xs uppercase tracking-wider opacity-80">
                      MEDIBRIDGE STAFF · HOSPITAL BADGE
                    </div>
                    <div className="text-xl font-bold">DR. SAMPLE</div>
                    <div className="text-sm opacity-90">ID-4521</div>
                    <div className="text-xs opacity-70 mt-4">VALID THRU 12/27</div>
                  </div>
                  <div
                    className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                  >
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              {/* NFC Reader */}
              <div className="flex flex-col items-center">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  {/* Pulsing rings */}
                  <div
                    className="absolute inset-0 rounded-full animate-ping"
                    style={{
                      backgroundColor: 'var(--mb-primary)',
                      opacity: 0.1,
                      animationDuration: '2s',
                    }}
                  />
                  <div
                    className="absolute inset-4 rounded-full animate-ping"
                    style={{
                      backgroundColor: 'var(--mb-primary)',
                      opacity: 0.2,
                      animationDuration: '1.5s',
                    }}
                  />
                  <div
                    className="absolute inset-8 rounded-full"
                    style={{ backgroundColor: 'var(--mb-primary)', opacity: 0.3 }}
                  />
                  <div
                    className="relative w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'var(--mb-primary)' }}
                  >
                    <CreditCard className="w-8 h-8 text-white" />
                  </div>
                </div>

                {/* Status Text */}
                <div className="text-center mt-6">
                  <p className="font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
                    Rozetinizi okuyucuya yaklaştırın
                  </p>
                  <p className="text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
                    Bekleniyor... · NFC sinyali aranıyor
                  </p>
                  {/* Pulsing dots */}
                  <div className="flex justify-center gap-1.5">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="w-2 h-2 rounded-full animate-pulse"
                        style={{
                          backgroundColor: 'var(--mb-primary)',
                          animationDelay: `${i * 0.2}s`,
                          animationDuration: '1s',
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs mt-3" style={{ color: 'var(--mb-text-muted)' }}>
                    Otomatik giriş: {autoAdvanceTimer} saniye
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Email Field */}
              <div>
                <label className="block text-sm mb-1.5" style={{ color: 'var(--mb-text)' }}>
                  E-posta
                </label>
                <input
                  type="email"
                  placeholder="ornek@hastane.tr"
                  className="w-full px-4 py-2.5 rounded-lg border outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm mb-1.5" style={{ color: 'var(--mb-text)' }}>
                  Şifre
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-lg border outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                />
              </div>

              {/* Login Button */}
              <button
                onClick={handleLogin}
                className="w-full py-3 rounded-lg font-medium transition-all hover:opacity-90"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                Giriş Yap
              </button>
            </div>
          )}
        </div>

        {/* Status Row */}
        <div
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs mb-4"
          style={{ backgroundColor: 'var(--mb-accent)' }}
        >
          <Shield className="w-3.5 h-3.5" style={{ color: 'var(--mb-text-muted)' }} />
          <span style={{ color: 'var(--mb-text-muted)' }}>
            AES-256 şifrelenmiş bağlantı · KVKK uyumlu ·
          </span>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--mb-success)' }} />
            <span style={{ color: 'var(--mb-text-muted)' }}>Sistem Çevrimiçi</span>
          </div>
        </div>

        {/* Links */}
        <div className="flex justify-center gap-4 mb-6 text-xs">
          <button className="hover:underline" style={{ color: 'var(--mb-text-muted)' }}>
            Rozet kayıp mı?
          </button>
          <button className="hover:underline" style={{ color: 'var(--mb-text-muted)' }}>
            Şifre ile giriş yap
          </button>
          <button className="hover:underline" style={{ color: 'var(--mb-text-muted)' }}>
            Yardım masası
          </button>
        </div>

        {/* Card Footer */}
        <div
          className="flex items-center justify-between pt-6 border-t text-xs"
          style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text-muted)' }}
        >
          <div className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            <span>Türkçe</span>
          </div>
          <div>
            Sistem Versiyonu: 1.0.4 · Son güncelleme: 8 Mayıs 2026
          </div>
        </div>
      </div>

      {/* Page Footer */}
      <div
        className="fixed bottom-0 left-0 right-0 px-6 py-4 flex items-center justify-between text-xs"
        style={{ color: 'var(--mb-text-muted)' }}
      >
        <div>
          © 2026 MediBridge · TED Üniversitesi Yazılım Mühendisliği Projesi
        </div>
        <div>
          Acil Durum: 112 · Yardım Masası: 0312 XXX XX XX
        </div>
      </div>
    </div>
  );
}
