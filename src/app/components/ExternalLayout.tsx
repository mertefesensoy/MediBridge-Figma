import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Calendar, FileText, User } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { RoleSwitcher } from './RoleSwitcher';

const navItems = [
  { path: '/randevu-al', label: 'Randevu Al', icon: <Calendar className="w-5 h-5" /> },
  { path: '/randevularim', label: 'Randevularım', icon: <Calendar className="w-5 h-5" /> },
  { path: '/sonuclarim', label: 'Sonuçlarım', icon: <FileText className="w-5 h-5" /> },
  { path: '/profil', label: 'Profil', icon: <User className="w-5 h-5" /> },
];

export function ExternalLayout({ children }: { children: ReactNode }) {
  const { activeUser } = useApp();

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--mb-surface)' }}>
      {/* Top Navigation */}
      <div
        className="border-b"
        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
      >
        <div className="max-w-6xl mx-auto px-6">
          {/* Header */}
          <div className="flex items-center justify-between h-16 border-b" style={{ borderColor: 'var(--mb-border)' }}>
            <h1 className="text-xl font-bold" style={{ color: 'var(--mb-primary)' }}>
              MediBridge
            </h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  {activeUser.initials}
                </div>
                <div>
                  <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                    {activeUser.name}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                    {activeUser.department}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-6 py-3 border-b-2 transition-colors ${
                    isActive ? '' : 'border-transparent'
                  }`
                }
                style={({ isActive }) => ({
                  borderBottomColor: isActive ? 'var(--mb-primary)' : 'transparent',
                  color: isActive ? 'var(--mb-primary)' : 'var(--mb-text-muted)',
                })}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Page Content */}
      <div className="flex-1">
        <div className="max-w-6xl mx-auto p-6">
          {children}
        </div>
      </div>

      {/* Role Switcher */}
      <RoleSwitcher />
    </div>
  );
}
