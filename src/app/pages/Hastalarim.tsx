import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

type PatientStatus = 'KRİTİK' | 'İZLEM' | 'STABİL';

interface AssignedPatient {
  id: string;
  name: string;
  mrn: string;
  room: string;
  age: number;
  bloodPressure: string;
  heartRate: string;
  temperature: string;
  spo2: string;
  status: PatientStatus;
}

const ASSIGNED_PATIENTS: AssignedPatient[] = [
  {
    id: 'pat-01',
    name: 'Ayşe Yılmaz',
    mrn: 'MR-04823',
    room: 'Oda 402',
    age: 42,
    bloodPressure: '128/82',
    heartRate: '92',
    temperature: '37.2',
    spo2: '96',
    status: 'KRİTİK',
  },
  {
    id: 'pat-02',
    name: 'Mehmet Demir',
    mrn: 'MR-05129',
    room: 'Oda 215',
    age: 58,
    bloodPressure: '118/76',
    heartRate: '72',
    temperature: '36.8',
    spo2: '98',
    status: 'STABİL',
  },
  {
    id: 'pat-03',
    name: 'Zehra Kaya',
    mrn: 'MR-06734',
    room: 'Oda 308',
    age: 35,
    bloodPressure: '145/95',
    heartRate: '88',
    temperature: '36.9',
    spo2: '97',
    status: 'İZLEM',
  },
  {
    id: 'pat-04',
    name: 'Can Öztürk',
    mrn: 'MR-07221',
    room: 'Oda 112',
    age: 28,
    bloodPressure: '122/78',
    heartRate: '68',
    temperature: '36.7',
    spo2: '99',
    status: 'STABİL',
  },
  {
    id: 'pat-05',
    name: 'Selin Aksoy',
    mrn: 'MR-08445',
    room: 'Oda 201',
    age: 52,
    bloodPressure: '135/88',
    heartRate: '76',
    temperature: '37.0',
    spo2: '95',
    status: 'İZLEM',
  },
  {
    id: 'pat-06',
    name: 'Burak Yıldız',
    mrn: 'MR-09112',
    room: 'Oda 156',
    age: 45,
    bloodPressure: '120/80',
    heartRate: '70',
    temperature: '36.6',
    spo2: '98',
    status: 'STABİL',
  },
];

export function Hastalarim() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredPatients = ASSIGNED_PATIENTS.filter(patient => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.room.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      activeFilter === 'all' ||
      (activeFilter === 'critical' && patient.status === 'KRİTİK') ||
      (activeFilter === 'monitoring' && patient.status === 'İZLEM') ||
      (activeFilter === 'stable' && patient.status === 'STABİL');

    return matchesSearch && matchesFilter;
  });

  const patientStatusColors: Record<PatientStatus, { bg: string; text: string; border: string }> = {
    KRİTİK: { bg: '#FEE2E2', text: '#991B1B', border: '#DC2626' },
    İZLEM: { bg: '#FEF3C7', text: '#92400E', border: '#F59E0B' },
    STABİL: { bg: '#D1FAE5', text: '#065F46', border: '#10B981' },
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
          Atanmış Hastalarım
        </h1>
        <p style={{ color: 'var(--mb-text-muted)' }}>
          Toplam {ASSIGNED_PATIENTS.length} hasta · {filteredPatients.length} görüntüleniyor
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 rounded-lg"
          style={{ backgroundColor: 'var(--mb-surface)', border: '1px solid var(--mb-border)' }}
        >
          <Search className="w-5 h-5" style={{ color: 'var(--mb-text-muted)' }} />
          <input
            type="text"
            placeholder="İsim, MRN veya oda numarası ile ara..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none"
            style={{ color: 'var(--mb-text)' }}
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'Tümü' },
          { id: 'critical', label: 'Kritik' },
          { id: 'monitoring', label: 'İzlem' },
          { id: 'stable', label: 'Stabil' },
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPatients.map(patient => (
          <div
            key={patient.id}
            onClick={() => navigate(`/hastalarim/${patient.id}`)}
            className="p-5 rounded-lg border-2 cursor-pointer hover:shadow-lg transition-all"
            style={{
              backgroundColor: 'var(--mb-surface-card)',
              borderColor: patientStatusColors[patient.status]?.border,
            }}
          >
            {/* Header */}
            <div className="flex items-start gap-4 mb-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-xl font-bold"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                {patient.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--mb-text)' }}>
                  {patient.name}
                </h3>
                <p className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  {patient.mrn} · {patient.age} yaş
                </p>
                <p className="text-sm font-medium" style={{ color: 'var(--mb-primary)' }}>
                  {patient.room}
                </p>
              </div>
            </div>

            {/* Vitals Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: 'var(--mb-surface)' }}
              >
                <div className="text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  Tansiyon
                </div>
                <div className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                  {patient.bloodPressure}
                </div>
              </div>
              <div
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: 'var(--mb-surface)' }}
              >
                <div className="text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  Nabız
                </div>
                <div className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                  {patient.heartRate} bpm
                </div>
              </div>
              <div
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: 'var(--mb-surface)' }}
              >
                <div className="text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  Ateş
                </div>
                <div className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                  {patient.temperature}°C
                </div>
              </div>
              <div
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: 'var(--mb-surface)' }}
              >
                <div className="text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  SpO2
                </div>
                <div className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                  {patient.spo2}%
                </div>
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex justify-end">
              <span
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: patientStatusColors[patient.status]?.bg,
                  color: patientStatusColors[patient.status]?.text,
                }}
              >
                {patient.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
