import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Plus, ArrowRight, Users, AlertCircle, Beaker, Activity } from 'lucide-react';
import { toast } from 'sonner';

type UpdateStatus = 'KRİTİK' | 'YENİ SONUÇ' | 'VİTAL UYARI' | 'MESAJ';
type PatientStatus = 'KRİTİK' | 'İZLEM' | 'STABİL';

interface PatientUpdate {
  id: string;
  patientId: string;
  patientName: string;
  room: string;
  status: UpdateStatus;
  description: string;
  timestamp: string;
  acknowledged: boolean;
}

interface AssignedPatient {
  id: string;
  name: string;
  room: string;
  bloodPressure: string;
  heartRate: string;
  status: PatientStatus;
}

const MOCK_UPDATES: PatientUpdate[] = [
  {
    id: 'upd-001',
    patientId: 'pat-01',
    patientName: 'Ayşe Yılmaz',
    room: 'Oda 402',
    status: 'KRİTİK',
    description: 'Troponin I: 0.45 ng/mL · Referans <0.04 ng/mL · MI şüphesi',
    timestamp: '2026-05-14T14:45:00',
    acknowledged: false,
  },
  {
    id: 'upd-002',
    patientId: 'pat-02',
    patientName: 'Mehmet Demir',
    room: 'Oda 215',
    status: 'YENİ SONUÇ',
    description: 'Tam Kan Sayımı sonuçları geldi · Tüm değerler normal sınırlarda',
    timestamp: '2026-05-14T14:30:00',
    acknowledged: true,
  },
  {
    id: 'upd-003',
    patientId: 'pat-03',
    patientName: 'Zehra Kaya',
    room: 'Oda 308',
    status: 'VİTAL UYARI',
    description: 'Tansiyon ölçümü: 145/95 mmHg · Hipertansiyon eşiği üzerinde',
    timestamp: '2026-05-14T14:15:00',
    acknowledged: false,
  },
];

const ASSIGNED_PATIENTS: AssignedPatient[] = [
  {
    id: 'pat-01',
    name: 'Ayşe Yılmaz',
    room: 'Oda 402',
    bloodPressure: '128/82',
    heartRate: '92',
    status: 'KRİTİK',
  },
  {
    id: 'pat-02',
    name: 'Mehmet Demir',
    room: 'Oda 215',
    bloodPressure: '118/76',
    heartRate: '72',
    status: 'STABİL',
  },
  {
    id: 'pat-03',
    name: 'Zehra Kaya',
    room: 'Oda 308',
    bloodPressure: '145/95',
    heartRate: '88',
    status: 'İZLEM',
  },
  {
    id: 'pat-04',
    name: 'Can Öztürk',
    room: 'Oda 112',
    bloodPressure: '122/78',
    heartRate: '68',
    status: 'STABİL',
  },
];

