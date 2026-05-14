import { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';

type VitalType = 'bloodPressure' | 'pulse' | 'temperature' | 'spo2' | 'all';

interface VitalReading {
  id: string;
  patientId: string;
  timestamp: string;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  pulse: number;
  temperature: number;
  spo2: number;
  author: string;
}

const MOCK_PATIENTS = [
  { id: 'pat-01', name: 'Ayşe Yılmaz', room: 'Oda 402' },
  { id: 'pat-02', name: 'Mehmet Demir', room: 'Oda 215' },
  { id: 'pat-03', name: 'Zehra Kaya', room: 'Oda 308' },
];

const MOCK_VITALS: VitalReading[] = [
  {
    id: 'vr-001',
    patientId: 'pat-01',
    timestamp: '2026-05-14T14:00:00',
    bloodPressureSystolic: 128,
    bloodPressureDiastolic: 82,
    pulse: 92,
    temperature: 37.2,
    spo2: 96,
    author: 'Hemşire Demir',
  },
  {
    id: 'vr-002',
    patientId: 'pat-01',
    timestamp: '2026-05-14T08:00:00',
    bloodPressureSystolic: 125,
    bloodPressureDiastolic: 80,
    pulse: 88,
    temperature: 37.0,
    spo2: 97,
    author: 'Hemşire Demir',
  },
  {
    id: 'vr-003',
    patientId: 'pat-01',
    timestamp: '2026-05-13T14:00:00',
    bloodPressureSystolic: 130,
    bloodPressureDiastolic: 85,
    pulse: 90,
    temperature: 37.1,
    spo2: 95,
    author: 'Hemşire Kaya',
  },
  {
    id: 'vr-004',
    patientId: 'pat-01',
    timestamp: '2026-05-13T08:00:00',
    bloodPressureSystolic: 122,
    bloodPressureDiastolic: 78,
    pulse: 86,
    temperature: 36.9,
    spo2: 98,
    author: 'Hemşire Demir',
  },
  {
    id: 'vr-005',
    patientId: 'pat-01',
    timestamp: '2026-05-12T14:00:00',
    bloodPressureSystolic: 126,
    bloodPressureDiastolic: 81,
    pulse: 89,
    temperature: 37.0,
    spo2: 96,
    author: 'Hemşire Demir',
  },
  {
    id: 'vr-006',
    patientId: 'pat-01',
    timestamp: '2026-05-12T08:00:00',
    bloodPressureSystolic: 124,
    bloodPressureDiastolic: 79,
    pulse: 85,
    temperature: 36.8,
    spo2: 97,
    author: 'Hemşire Kaya',
  },
  {
    id: 'vr-007',
    patientId: 'pat-01',
    timestamp: '2026-05-11T14:00:00',
    bloodPressureSystolic: 129,
    bloodPressureDiastolic: 83,
    pulse: 91,
    temperature: 37.1,
    spo2: 96,
    author: 'Hemşire Demir',
  },
];

export function VitalTakip() {
  const [selectedPatient, setSelectedPatient] = useState(MOCK_PATIENTS[0].id);
  const [activeTab, setActiveTab] = useState<VitalType>('all');

  const patientVitals = MOCK_VITALS.filter(v => v.patientId === selectedPatient).sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const selectedPatientInfo = MOCK_PATIENTS.find(p => p.id === selectedPatient);

  // Prepare chart data
  const chartData = useMemo(() => {
    const getValue = (reading: VitalReading, type: VitalType) => {
      switch (type) {
        case 'bloodPressure':
          return reading.bloodPressureSystolic;
        case 'pulse':
          return reading.pulse;
        case 'temperature':
          return reading.temperature;
        case 'spo2':
          return reading.spo2;
        default:
          return reading.pulse;
      }
    };

    const getRange = (type: VitalType): [number, number] => {
      switch (type) {
        case 'bloodPressure':
          return [100, 150];
        case 'pulse':
          return [60, 100];
        case 'temperature':
          return [36, 38];
        case 'spo2':
          return [90, 100];
        default:
          return [60, 100];
      }
    };

    const type = activeTab === 'all' ? 'pulse' : activeTab;
    const [minY, maxY] = getRange(type);
    const values = patientVitals.map(v => getValue(v, type));
    const width = 800;
    const height = 300;
    const padding = 40;

    const xStep = (width - 2 * padding) / Math.max(values.length - 1, 1);
    const yScale = (height - 2 * padding) / (maxY - minY);

    const points = values
      .map((value, i) => {
        const x = padding + i * xStep;
        const y = height - padding - (value - minY) * yScale;
        return `${x},${y}`;
      })
      .join(' ');

    return { points, width, height, padding, minY, maxY, values, type };
  }, [patientVitals, activeTab]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
            Vital Bulgular Takibi
          </h1>
          <p style={{ color: 'var(--mb-text-muted)' }}>
            Son 7 gün · {patientVitals.length} ölçüm
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
          style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
        >
          <Plus className="w-5 h-5" />
          Yeni Vital Kaydı
        </button>
      </div>

      {/* Patient Picker */}
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
          Hasta Seç:
        </label>
        <select
          value={selectedPatient}
          onChange={e => setSelectedPatient(e.target.value)}
          className="px-4 py-2 rounded-lg border outline-none"
          style={{
            backgroundColor: 'var(--mb-surface-card)',
            borderColor: 'var(--mb-border)',
            color: 'var(--mb-text)',
          }}
        >
          {MOCK_PATIENTS.map(patient => (
            <option key={patient.id} value={patient.id}>
              {patient.name} · {patient.room}
            </option>
          ))}
        </select>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'bloodPressure' as VitalType, label: 'Tansiyon' },
          { id: 'pulse' as VitalType, label: 'Nabız' },
          { id: 'temperature' as VitalType, label: 'Ateş' },
          { id: 'spo2' as VitalType, label: 'SpO2' },
          { id: 'all' as VitalType, label: 'Tümü' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              backgroundColor: activeTab === tab.id ? 'var(--mb-primary)' : 'var(--mb-surface)',
              color: activeTab === tab.id ? 'white' : 'var(--mb-text)',
              border: `1px solid ${activeTab === tab.id ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div
        className="p-6 rounded-lg border"
        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
      >
        <h3 className="font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
          {activeTab === 'bloodPressure' && 'Tansiyon Grafiği'}
          {activeTab === 'pulse' && 'Nabız Grafiği'}
          {activeTab === 'temperature' && 'Ateş Grafiği'}
          {activeTab === 'spo2' && 'SpO2 Grafiği'}
          {activeTab === 'all' && 'Nabız Grafiği (Örnek)'}
        </h3>
        <svg
          viewBox={`0 0 ${chartData.width} ${chartData.height}`}
          className="w-full"
          style={{ maxHeight: '300px' }}
        >
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map(i => {
            const y = chartData.padding + ((chartData.height - 2 * chartData.padding) / 4) * i;
            return (
              <g key={i}>
                <line
                  x1={chartData.padding}
                  y1={y}
                  x2={chartData.width - chartData.padding}
                  y2={y}
                  stroke="#E5E7EB"
                  strokeWidth="1"
                />
                <text
                  x={chartData.padding - 10}
                  y={y + 5}
                  textAnchor="end"
                  fontSize="12"
                  fill="#6B7280"
                >
                  {(chartData.maxY - ((chartData.maxY - chartData.minY) / 4) * i).toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Line */}
          <polyline
            points={chartData.points}
            fill="none"
            stroke="var(--mb-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {chartData.points.split(' ').map((point, i) => {
            const [x, y] = point.split(',').map(Number);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="5"
                fill="white"
                stroke="var(--mb-primary)"
                strokeWidth="3"
              />
            );
          })}

          {/* X-axis labels */}
          {patientVitals.map((reading, i) => {
            const x = chartData.padding + i * ((chartData.width - 2 * chartData.padding) / Math.max(patientVitals.length - 1, 1));
            const date = new Date(reading.timestamp);
            return (
              <text
                key={i}
                x={x}
                y={chartData.height - chartData.padding + 20}
                textAnchor="middle"
                fontSize="11"
                fill="#6B7280"
              >
                {date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Readings Table */}
      <div
        className="rounded-lg overflow-hidden"
        style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
      >
        <table className="w-full">
          <thead style={{ backgroundColor: 'var(--mb-surface)' }}>
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Tarih & Saat
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Tansiyon
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Nabız
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Ateş
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                SpO2
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Kaydeden
              </th>
            </tr>
          </thead>
          <tbody>
            {patientVitals.slice().reverse().map(reading => (
              <tr
                key={reading.id}
                className="border-t"
                style={{ borderColor: 'var(--mb-border)' }}
              >
                <td className="px-4 py-3" style={{ color: 'var(--mb-text)' }}>
                  {new Date(reading.timestamp).toLocaleString('tr-TR', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
                <td className="px-4 py-3 font-medium" style={{ color: 'var(--mb-text)' }}>
                  {reading.bloodPressureSystolic}/{reading.bloodPressureDiastolic} mmHg
                </td>
                <td className="px-4 py-3 font-medium" style={{ color: 'var(--mb-text)' }}>
                  {reading.pulse} bpm
                </td>
                <td className="px-4 py-3 font-medium" style={{ color: 'var(--mb-text)' }}>
                  {reading.temperature.toFixed(1)}°C
                </td>
                <td className="px-4 py-3 font-medium" style={{ color: 'var(--mb-text)' }}>
                  {reading.spo2}%
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  {reading.author}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
