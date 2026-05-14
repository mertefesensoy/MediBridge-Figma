import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp, User } from '../contexts/AppContext';
import { useNavigate } from 'react-router-dom';

export function RoleSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const { activeUser, roles, setActiveUser, connectionStatus, setConnectionStatus, pharmacyAPIOffline, setPharmacyAPIOffline, insuranceAPIOffline, setInsuranceAPIOffline } = useApp();
  const [autoLockTimeout, setAutoLockTimeout] = useState(30);
  const navigate = useNavigate();

  const handleUserSwitch = (user: User) => {
    setActiveUser(user);
    setIsOpen(false);

    // Navigate to role's default page
    const defaultRoutes: Record<string, string> = {
      doktor: '/hastalar',
      hemsire: '/komuta-merkezi',
      resepsiyon: '/randevular',
      faturalama: '/faturalama',
      yonetici: '/yonetim-paneli',
      hasta: '/randevu-al',
    };
    navigate(defaultRoutes[user.role] || '/');
  };

  const internalUsers = roles.filter(u => u.role !== 'hasta');
  const externalUsers = roles.filter(u => u.role === 'hasta');

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-4 z-50 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110"
        style={{ backgroundColor: 'var(--mb-primary)' }}
      >
        <Menu className="w-6 h-6 text-white" />
      </button>

      {/* Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[60]"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-96 shadow-2xl z-[70] transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ backgroundColor: 'var(--mb-surface-card)' }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b" style={{ borderColor: 'var(--mb-border)' }}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <h2 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                  MediBridge
                </h2>
                <p className="text-xs mt-1" style={{ color: 'var(--mb-text-muted)' }}>
                  Demo Rol Seçici
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="w-5 h-5" style={{ color: 'var(--mb-text-muted)' }} />
              </button>
            </div>
            <div
              className="px-3 py-1 rounded-full inline-block text-xs mt-2"
              style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-primary)' }}
            >
              DEMO TIPI: ROL BAZLI GEZINTI
            </div>
          </div>

          {/* User List */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Internal Users */}
            <div className="mb-6">
              <h3 className="text-xs uppercase tracking-wide mb-3" style={{ color: 'var(--mb-text-muted)' }}>
                İÇ KULLANICILAR
              </h3>
              <div className="space-y-2">
                {internalUsers.map(user => (
                  <button
                    key={user.id}
                    onClick={() => handleUserSwitch(user)}
                    className={`w-full p-4 rounded-lg text-left transition-all relative ${
                      activeUser.id === user.id ? 'shadow-md' : 'hover:shadow-sm'
                    }`}
                    style={{
                      backgroundColor: activeUser.id === user.id ? 'var(--mb-primary)' : 'var(--mb-surface)',
                      border: `1px solid ${activeUser.id === user.id ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                        style={{
                          backgroundColor: activeUser.id === user.id ? 'white' : 'var(--mb-primary)',
                          color: activeUser.id === user.id ? 'var(--mb-primary)' : 'white',
                        }}
                      >
                        {user.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div
                          className="font-medium text-sm"
                          style={{ color: activeUser.id === user.id ? 'white' : 'var(--mb-text)' }}
                        >
                          {user.name}
                        </div>
                        <div
                          className="text-xs mt-0.5 truncate"
                          style={{
                            color: activeUser.id === user.id
                              ? 'rgba(255,255,255,0.9)'
                              : 'var(--mb-text-muted)',
                          }}
                        >
                          {user.department}
                        </div>
                      </div>
                      {activeUser.id === user.id && (
                        <div
                          className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs"
                          style={{ backgroundColor: 'white', color: 'var(--mb-primary)' }}
                        >
                          AKTIF
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* External Users */}
            <div>
              <h3
                className="text-xs uppercase tracking-wide mb-3"
                style={{ color: 'var(--mb-text-muted)' }}
              >
                DIŞ AKTÖRLER · EKSTERNAL
              </h3>
              <div className="space-y-2">
                {externalUsers.map(user => (
                  <button
                    key={user.id}
                    onClick={() => handleUserSwitch(user)}
                    className={`w-full p-4 rounded-lg text-left transition-all relative ${
                      activeUser.id === user.id ? 'shadow-md' : 'hover:shadow-sm'
                    }`}
                    style={{
                      backgroundColor: activeUser.id === user.id ? 'var(--mb-primary)' : 'var(--mb-surface)',
                      border: `1px solid ${activeUser.id === user.id ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                        style={{
                          backgroundColor: activeUser.id === user.id ? 'white' : 'var(--mb-primary)',
                          color: activeUser.id === user.id ? 'var(--mb-primary)' : 'white',
                        }}
                      >
                        {user.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div
                          className="font-medium text-sm"
                          style={{ color: activeUser.id === user.id ? 'white' : 'var(--mb-text)' }}
                        >
                          {user.name}
                        </div>
                        <div
                          className="text-xs mt-0.5 truncate"
                          style={{
                            color: activeUser.id === user.id
                              ? 'rgba(255,255,255,0.9)'
                              : 'var(--mb-text-muted)',
                          }}
                        >
                          {user.department}
                        </div>
                      </div>
                      <div
                        className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs"
                        style={{
                          backgroundColor: activeUser.id === user.id ? 'white' : 'var(--mb-warning)',
                          color: activeUser.id === user.id ? 'var(--mb-primary)' : 'white',
                        }}
                      >
                        {activeUser.id === user.id ? 'AKTIF' : 'DIŞ'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Demo Settings */}
          <div className="border-t p-4" style={{ borderColor: 'var(--mb-border)' }}>
            <h3 className="text-xs uppercase tracking-wide mb-3" style={{ color: 'var(--mb-text-muted)' }}>
              DEMO KONTROLLER
            </h3>

            {/* Internet Connection Toggle */}
            <div className="flex items-center justify-between mb-3 p-3 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
              <div>
                <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                  İnternet Bağlantısı
                </div>
                <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                  {connectionStatus === 'online' ? 'Çevrimiçi' : 'Çevrimdışı'}
                </div>
              </div>
              <button
                onClick={() => setConnectionStatus(connectionStatus === 'online' ? 'offline' : 'online')}
                className="relative w-12 h-6 rounded-full transition-colors"
                style={{ backgroundColor: connectionStatus === 'online' ? 'var(--mb-success)' : 'var(--mb-danger)' }}
              >
                <div
                  className="absolute top-1 w-4 h-4 rounded-full bg-white transition-transform"
                  style={{ transform: connectionStatus === 'online' ? 'translateX(2px)' : 'translateX(26px)' }}
                />
              </button>
            </div>

            {/* Pharmacy API Toggle */}
            <div className="flex items-center justify-between mb-3 p-3 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
              <div>
                <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                  Eczane API
                </div>
                <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                  {pharmacyAPIOffline ? 'Çevrimdışı' : 'Çevrimiçi'}
                </div>
              </div>
              <button
                onClick={() => setPharmacyAPIOffline(!pharmacyAPIOffline)}
                className="relative w-12 h-6 rounded-full transition-colors"
                style={{ backgroundColor: pharmacyAPIOffline ? 'var(--mb-danger)' : 'var(--mb-success)' }}
              >
                <div
                  className="absolute top-1 w-4 h-4 rounded-full bg-white transition-transform"
                  style={{ transform: pharmacyAPIOffline ? 'translateX(26px)' : 'translateX(2px)' }}
                />
              </button>
            </div>

            {/* Insurance API Toggle */}
            <div className="flex items-center justify-between mb-3 p-3 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
              <div>
                <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                  Sigorta API
                </div>
                <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                  {insuranceAPIOffline ? 'Çevrimdışı' : 'Çevrimiçi'}
                </div>
              </div>
              <button
                onClick={() => setInsuranceAPIOffline(!insuranceAPIOffline)}
                className="relative w-12 h-6 rounded-full transition-colors"
                style={{ backgroundColor: insuranceAPIOffline ? 'var(--mb-danger)' : 'var(--mb-success)' }}
              >
                <div
                  className="absolute top-1 w-4 h-4 rounded-full bg-white transition-transform"
                  style={{ transform: insuranceAPIOffline ? 'translateX(26px)' : 'translateX(2px)' }}
                />
              </button>
            </div>

            <div className="border-t pt-3 mt-3" style={{ borderColor: 'var(--mb-border)' }}>
              <h3 className="text-xs uppercase tracking-wide mb-3" style={{ color: 'var(--mb-text-muted)' }}>
                GÜVENLİK AYARLARI
              </h3>

              {/* Auto-lock Timeout */}
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                    Otomatik Kilit
                  </div>
                  <span className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                    {autoLockTimeout}s
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="300"
                  step="10"
                  value={autoLockTimeout}
                  onChange={(e) => setAutoLockTimeout(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--mb-primary)' }}
                />
                <div className="text-xs mt-1" style={{ color: 'var(--mb-text-muted)' }}>
                  İşlem yoksa ekran kilitlenir
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
