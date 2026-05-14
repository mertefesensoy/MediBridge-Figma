import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

type TimelineTab = 'all' | 'notes' | 'vitals' | 'lab';

export function HastalarimDetail() {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const { patients, timelineEntries } = useApp();
  const [activeTab, setActiveTab] = useState<TimelineTab>('all');

  const patient = patients.find(p => p.id === patientId);

  if (!patient) {
    return (
      <div className="p-6">
        <p style={{ color: 'var(--mb-text-muted)' }}>Hasta bulunamadı</p>
      </div>
    );
  }

  // Filter timeline entries - nurse only sees: Vital, Lab, Clinical Notes
  // NO billing, NO prescription editing
  const nurseRelevantEntries = timelineEntries
    .filter(entry => entry.patientId === patientId)
    .filter(entry =>
      entry.type === 'vital' ||
      entry.type === 'lab' ||
      entry.type === 'note'
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const filteredEntries = nurseRelevantEntries.filter(entry => {
    if (activeTab === 'all') return true;
    if (activeTab === 'notes') return entry.type === 'note';
    if (activeTab === 'vitals') return entry.type === 'vital';
    if (activeTab === 'lab') return entry.type === 'lab';
    return true;
  });

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} dk önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    return `${diffDays} gün önce`;
  };

  const getRoleBadgeColor = (role: string) => {
    if (role.toLowerCase().includes('hemsire')) return { bg: '#14B8A6', text: 'white' };
    if (role.toLowerCase().includes('doktor')) return { bg: 'var(--mb-primary)', text: 'white' };
    return { bg: '#6B7280', text: 'white' };
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col">
      {/* Top Bar */}
      <div
        className="px-6 py-4 border-b flex items-center justify-between"
        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/hastalarim')}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5" style={{ color: 'var(--mb-text)' }} />
          </button>
          <div>
            <h1 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
              {patient.name}
            </h1>
            <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
              {patient.mrn} · {patient.age} yaş · {patient.gender === 'K' ? 'Kadın' : 'Erkek'}
            </p>
          </div>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
          style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
        >
          <Plus className="w-5 h-5" />
          Yeni Vital Kaydı
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Left Sidebar - Patient Info */}
        <div
          className="w-80 border-r overflow-y-auto"
          style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
        >
          <div className="p-6 space-y-6">
            {/* Vitals Card */}
            <div
              className="p-4 rounded-lg border"
              style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
            >
              <h3 className="font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                Son Vital Bulgular
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    Tansiyon
                  </span>
                  <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                    128/82 mmHg
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    Nabız
                  </span>
                  <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                    92 bpm
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    Ateş
                  </span>
                  <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                    37.2°C
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    SpO2
                  </span>
                  <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                    96%
                  </span>
                </div>
              </div>
            </div>

            {/* Patient Info Card */}
            <div
              className="p-4 rounded-lg border"
              style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
            >
              <h3 className="font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
                Hasta Bilgileri
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--mb-text-muted)' }}>Oda</span>
                  <span style={{ color: 'var(--mb-text)' }}>402</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--mb-text-muted)' }}>Telefon</span>
                  <span style={{ color: 'var(--mb-text)' }}>{patient.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--mb-text-muted)' }}>Alerjiler</span>
                  <span style={{ color: 'var(--mb-danger)' }}>{patient.allergies}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right - Timeline */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-6 pt-6">
            <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
              Hasta Takip Akışı
            </h2>

            {/* Tabs */}
            <div className="flex gap-2 border-b" style={{ borderColor: 'var(--mb-border)' }}>
              {[
                { id: 'all' as TimelineTab, label: 'Tümü' },
                { id: 'notes' as TimelineTab, label: 'Notlar' },
                { id: 'vitals' as TimelineTab, label: 'Vital' },
                { id: 'lab' as TimelineTab, label: 'Lab Sonuç' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-4 py-2 font-medium text-sm transition-colors relative"
                  style={{
                    color: activeTab === tab.id ? 'var(--mb-primary)' : 'var(--mb-text-muted)',
                  }}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <div
                      className="absolute bottom-0 left-0 right-0 h-0.5"
                      style={{ backgroundColor: 'var(--mb-primary)' }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline Entries */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="space-y-4">
              {filteredEntries.map(entry => (
                <div
                  key={entry.id}
                  className="p-4 rounded-lg border-l-4"
                  style={{
                    backgroundColor: 'var(--mb-surface-card)',
                    borderLeftColor: entry.severity === 'kritik' ? 'var(--mb-danger)' : 'var(--mb-primary)',
                    border: '1px solid var(--mb-border)',
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                        {entry.title}
                      </span>
                      {entry.severity === 'kritik' && (
                        <span
                          className="px-2 py-0.5 rounded text-xs font-medium"
                          style={{ backgroundColor: 'var(--mb-danger)', color: 'white' }}
                        >
                          KRİTİK
                        </span>
                      )}
                    </div>
                    <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                      {getTimeAgo(entry.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm mb-3" style={{ color: 'var(--mb-text-muted)' }}>
                    {entry.content}
                  </p>
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2 py-0.5 rounded text-xs font-medium"
                      style={getRoleBadgeColor(entry.author)}
                    >
                      {entry.author}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                      {new Date(entry.timestamp).toLocaleString('tr-TR')}
                    </span>
                  </div>
                </div>
              ))}

              {filteredEntries.length === 0 && (
                <div className="text-center py-12">
                  <p style={{ color: 'var(--mb-text-muted)' }}>Bu kategoride kayıt bulunmuyor</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
