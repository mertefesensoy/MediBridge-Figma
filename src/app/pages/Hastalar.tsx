import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Search, Phone, AlertCircle, Users } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';

export function Hastalar() {
  const { patients, timelineEntries, activeUser } = useApp();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const isDoctor = activeUser.role === 'doktor';

  // Check if patient has critical timeline entries
  const hasCriticalEntry = (patientId: string) => {
    return timelineEntries.some(
      entry => entry.patientId === patientId && entry.severity === 'kritik'
    );
  };

  // Filter patients
  const filteredPatients = patients.filter(patient => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        patient.name.toLowerCase().includes(query) ||
        patient.mrn.toLowerCase().includes(query) ||
        patient.phone?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  if (isDoctor) {
    // Doctor view - Grid layout
    return (
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
            Hastalarım
          </h1>
          <p style={{ color: 'var(--mb-text-muted)' }}>
            Toplam {filteredPatients.length} hasta
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: 'var(--mb-text-muted)' }}
          />
          <input
            type="text"
            placeholder="Hasta ara... (Ad, MRN, telefon)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border outline-none focus:ring-2"
            style={{
              backgroundColor: 'var(--mb-surface-card)',
              borderColor: 'var(--mb-border)',
              color: 'var(--mb-text)',
            }}
          />
        </div>

        {/* Filter Chips */}
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'Tüm Hastalarım' },
            { id: 'today', label: 'Bugün Görülecek' },
            { id: 'critical', label: 'Kritik Uyarı Olanlar' },
            { id: 'recent', label: 'Son 7 Gün' },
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

        {/* Patient Grid */}
        {filteredPatients.length === 0 ? (
          <EmptyState
            icon={<Users className="w-12 h-12" />}
            title="Henüz hasta atanmamış"
            description="Resepsiyondan size hasta yönlendirilecek veya randevu sistemi üzerinden hasta atanacaktır."
          />
        ) : (
          <div className="grid grid-cols-3 gap-4">
          {filteredPatients.map(patient => (
            <button
              key={patient.id}
              onClick={() => navigate(`/hastalar/${patient.id}`)}
              className="p-4 rounded-lg border text-left transition-all hover:shadow-md relative"
              style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
            >
              {/* Critical Badge */}
              {hasCriticalEntry(patient.id) && (
                <div
                  className="absolute top-3 right-3 w-3 h-3 rounded-full"
                  style={{ backgroundColor: 'var(--mb-danger)' }}
                />
              )}

              {/* Avatar */}
              <div className="flex items-start gap-4 mb-3">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  {patient.name
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
                    {patient.name}
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    {patient.mrn} · {patient.age} · {patient.gender}
                  </p>
                </div>
              </div>

              {/* Department */}
              <div
                className="inline-block px-3 py-1 rounded-full text-xs mb-2"
                style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-primary)' }}
              >
                Kardiyoloji
              </div>

              {/* Last Visit */}
              <p className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                Son ziyaret: 10 Mayıs 2026
              </p>
            </button>
          ))}
        </div>
        )}
      </div>
    );
  }

  // Reception view - List layout
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
          Hastalar
        </h1>
        <p style={{ color: 'var(--mb-text-muted)' }}>
          Toplam {patients.length} hasta kaydı
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
          style={{ color: 'var(--mb-text-muted)' }}
        />
        <input
          type="text"
          placeholder="Hasta ara..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-lg border outline-none focus:ring-2"
          style={{
            backgroundColor: 'var(--mb-surface-card)',
            borderColor: 'var(--mb-border)',
            color: 'var(--mb-text)',
          }}
        />
      </div>

      {/* Patient List */}
      {filteredPatients.length === 0 ? (
        <EmptyState
          icon={<Users className="w-12 h-12" />}
          title="Hasta kaydı bulunamadı"
          description="Sistemde kayıtlı hasta bulunmuyor. Yeni hasta kaydı oluşturabilirsiniz."
        />
      ) : (
        <div className="space-y-3">
        {filteredPatients.map(patient => (
          <div
            key={patient.id}
            className="p-4 rounded-lg border hover:shadow-sm transition-shadow cursor-pointer"
            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                    {patient.name}
                  </h3>
                  <span
                    className="px-2 py-0.5 rounded text-xs"
                    style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-primary)' }}
                  >
                    {patient.mrn}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                  <div style={{ color: 'var(--mb-text-muted)' }}>
                    <span className="inline-block w-20">Yaş:</span>
                    <span style={{ color: 'var(--mb-text)' }}>{patient.age}</span>
                  </div>
                  <div style={{ color: 'var(--mb-text-muted)' }}>
                    <span className="inline-block w-20">Cinsiyet:</span>
                    <span style={{ color: 'var(--mb-text)' }}>{patient.gender}</span>
                  </div>
                  <div style={{ color: 'var(--mb-text-muted)' }}>
                    <span className="inline-block w-20">Sigorta:</span>
                    <span style={{ color: 'var(--mb-text)' }}>{patient.insurance}</span>
                  </div>
                  {patient.phone && (
                    <div className="flex items-center gap-1" style={{ color: 'var(--mb-text-muted)' }}>
                      <Phone className="w-3 h-3" />
                      <span style={{ color: 'var(--mb-text)' }}>{patient.phone}</span>
                    </div>
                  )}
                </div>
                {patient.allergies && (
                  <div className="flex items-center gap-1 mt-2 text-sm" style={{ color: 'var(--mb-danger)' }}>
                    <AlertCircle className="w-4 h-4" />
                    <span>Alerji: {patient.allergies}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
