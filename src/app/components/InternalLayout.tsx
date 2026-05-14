import { ReactNode, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Users,
  Calendar,
  FileText,
  TestTube,
  MessageSquare,
  Settings,
  Command,
  Activity,
  LayoutDashboard,
  DollarSign,
  FileCheck,
  Shield,
  BarChart3,
  UserPlus,
  Search,
  Bell,
  Globe,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { RoleSwitcher } from './RoleSwitcher';
import { AutoLockScreen } from './AutoLockScreen';

interface NavItem {
  path: string;
  label: string;
  icon: ReactNode;
  badge?: string;
}

const roleNavItems: Record<string, NavItem[]> = {
  doktor: [
    { path: '/hastalar', label: 'Hastalar', icon: <Users className="w-5 h-5" /> },
    { path: '/randevular', label: 'Randevular', icon: <Calendar className="w-5 h-5" /> },
    { path: '/receteler', label: 'Reçeteler', icon: <FileText className="w-5 h-5" /> },
    { path: '/laboratuvar', label: 'Laboratuvar', icon: <TestTube className="w-5 h-5" /> },
    { path: '/mesajlar', label: 'Mesajlar', icon: <MessageSquare className="w-5 h-5" /> },
    { path: '/ayarlar', label: 'Ayarlar', icon: <Settings className="w-5 h-5" /> },
  ],
  hemsire: [
    { path: '/komuta-merkezi', label: 'Komuta Merkezi', icon: <Command className="w-5 h-5" />, badge: '3' },
    { path: '/hastalarim', label: 'Hastalarım', icon: <Users className="w-5 h-5" /> },
    { path: '/vital-takip', label: 'Vital Takip', icon: <Activity className="w-5 h-5" /> },
    { path: '/lab-sonuclari', label: 'Lab Sonuçları', icon: <TestTube className="w-5 h-5" /> },
    { path: '/mesajlar', label: 'Mesajlar', icon: <MessageSquare className="w-5 h-5" /> },
    { path: '/ayarlar', label: 'Ayarlar', icon: <Settings className="w-5 h-5" /> },
  ],
  resepsiyon: [
    { path: '/hastalar', label: 'Hastalar', icon: <Users className="w-5 h-5" /> },
    { path: '/randevular', label: 'Randevular', icon: <Calendar className="w-5 h-5" /> },
    { path: '/check-in', label: 'Check-in', icon: <UserPlus className="w-5 h-5" /> },
    { path: '/receteler', label: 'Reçeteler', icon: <FileText className="w-5 h-5" /> },
    { path: '/mesajlar', label: 'Mesajlar', icon: <MessageSquare className="w-5 h-5" /> },
    { path: '/ayarlar', label: 'Ayarlar', icon: <Settings className="w-5 h-5" /> },
  ],
  faturalama: [
    { path: '/faturalama', label: 'Faturalama', icon: <DollarSign className="w-5 h-5" /> },
    { path: '/talepler', label: 'Talepler', icon: <FileCheck className="w-5 h-5" /> },
    { path: '/sigorta', label: 'Sigorta', icon: <Shield className="w-5 h-5" /> },
    { path: '/raporlar', label: 'Raporlar', icon: <BarChart3 className="w-5 h-5" /> },
    { path: '/odemeler', label: 'Ödemeler', icon: <DollarSign className="w-5 h-5" /> },
    { path: '/ayarlar', label: 'Ayarlar', icon: <Settings className="w-5 h-5" /> },
  ],
  yonetici: [
    { path: '/yonetim-paneli', label: 'Yönetim Paneli', icon: <LayoutDashboard className="w-5 h-5" /> },
    { path: '/personel-yonetimi', label: 'Personel Yönetimi', icon: <Users className="w-5 h-5" /> },
    { path: '/finansal-raporlar', label: 'Finansal Raporlar', icon: <BarChart3 className="w-5 h-5" /> },
    { path: '/sigorta-talepleri', label: 'Sigorta Talepleri', icon: <FileCheck className="w-5 h-5" /> },
    { path: '/sistem-loglari', label: 'Sistem Logları', icon: <FileText className="w-5 h-5" /> },
    { path: '/ayarlar', label: 'Ayarlar', icon: <Settings className="w-5 h-5" /> },
  ],
};

export function InternalLayout({ children }: { children: ReactNode }) {
  const { activeUser, notifications, connectionStatus } = useApp();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const navItems = roleNavItems[activeUser.role] || [];
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex h-screen" style={{ backgroundColor: 'var(--mb-surface)' }}>
      {/* Sidebar */}
      <div
        className="flex-shrink-0 flex flex-col border-r"
        style={{
          width: 'var(--mb-sidebar-width)',
          backgroundColor: 'var(--mb-surface-card)',
          borderColor: 'var(--mb-border)',
        }}
      >
        {/* Logo */}
        <div className="p-6 border-b" style={{ borderColor: 'var(--mb-border)' }}>
          <h1 className="text-xl font-bold" style={{ color: 'var(--mb-primary)' }}>
            MediBridge
          </h1>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'shadow-sm' : ''
                }`
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--mb-primary)' : 'transparent',
                color: isActive ? 'white' : 'var(--mb-text)',
              })}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span
                  className="px-2 py-0.5 rounded-full text-xs"
                  style={{ backgroundColor: 'var(--mb-danger)', color: 'white' }}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Card */}
        <div className="p-4 border-t" style={{ borderColor: 'var(--mb-border)' }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
            >
              {activeUser.initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: 'var(--mb-text)' }}>
                {activeUser.name}
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--mb-text-muted)' }}>
                {activeUser.department}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Offline Strip */}
        {connectionStatus === 'offline' && (
          <div
            className="flex-shrink-0 px-6 py-2 text-center text-sm font-medium"
            style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}
          >
            ⚠ Çevrimdışı Modu · Veriler yerel önbelleğe kaydediliyor · Bağlantı geri geldiğinde otomatik senkronize edilecek
          </div>
        )}

        {/* Top Bar */}
        <div
          className="flex-shrink-0 h-16 border-b flex items-center px-6 gap-4"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: 'var(--mb-text-muted)' }}
              />
              <input
                type="text"
                placeholder="Hasta ara... (Ad, MRN, telefon)"
                className="w-full pl-10 pr-4 py-2 rounded-lg border outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--mb-surface)',
                  borderColor: 'var(--mb-border)',
                  color: 'var(--mb-text)',
                }}
              />
            </div>
          </div>

          {/* Connection Status */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ backgroundColor: connectionStatus === 'online' ? 'var(--mb-accent)' : '#FEF3C7' }}>
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: connectionStatus === 'online' ? 'var(--mb-success)' : '#F59E0B' }}
            />
            <span className="text-xs" style={{ color: connectionStatus === 'online' ? 'var(--mb-text)' : '#92400E' }}>
              {connectionStatus === 'online' ? 'Bağlı' : 'Çevrimdışı'}
            </span>
          </div>

          {/* Language Toggle */}
          <button className="px-3 py-1.5 rounded-lg text-sm" style={{ color: 'var(--mb-text)' }}>
            <Globe className="w-4 h-4 inline mr-1" />
            TR
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-gray-100"
            >
              <Bell className="w-5 h-5" style={{ color: 'var(--mb-text)' }} />
              {unreadCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white"
                  style={{ backgroundColor: 'var(--mb-danger)' }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <div
                  className="absolute right-0 top-12 w-96 rounded-lg shadow-xl border z-50"
                  style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                >
                  <div className="p-4 border-b" style={{ borderColor: 'var(--mb-border)' }}>
                    <h3 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                      Bildirimler
                    </h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.slice(0, 5).map(notification => (
                      <button
                        key={notification.id}
                        onClick={() => {
                          setShowNotifications(false);
                          // Navigate based on notification type
                          if (notification.type === 'urgent') navigate('/laboratuvar');
                        }}
                        className="w-full p-4 border-b text-left hover:bg-gray-50"
                        style={{ borderColor: 'var(--mb-border)' }}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                            style={{
                              backgroundColor:
                                notification.type === 'urgent'
                                  ? 'var(--mb-danger)'
                                  : notification.type === 'warning'
                                  ? 'var(--mb-warning)'
                                  : 'var(--mb-primary)',
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm mb-1" style={{ color: 'var(--mb-text)' }}>
                              {notification.title}
                            </div>
                            <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                              {notification.message}
                            </div>
                            <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                              {new Date(notification.timestamp).toLocaleString('tr-TR')}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="p-3 border-t" style={{ borderColor: 'var(--mb-border)' }}>
                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        navigate('/bildirimler');
                      }}
                      className="w-full text-sm font-medium text-center hover:underline"
                      style={{ color: 'var(--mb-primary)' }}
                    >
                      Tümünü gör
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Avatar */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
            style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
          >
            {activeUser.initials}
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>

      {/* Role Switcher */}
      <RoleSwitcher />

      {/* Auto-lock Screen */}
      <AutoLockScreen timeout={30} onUnlock={() => {}} />
    </div>
  );
}
