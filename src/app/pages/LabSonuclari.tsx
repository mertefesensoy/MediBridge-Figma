import { useState } from 'react';
import { AlertCircle, Eye, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

type LabStatus = 'KRİTİK' | 'Anormal' | 'Normal' | 'Bekleyen';

interface LabResult {
  id: string;
  patientId: string;
  patientName: string;
  room: string;
  testName: string;
  result: string;
  reference: string;
  date: string;
  status: LabStatus;
  acknowledged: boolean;
}

const MOCK_LAB_RESULTS: LabResult[] = [
  {
    id: 'lab-001',
    patientId: 'pat-01',
    patientName: 'Ayşe Yılmaz',
    room: 'Oda 402',
    testName: 'Troponin I',
    result: '0.45 ng/mL',
    reference: '< 0.04 ng/mL',
    date: '2026-05-14T09:15:00',
    status: 'KRİTİK',
    acknowledged: false,
  },
  {
    id: 'lab-002',
    patientId: 'pat-02',
    patientName: 'Mehmet Demir',
    room: 'Oda 215',
    testName: 'Tam Kan Sayımı',
    result: 'WBC: 7.2, RBC: 4.8',
    reference: 'WBC: 4-10, RBC: 4.5-5.5',
    date: '2026-05-14T08:30:00',
    status: 'Normal',
    acknowledged: true,
  },
  {
    id: 'lab-003',
    patientId: 'pat-03',
    patientName: 'Zehra Kaya',
    room: 'Oda 308',
    testName: 'HbA1c',
    result: '7.8%',
    reference: '< 5.7%',
    date: '2026-05-13T16:45:00',
    status: 'Anormal',
    acknowledged: true,
  },
  {
    id: 'lab-004',
    patientId: 'pat-04',
    patientName: 'Selin Aksoy',
    room: 'Oda 201',
    testName: 'TSH',
    result: '2.1 mIU/L',
    reference: '0.4-4.0 mIU/L',
    date: '2026-05-13T14:20:00',
    status: 'Normal',
    acknowledged: true,
  },
  {
    id: 'lab-005',
    patientId: 'pat-05',
    patientName: 'Can Öztürk',
    room: 'Oda 112',
    testName: 'D-Dimer',
    result: '1.2 mg/L',
    reference: '< 0.5 mg/L',
    date: '2026-05-13T11:00:00',
    status: 'Anormal',
    acknowledged: false,
  },
  {
    id: 'lab-006',
    patientId: 'pat-06',
    patientName: 'Elif Arslan',
    room: 'Oda 156',
    testName: 'Lipid Paneli',
    result: 'Bekliyor',
    reference: '-',
    date: '2026-05-14T10:00:00',
    status: 'Bekleyen',
    acknowledged: false,
  },
  {
    id: 'lab-007',
    patientId: 'pat-01',
    patientName: 'Ayşe Yılmaz',
    room: 'Oda 402',
    testName: 'CK-MB',
    result: '45 U/L',
    reference: '< 25 U/L',
    date: '2026-05-14T09:20:00',
    status: 'KRİTİK',
    acknowledged: false,
  },
  {
    id: 'lab-008',
    patientId: 'pat-07',
    patientName: 'Burak Yıldız',
    room: 'Oda 156',
    testName: 'Kreatinin',
    result: '0.9 mg/dL',
    reference: '0.7-1.3 mg/dL',
    date: '2026-05-12T15:30:00',
    status: 'Normal',
    acknowledged: true,
  },
];

export function LabSonuclari() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [labResults, setLabResults] = useState(MOCK_LAB_RESULTS);
  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 6;

  const filteredResults = labResults.filter(result => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'critical') return result.status === 'KRİTİK';
    if (activeFilter === 'abnormal') return result.status === 'Anormal';
    if (activeFilter === 'normal') return result.status === 'Normal';
    if (activeFilter === 'pending') return result.status === 'Bekleyen';
    return true;
  });

  const totalPages = Math.ceil(filteredResults.length / resultsPerPage);
  const startIndex = (currentPage - 1) * resultsPerPage;
  const paginatedResults = filteredResults.slice(startIndex, startIndex + resultsPerPage);

  const handleAcknowledge = (labId: string, patientName: string, testName: string) => {
    setLabResults(prev =>
      prev.map(result =>
        result.id === labId ? { ...result, acknowledged: true } : result
      )
    );
    toast.success('Lab sonucu onaylandı', {
      description: `${patientName} - ${testName} hemşire tarafından onaylandı ve sisteme kaydedildi`,
    });
  };

  const statusColors: Record<LabStatus, { bg: string; text: string; border?: string }> = {
    KRİTİK: { bg: '#FEE2E2', text: '#991B1B', border: '#DC2626' },
    Anormal: { bg: '#FEF3C7', text: '#92400E', border: '#F59E0B' },
    Normal: { bg: '#D1FAE5', text: '#065F46', border: '#10B981' },
    Bekleyen: { bg: '#E5E7EB', text: '#374151', border: '#9CA3AF' },
  };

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

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
          Lab Sonuçları
        </h1>
        <p style={{ color: 'var(--mb-text-muted)' }}>
          Atanmış hastalar için lab sonuçları · {filteredResults.length} sonuç
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'Tümü' },
          { id: 'critical', label: 'KRİTİK' },
          { id: 'abnormal', label: 'Anormal' },
          { id: 'normal', label: 'Normal' },
          { id: 'pending', label: 'Bekleyen' },
        ].map(filter => (
          <button
            key={filter.id}
            onClick={() => {
              setActiveFilter(filter.id);
              setCurrentPage(1);
            }}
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

      {/* Lab Results Table */}
      <div
        className="rounded-lg overflow-hidden"
        style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
      >
        <table className="w-full">
          <thead style={{ backgroundColor: 'var(--mb-surface)' }}>
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Hasta
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Oda
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Test
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Sonuç
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Referans
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Tarih
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Durum
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                İşlem
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedResults.map(result => (
              <tr
                key={result.id}
                className="border-t relative"
                style={{ borderColor: 'var(--mb-border)' }}
              >
                {/* Red left border for critical */}
                {result.status === 'KRİTİK' && (
                  <td
                    className="absolute left-0 top-0 bottom-0 w-1"
                    style={{ backgroundColor: 'var(--mb-danger)' }}
                  />
                )}
                <td className="px-4 py-3">
                  <div className="font-medium" style={{ color: 'var(--mb-text)' }}>
                    {result.patientName}
                  </div>
                </td>
                <td className="px-4 py-3" style={{ color: 'var(--mb-text-muted)' }}>
                  {result.room}
                </td>
                <td className="px-4 py-3" style={{ color: 'var(--mb-text)' }}>
                  {result.testName}
                </td>
                <td className="px-4 py-3">
                  <span
                    className="font-medium"
                    style={{
                      color: result.status === 'KRİTİK' || result.status === 'Anormal'
                        ? 'var(--mb-danger)'
                        : 'var(--mb-text)',
                    }}
                  >
                    {result.result}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  {result.reference}
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  {getTimeAgo(result.date)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: statusColors[result.status]?.bg,
                        color: statusColors[result.status]?.text,
                      }}
                    >
                      {result.status}
                    </span>
                    {result.status === 'KRİTİK' && !result.acknowledged && (
                      <AlertCircle className="w-4 h-4" style={{ color: 'var(--mb-danger)' }} />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      className="p-1.5 rounded hover:bg-gray-100"
                      title="Detay"
                    >
                      <Eye className="w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
                    </button>
                    {(result.status === 'KRİTİK' || result.status === 'Anormal') && !result.acknowledged && (
                      <button
                        onClick={() => handleAcknowledge(result.id, result.patientName, result.testName)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold"
                        style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                        title="Hemşire Onayı"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        ONAYLA
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
            {startIndex + 1}-{Math.min(startIndex + resultsPerPage, filteredResults.length)} / {filteredResults.length} sonuç
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded text-sm font-medium"
              style={{
                backgroundColor: currentPage === 1 ? 'var(--mb-surface)' : 'var(--mb-primary)',
                color: currentPage === 1 ? 'var(--mb-text-muted)' : 'white',
                border: `1px solid var(--mb-border)`,
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              }}
            >
              Önceki
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className="w-8 h-8 rounded text-sm font-medium"
                  style={{
                    backgroundColor: currentPage === page ? 'var(--mb-primary)' : 'var(--mb-surface)',
                    color: currentPage === page ? 'white' : 'var(--mb-text)',
                    border: `1px solid ${currentPage === page ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
                  }}
                >
                  {page}
                </button>
              ))}
            </div>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded text-sm font-medium"
              style={{
                backgroundColor: currentPage === totalPages ? 'var(--mb-surface)' : 'var(--mb-primary)',
                color: currentPage === totalPages ? 'var(--mb-text-muted)' : 'white',
                border: `1px solid var(--mb-border)`,
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              }}
            >
              Sonraki
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
