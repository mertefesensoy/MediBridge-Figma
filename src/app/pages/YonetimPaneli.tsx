import { useState } from 'react';
import { Download, Users, TrendingUp, TrendingDown, Heart, Calendar, Search, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type TimeRange = 'today' | 'week' | 'month' | 'custom';

interface PatientTrafficData {
  day: string;
  scheduled: number;
  walkIn: number;
}

interface StaffActivity {
  id: string;
  name: string;
  role: string;
  department: string;
  lastActive: string;
  status: 'active' | 'recent' | 'idle';
  icon: 'heart' | 'calendar' | 'none';
}

const TRAFFIC_DATA: PatientTrafficData[] = [
  { day: 'Pzt', scheduled: 38, walkIn: 22 },
  { day: 'Sal', scheduled: 45, walkIn: 26 },
  { day: 'Çar', scheduled: 47, walkIn: 28 },
  { day: 'Per', scheduled: 52, walkIn: 30 },
  { day: 'Cum', scheduled: 41, walkIn: 24 },
  { day: 'Cmt', scheduled: 18, walkIn: 8 },
  { day: 'Paz', scheduled: 12, walkIn: 6 },
];

const STAFF_ACTIVITY: StaffActivity[] = [
  {
    id: 'staff-001',
    name: 'Dr. Canan Erçetin',
    role: 'Doktor',
    department: 'Kardiyoloji',
    lastActive: 'Şu an aktif',
    status: 'active',
    icon: 'heart',
  },
  {
    id: 'staff-002',
    name: 'Hemşire Demir',
    role: 'Hemşire',
    department: 'Yoğun Bakım',
    lastActive: '2 dk önce',
    status: 'recent',
    icon: 'none',
  },
  {
    id: 'staff-003',
    name: 'Selin Kaya',
    role: 'Resepsiyon',
    department: 'Resepsiyon',
    lastActive: '5 dk önce',
    status: 'recent',
    icon: 'calendar',
  },
  {
    id: 'staff-004',
    name: 'Murat Arslan',
    role: 'Eczacı',
    department: 'Eczane',
    lastActive: '12 dk önce · Boşta',
    status: 'idle',
    icon: 'none',
  },
  {
    id: 'staff-005',
    name: 'Fatima Nasir',
    role: 'Faturalama',
    department: 'Mali İşler',
    lastActive: '18 dk önce',
    status: 'idle',
    icon: 'none',
  },
];

export function YonetimPaneli() {
  const navigate = useNavigate();
  const [activeRange, setActiveRange] = useState<TimeRange>('week');
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const target = 45;
  const maxValue = Math.max(...TRAFFIC_DATA.map(d => d.scheduled + d.walkIn));
  const chartHeight = 240;

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
            Yönetim Paneli
          </h1>
          <p style={{ color: 'var(--mb-text-muted)' }}>
            Gerçek zamanlı operasyonel görünüm · Son güncelleme 14:52
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Time Range Tabs */}
          <div
            className="flex gap-1 p-1 rounded-lg"
            style={{ backgroundColor: 'var(--mb-surface)', border: '1px solid var(--mb-border)' }}
          >
            {[
              { id: 'today' as TimeRange, label: 'Bugün' },
              { id: 'week' as TimeRange, label: 'Bu Hafta' },
              { id: 'month' as TimeRange, label: 'Bu Ay' },
              { id: 'custom' as TimeRange, label: 'Özel ▼' },
            ].map(range => (
              <button
                key={range.id}
                onClick={() => setActiveRange(range.id)}
                className="px-4 py-2 rounded text-sm font-medium transition-all"
                style={{
                  backgroundColor: activeRange === range.id ? 'var(--mb-surface-card)' : 'transparent',
                  color: activeRange === range.id ? 'var(--mb-primary)' : 'var(--mb-text-muted)',
                  boxShadow: activeRange === range.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                {range.label}
              </button>
            ))}
          </div>

          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium border"
            style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
          >
            <Download className="w-4 h-4" />
            📥 Rapor İndir (PDF)
          </button>

          <button
            onClick={() => navigate('/personel-yonetimi')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
            style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
          >
            <Users className="w-4 h-4" />
            👥 Personel Yönetimi
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-5 gap-4">
        {/* KPI 1 - Patient Count */}
        <div
          className="p-5 rounded-lg border cursor-pointer hover:shadow-md transition-shadow"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          onClick={() => navigate('/yonetim/hasta-sayisi')}
        >
          <div className="text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
            Bugün Hasta Sayısı
          </div>
          <div className="text-3xl font-bold mb-2" style={{ color: 'var(--mb-text)' }}>
            47
          </div>
          <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--mb-success)' }}>
            <TrendingUp className="w-3 h-3" />
            <span>↑ +12% geçen haftaya göre</span>
          </div>
        </div>

        {/* KPI 2 - Active Appointments */}
        <div
          className="p-5 rounded-lg border cursor-pointer hover:shadow-md transition-shadow"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          onClick={() => navigate('/yonetim/randevular')}
        >
          <div className="text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
            Aktif Randevu
          </div>
          <div className="text-3xl font-bold mb-2" style={{ color: 'var(--mb-text)' }}>
            62
          </div>
          <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--mb-success)' }}>
            <TrendingUp className="w-3 h-3" />
            <span>↑ +5 vs dün</span>
          </div>
        </div>

        {/* KPI 3 - Arrival Rate */}
        <div
          className="p-5 rounded-lg border cursor-pointer hover:shadow-md transition-shadow"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          onClick={() => navigate('/yonetim/gelis-orani')}
        >
          <div className="text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
            Geliş / No-show Oranı
          </div>
          <div className="text-3xl font-bold mb-2" style={{ color: 'var(--mb-success)' }}>
            87%
          </div>
          <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
            Hedef: 85%
          </div>
        </div>

        {/* KPI 4 - Revenue */}
        <div
          className="p-5 rounded-lg border cursor-pointer hover:shadow-md transition-shadow"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          onClick={() => navigate('/yonetim/gelir')}
        >
          <div className="text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
            Bu Hafta Gelir
          </div>
          <div className="text-3xl font-bold mb-2" style={{ color: 'var(--mb-text)' }}>
            ₺142.350
          </div>
          <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--mb-success)' }}>
            <TrendingUp className="w-3 h-3" />
            <span>↑ +18% geçen haftaya göre</span>
          </div>
        </div>

        {/* KPI 5 - Pending Claims */}
        <div
          className="p-5 rounded-lg border cursor-pointer hover:shadow-md transition-shadow"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: '#F59E0B' }}
          onClick={() => navigate('/talepler')}
        >
          <div className="text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
            Bekleyen Sigorta Talebi
          </div>
          <div className="text-3xl font-bold mb-2" style={{ color: '#F59E0B' }}>
            12
          </div>
          <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
            +3 yeni · 4 gecikmeli · <span style={{ color: 'var(--mb-primary)' }}>İncele →</span>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left - Patient Traffic Chart */}
        <div
          className="col-span-2 p-6 rounded-lg border"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
              Son 7 Gün Hasta Trafiği
            </h3>
            <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
              Günlük gelen vs randevulu hasta karşılaştırması
            </p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-6 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--mb-primary)' }} />
              <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Randevulu
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#93C5FD' }} />
              <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Walk-in
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 border-t-2 border-dashed" style={{ borderColor: 'var(--mb-success)' }} />
              <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Hedef
              </span>
            </div>
          </div>

          {/* Chart */}
          <div className="relative" style={{ height: `${chartHeight}px` }}>
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs" style={{ color: 'var(--mb-text-muted)', width: '30px' }}>
              {[80, 60, 40, 20, 0].map(val => (
                <div key={val} className="text-right">
                  {val}
                </div>
              ))}
            </div>

            {/* Target line */}
            <div
              className="absolute left-10 right-0 border-t-2 border-dashed"
              style={{
                borderColor: 'var(--mb-success)',
                top: `${chartHeight - (target / maxValue) * chartHeight}px`,
              }}
            />

            {/* Bars */}
            <div className="absolute left-10 right-0 top-0 bottom-0 flex items-end justify-around">
              {TRAFFIC_DATA.map((data, idx) => {
                const scheduledHeight = (data.scheduled / maxValue) * chartHeight;
                const walkInHeight = (data.walkIn / maxValue) * chartHeight;
                const isToday = data.day === 'Çar';

                return (
                  <div
                    key={idx}
                    className="flex flex-col items-center gap-2"
                    style={{ width: '12%' }}
                    onMouseEnter={() => setHoveredBar(idx)}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    {/* Tooltip */}
                    {hoveredBar === idx && (
                      <div
                        className="absolute px-3 py-2 rounded-lg shadow-lg text-xs whitespace-nowrap z-10"
                        style={{
                          backgroundColor: 'var(--mb-surface-card)',
                          border: '1px solid var(--mb-border)',
                          bottom: `${Math.max(scheduledHeight, walkInHeight) + 40}px`,
                        }}
                      >
                        <div className="font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
                          {data.day}
                        </div>
                        <div style={{ color: 'var(--mb-primary)' }}>
                          Randevulu: {data.scheduled}
                        </div>
                        <div style={{ color: '#93C5FD' }}>
                          Walk-in: {data.walkIn}
                        </div>
                        <div className="font-semibold mt-1" style={{ color: 'var(--mb-text)' }}>
                          Toplam: {data.scheduled + data.walkIn}
                        </div>
                      </div>
                    )}

                    {/* Bars */}
                    <div className="flex gap-1 items-end" style={{ height: `${chartHeight}px` }}>
                      {/* Scheduled bar */}
                      <div
                        className="rounded-t transition-all"
                        style={{
                          width: '20px',
                          height: `${scheduledHeight}px`,
                          backgroundColor: isToday ? 'var(--mb-primary)' : '#3B82F6',
                          opacity: hoveredBar === idx ? 1 : isToday ? 1 : 0.8,
                        }}
                      />
                      {/* Walk-in bar */}
                      <div
                        className="rounded-t transition-all"
                        style={{
                          width: '20px',
                          height: `${walkInHeight}px`,
                          backgroundColor: '#93C5FD',
                          opacity: hoveredBar === idx ? 1 : 0.8,
                        }}
                      />
                    </div>

                    {/* Day label */}
                    <div
                      className="text-xs font-medium"
                      style={{
                        color: isToday ? 'var(--mb-primary)' : 'var(--mb-text-muted)',
                        fontWeight: isToday ? 600 : 400,
                      }}
                    >
                      {data.day}
                      {isToday && (
                        <div
                          className="w-1.5 h-1.5 rounded-full mx-auto mt-1"
                          style={{ backgroundColor: 'var(--mb-primary)' }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right - Staff Activity */}
        <div
          className="p-6 rounded-lg border"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold" style={{ color: 'var(--mb-text)' }}>
              Personel Aktivitesi
            </h3>
            <span
              className="px-3 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: '#D1FAE5', color: '#065F46' }}
            >
              8 çevrimiçi
            </span>
          </div>
          <p className="text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
            Son 1 saatlik aktif kullanıcılar
          </p>

          <div className="space-y-3">
            {STAFF_ACTIVITY.map(staff => (
              <div
                key={staff.id}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                style={{ backgroundColor: staff.status === 'active' ? 'var(--mb-accent)' : 'transparent' }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-semibold text-sm"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  {staff.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm mb-0.5" style={{ color: 'var(--mb-text)' }}>
                    {staff.name}
                  </div>
                  <div className="text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                    {staff.department}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                    {staff.icon === 'heart' && <Heart className="w-3 h-3" style={{ color: 'var(--mb-success)' }} />}
                    {staff.icon === 'calendar' && <Calendar className="w-3 h-3" />}
                    <span>{staff.lastActive}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => navigate('/personel-yonetimi')}
            className="w-full mt-4 py-2 text-sm font-medium hover:underline"
            style={{ color: 'var(--mb-primary)' }}
          >
            Tüm personeli gör →
          </button>
        </div>
      </div>

      {/* Pending Claims Section */}
      <div
        className="p-6 rounded-lg border"
        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
              Bekleyen Sigorta Talepleri
            </h3>
            <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
              12 talep · ₺34.580 toplam · 4 talep gecikmeli
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-lg border"
              style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
            >
              <Search className="w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
              <input
                type="text"
                placeholder="Talep no ara..."
                className="bg-transparent outline-none text-sm"
                style={{ color: 'var(--mb-text)', width: '150px' }}
              />
            </div>
            <button
              onClick={() => navigate('/talepler')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
              style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
            >
              <Plus className="w-4 h-4" />
              Yeni Talep
            </button>
          </div>
        </div>

        <div className="text-center py-8" style={{ color: 'var(--mb-text-muted)' }}>
          <p className="mb-4">Bekleyen sigorta talepleri burada görüntülenecek</p>
          <button
            onClick={() => navigate('/talepler')}
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium mx-auto"
            style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
          >
            Tüm Talepleri Görüntüle
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