export function KomutaMerkezi() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('all');
  const [updates, setUpdates] = useState(MOCK_UPDATES);

  const criticalUpdate = updates.find(u => u.status === 'KRİTİK' && !u.acknowledged);

  const filteredUpdates = updates.filter(update => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'critical') return update.status === 'KRİTİK';
    if (activeFilter === 'new-results') return update.status === 'YENİ SONUÇ';
    if (activeFilter === 'vital') return update.status === 'VİTAL UYARI';
    if (activeFilter === 'message') return update.status === 'MESAJ';
    return true;
  });

  const handleAcknowledge = () => {
    if (!criticalUpdate) return;
    setUpdates(prev =>
      prev.map(u => (u.id === criticalUpdate.id ? { ...u, acknowledged: true } : u))
    );
    toast.success('Uyarı onaylandı', {
      description: 'Kritik lab sonucu sisteme kaydedildi',
    });
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 60) return `${diffMins} dk önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    return `${Math.floor(diffHours / 24)} gün önce`;
  };

  const updateStatusColors: Record<UpdateStatus, { bg: string; text: string }> = {
    KRİTİK: { bg: '#FEE2E2', text: '#991B1B' },
    'YENİ SONUÇ': { bg: '#DBEAFE', text: '#1E40AF' },
    'VİTAL UYARI': { bg: '#FEF3C7', text: '#92400E' },
    MESAJ: { bg: '#E5E7EB', text: '#374151' },
  };

  const patientStatusColors: Record<PatientStatus, { bg: string; text: string; dot: string }> = {
    KRİTİK: { bg: '#FEE2E2', text: '#991B1B', dot: '#DC2626' },
    İZLEM: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
    STABİL: { bg: '#D1FAE5', text: '#065F46', dot: '#10B981' },
  };

  const criticalCount = updates.filter(u => u.status === 'KRİTİK' && !u.acknowledged).length;
  const todayLabCount = updates.filter(u => u.status === 'YENİ SONUÇ' || u.status === 'KRİTİK').length;
  const vitalWarnings = updates.filter(u => u.status === 'VİTAL UYARI' && !u.acknowledged).length;

  return (
    <div className="flex flex-col h-[calc(100vh-80px)]">
      {/* Critical Alert Banner */}
      {criticalUpdate && (
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ backgroundColor: '#DC2626', color: 'white' }}
        >
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 flex-shrink-0" />
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-semibold tracking-wider uppercase">
                  KRİTİK UYARI · ACİL MÜDAHALE GEREKLİ
                </span>
                <span className="font-bold">
                  {criticalUpdate.room.toUpperCase()} · {criticalUpdate.patientName.toUpperCase()} · TROPONIN I
                  YÜKSEK (0.45 ng/mL)
                </span>
              </div>
              <div style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '13px' }}>
                Lab sistemi tarafından 14:45'te işaretlendi · {getTimeAgo(criticalUpdate.timestamp)} · Henüz
                onaylanmadı
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-xs text-right" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              10 dk içinde otomatik tırmanış
            </div>
            <button
              onClick={handleAcknowledge}
              className="px-4 py-2 rounded-lg font-medium"
              style={{ backgroundColor: 'white', color: '#DC2626' }}
            >
              ONAYLA
            </button>
            <button
              onClick={() => navigate('/hastalarim/pat-01')}
              className="px-4 py-2 rounded-lg font-medium flex items-center gap-2 border"
              style={{ borderColor: 'white', color: 'white' }}
            >
              Hastaya Git
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="px-6 pt-6">
        <div className="grid grid-cols-4 gap-4">
          <div
            className="px-6 py-4 rounded-lg border"
            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          >
            <div className="text-3xl font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
              {ASSIGNED_PATIENTS.length}
            </div>
            <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
              Atanmış Hastalar
            </div>
            <div className="text-xs" style={{ color: 'var(--mb-success)' }}>
              +2 bugün
            </div>
          </div>

          <div
            className="px-6 py-4 rounded-lg border"
            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          >
            <div className="text-3xl font-semibold mb-1" style={{ color: '#DC2626' }}>
              {criticalCount}
            </div>
            <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
              Bekleyen Kritik Uyarı
            </div>
            <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
              1 acil, 2 yüksek öncelik
            </div>
          </div>

          <div
            className="px-6 py-4 rounded-lg border"
            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          >
            <div className="text-3xl font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
              {todayLabCount}
            </div>
            <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
              Bugün Gelen Lab
            </div>
            <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
              5 normal, 2 anormal, 1 kritik
            </div>
          </div>

          <div
            className="px-6 py-4 rounded-lg border"
            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          >
            <div className="text-3xl font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
              {vitalWarnings}
            </div>
            <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
              Vital Bulgu Uyarısı
            </div>
            <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
              Son 1 saat içinde
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="flex-1 px-6 py-6 flex gap-6 overflow-hidden">
        {/* Left - Live Feed */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--mb-text)' }}>
              Canlı Akış · Hasta Güncellemeleri
            </h2>
          </div>

          {/* Filter Chips */}
          <div className="flex gap-2 mb-4">
            {[
              { id: 'all', label: 'Tümü' },
              { id: 'critical', label: 'Kritik' },
              { id: 'new-results', label: 'Yeni Sonuçlar' },
              { id: 'vital', label: 'Vital' },
              { id: 'message', label: 'Mesaj' },
            ].map(filter => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  backgroundColor: activeFilter === filter.id ? 'var(--mb-primary)' : 'var(--mb-surface)',
                  color: activeFilter === filter.id ? 'white' : 'var(--mb-text)',
                  border: `1px solid ${activeFilter === filter.id ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
                }}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Feed */}
          <div className="flex-1 overflow-y-auto space-y-3">
            {filteredUpdates.map(update => (
              <div
                key={update.id}
                className="p-4 rounded-lg border"
                style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-semibold text-sm"
                    style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                  >
                    {update.patientName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                          {update.patientName}
                        </span>
                        <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                          · {update.room}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded text-xs font-medium"
                          style={{
                            backgroundColor: updateStatusColors[update.status]?.bg,
                            color: updateStatusColors[update.status]?.text,
                          }}
                        >
                          {update.status}
                        </span>
                      </div>
                      <span className="text-sm flex-shrink-0" style={{ color: 'var(--mb-text-muted)' }}>
                        {getTimeAgo(update.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                      {update.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-medium"
                        style={{
                          color: update.acknowledged
                            ? 'var(--mb-success)'
                            : update.status === 'KRİTİK'
                            ? 'var(--mb-danger)'
                            : '#F59E0B',
                        }}
                      >
                        {update.acknowledged
                          ? 'Otomatik onaylandı'
                          : update.status === 'KRİTİK'
                          ? 'Henüz onaylanmadı'
                          : 'Onayınızı bekliyor'}
                      </span>
                      <button
                        onClick={() => navigate(`/hastalarim/${update.patientId}`)}
                        className="text-sm font-medium hover:underline"
                        style={{ color: 'var(--mb-primary)' }}
                      >
                        Detay →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right - Assigned Patients */}
        <div className="w-80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--mb-text)' }}>
                Atanan Hastalar
              </h2>
              <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                {ASSIGNED_PATIENTS.length} aktif
              </p>
            </div>
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium"
              style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
            >
              <Plus className="w-4 h-4" />
              Yeni Vital
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {ASSIGNED_PATIENTS.map(patient => (
              <div
                key={patient.id}
                className="p-4 rounded-lg border relative overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                onClick={() => navigate(`/hastalarim/${patient.id}`)}
              >
                {/* Status indicator dot */}
                <div
                  className="absolute left-0 top-0 bottom-0 w-1"
                  style={{ backgroundColor: patientStatusColors[patient.status]?.dot }}
                />

                <div className="flex items-start gap-3 pl-2">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-semibold text-sm"
                    style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                  >
                    {patient.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium mb-1" style={{ color: 'var(--mb-text)' }}>
                      {patient.name}
                    </div>
                    <div className="text-sm mb-2" style={{ color: 'var(--mb-text-muted)' }}>
                      {patient.room}
                    </div>
                    <div className="text-xs mb-2" style={{ color: 'var(--mb-text-muted)' }}>
                      TA {patient.bloodPressure} · KH {patient.heartRate}
                    </div>
                    <span
                      className="inline-block px-2 py-0.5 rounded text-xs font-medium"
                      style={{
                        backgroundColor: patientStatusColors[patient.status]?.bg,
                        color: patientStatusColors[patient.status]?.text,
                      }}
                    >
                      {patient.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
