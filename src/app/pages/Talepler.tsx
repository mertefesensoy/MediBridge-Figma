import { useState } from 'react';
import { Search, X, FileText, Download, AlertCircle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

type ClaimStatus = 'Beklemede' | 'Onaylandı' | 'Reddedildi';

interface Claim {
  id: string;
  claimNumber: string;
  patientName: string;
  insuranceProvider: string;
  amount: number;
  submittedDate: string;
  daysOverdue: number;
  status: ClaimStatus;
  diagnosis: string;
  serviceDate: string;
  serviceItems: {
    code: string;
    description: string;
    amount: number;
  }[];
  statusHistory: {
    date: string;
    status: string;
    note: string;
  }[];
}

const MOCK_CLAIMS: Claim[] = [
  {
    id: 'claim-001',
    claimNumber: 'TLP-2401',
    patientName: 'Ayşe Yılmaz',
    insuranceProvider: 'BlueCross PPO',
    amount: 2450.00,
    submittedDate: '2026-05-12T10:00:00',
    daysOverdue: 0,
    status: 'Beklemede',
    diagnosis: 'I21.0 - Akut miyokard infarktüsü',
    serviceDate: '2026-05-10',
    serviceItems: [
      { code: 'CPT-99285', description: 'Acil Servis Müdahale - Seviye 5', amount: 1240.50 },
      { code: 'CPT-82550', description: 'Troponin I Testi', amount: 450.00 },
      { code: 'CPT-93000', description: 'EKG', amount: 380.00 },
      { code: 'CPT-36415', description: 'Kan Alma', amount: 120.00 },
    ],
    statusHistory: [
      { date: '2026-05-12T10:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
      { date: '2026-05-12T10:05:00', status: 'Alındı', note: 'Sigorta şirketi tarafından alındı' },
    ],
  },
  {
    id: 'claim-002',
    claimNumber: 'TLP-2402',
    patientName: 'Mehmet Demir',
    insuranceProvider: 'SGK',
    amount: 850.00,
    submittedDate: '2026-05-11T14:30:00',
    daysOverdue: 1,
    status: 'Beklemede',
    diagnosis: 'J18.9 - Pnömoni',
    serviceDate: '2026-05-09',
    serviceItems: [
      { code: 'CPT-99213', description: 'Ofis Konsültasyonu', amount: 350.00 },
      { code: 'CPT-71020', description: 'Göğüs Röntgeni', amount: 500.00 },
    ],
    statusHistory: [
      { date: '2026-05-11T14:30:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
    ],
  },
  {
    id: 'claim-003',
    claimNumber: 'TLP-2403',
    patientName: 'Zehra Kaya',
    insuranceProvider: 'Axa Sigorta',
    amount: 1200.00,
    submittedDate: '2026-05-10T09:00:00',
    daysOverdue: 0,
    status: 'Onaylandı',
    diagnosis: 'E11.9 - Tip 2 Diabetes Mellitus',
    serviceDate: '2026-05-08',
    serviceItems: [
      { code: 'CPT-99214', description: 'Ofis Konsültasyonu - Detaylı', amount: 450.00 },
      { code: 'CPT-82947', description: 'HbA1c Testi', amount: 380.00 },
      { code: 'CPT-80053', description: 'Metabolik Panel', amount: 370.00 },
    ],
    statusHistory: [
      { date: '2026-05-10T09:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
      { date: '2026-05-11T11:00:00', status: 'Onaylandı', note: 'Tam kapsam - ödeme onaylandı' },
    ],
  },
  {
    id: 'claim-004',
    claimNumber: 'TLP-2404',
    patientName: 'Can Öztürk',
    insuranceProvider: 'Allianz',
    amount: 3200.00,
    submittedDate: '2026-05-09T16:00:00',
    daysOverdue: 3,
    status: 'Reddedildi',
    diagnosis: 'S72.0 - Femur boyun kırığı',
    serviceDate: '2026-05-07',
    serviceItems: [
      { code: 'CPT-27236', description: 'Femur Kırığı Tedavisi', amount: 2800.00 },
      { code: 'CPT-73502', description: 'Kalça Röntgeni', amount: 400.00 },
    ],
    statusHistory: [
      { date: '2026-05-09T16:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
      { date: '2026-05-10T14:00:00', status: 'Reddedildi', note: 'Ön onay belgesi eksik' },
    ],
  },
  {
    id: 'claim-005',
    claimNumber: 'TLP-2405',
    patientName: 'Selin Aksoy',
    insuranceProvider: 'BlueCross PPO',
    amount: 950.00,
    submittedDate: '2026-05-08T11:00:00',
    daysOverdue: 0,
    status: 'Onaylandı',
    diagnosis: 'I10 - Esansiyel hipertansiyon',
    serviceDate: '2026-05-06',
    serviceItems: [
      { code: 'CPT-99213', description: 'Ofis Konsültasyonu', amount: 350.00 },
      { code: 'CPT-93000', description: 'EKG', amount: 380.00 },
      { code: 'CPT-80061', description: 'Lipid Paneli', amount: 220.00 },
    ],
    statusHistory: [
      { date: '2026-05-08T11:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
      { date: '2026-05-09T10:00:00', status: 'Onaylandı', note: 'Tam kapsam - ödeme onaylandı' },
    ],
  },
  {
    id: 'claim-006',
    claimNumber: 'TLP-2406',
    patientName: 'Burak Yıldız',
    insuranceProvider: 'SGK',
    amount: 680.00,
    submittedDate: '2026-05-07T14:00:00',
    daysOverdue: 2,
    status: 'Beklemede',
    diagnosis: 'M54.5 - Bel ağrısı',
    serviceDate: '2026-05-05',
    serviceItems: [
      { code: 'CPT-99213', description: 'Ofis Konsültasyonu', amount: 350.00 },
      { code: 'CPT-72100', description: 'Lomber Spine Röntgeni', amount: 330.00 },
    ],
    statusHistory: [
      { date: '2026-05-07T14:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
    ],
  },
  {
    id: 'claim-007',
    claimNumber: 'TLP-2407',
    patientName: 'Elif Arslan',
    insuranceProvider: 'Axa Sigorta',
    amount: 1850.00,
    submittedDate: '2026-05-06T10:30:00',
    daysOverdue: 0,
    status: 'Onaylandı',
    diagnosis: 'K21.0 - Gastroözofageal reflü',
    serviceDate: '2026-05-04',
    serviceItems: [
      { code: 'CPT-99214', description: 'Ofis Konsültasyonu - Detaylı', amount: 450.00 },
      { code: 'CPT-43239', description: 'Endoskopi', amount: 1400.00 },
    ],
    statusHistory: [
      { date: '2026-05-06T10:30:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
      { date: '2026-05-07T09:00:00', status: 'Onaylandı', note: 'Tam kapsam - ödeme onaylandı' },
    ],
  },
  {
    id: 'claim-008',
    claimNumber: 'TLP-2408',
    patientName: 'Fatma Nur',
    insuranceProvider: 'Allianz',
    amount: 1520.00,
    submittedDate: '2026-05-05T15:00:00',
    daysOverdue: 5,
    status: 'Beklemede',
    diagnosis: 'N39.0 - İdrar yolu enfeksiyonu',
    serviceDate: '2026-05-03',
    serviceItems: [
      { code: 'CPT-99213', description: 'Ofis Konsültasyonu', amount: 350.00 },
      { code: 'CPT-87086', description: 'İdrar Kültürü', amount: 420.00 },
      { code: 'CPT-81001', description: 'İdrar Analizi', amount: 150.00 },
      { code: 'CPT-99070', description: 'İlaç Reçetesi', amount: 600.00 },
    ],
    statusHistory: [
      { date: '2026-05-05T15:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
    ],
  },
  {
    id: 'claim-009',
    claimNumber: 'TLP-2409',
    patientName: 'Hasan Demiral',
    insuranceProvider: 'BlueCross PPO',
    amount: 4200.00,
    submittedDate: '2026-05-04T12:00:00',
    daysOverdue: 0,
    status: 'Onaylandı',
    diagnosis: 'I48.0 - Atriyal fibrilasyon',
    serviceDate: '2026-05-02',
    serviceItems: [
      { code: 'CPT-93010', description: 'Kardiyoloji Konsültasyonu', amount: 650.00 },
      { code: 'CPT-93000', description: 'EKG', amount: 380.00 },
      { code: 'CPT-93306', description: 'Ekokardiyografi', amount: 2200.00 },
      { code: 'CPT-80053', description: 'Metabolik Panel', amount: 370.00 },
      { code: 'CPT-85025', description: 'Tam Kan Sayımı', amount: 600.00 },
    ],
    statusHistory: [
      { date: '2026-05-04T12:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
      { date: '2026-05-05T10:00:00', status: 'Onaylandı', note: 'Tam kapsam - ödeme onaylandı' },
    ],
  },
  {
    id: 'claim-010',
    claimNumber: 'TLP-2410',
    patientName: 'Yusuf Han',
    insuranceProvider: 'SGK',
    amount: 780.00,
    submittedDate: '2026-05-03T09:30:00',
    daysOverdue: 7,
    status: 'Reddedildi',
    diagnosis: 'J06.9 - Üst solunum yolu enfeksiyonu',
    serviceDate: '2026-05-01',
    serviceItems: [
      { code: 'CPT-99213', description: 'Ofis Konsültasyonu', amount: 350.00 },
      { code: 'CPT-87880', description: 'Boğaz Kültürü', amount: 280.00 },
      { code: 'CPT-99070', description: 'İlaç Reçetesi', amount: 150.00 },
    ],
    statusHistory: [
      { date: '2026-05-03T09:30:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
      { date: '2026-05-04T11:00:00', status: 'Reddedildi', note: 'Medikal gereklilik kanıtı yetersiz' },
    ],
  },
  {
    id: 'claim-011',
    claimNumber: 'TLP-2411',
    patientName: 'Canan Öztürk',
    insuranceProvider: 'Axa Sigorta',
    amount: 2100.00,
    submittedDate: '2026-05-02T16:00:00',
    daysOverdue: 3,
    status: 'Beklemede',
    diagnosis: 'M25.561 - Diz ağrısı',
    serviceDate: '2026-04-30',
    serviceItems: [
      { code: 'CPT-99214', description: 'Ofis Konsültasyonu - Detaylı', amount: 450.00 },
      { code: 'CPT-73564', description: 'Diz MRI', amount: 1650.00 },
    ],
    statusHistory: [
      { date: '2026-05-02T16:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
    ],
  },
  {
    id: 'claim-012',
    claimNumber: 'TLP-2412',
    patientName: 'Ayşe Yılmaz',
    insuranceProvider: 'BlueCross PPO',
    amount: 1680.00,
    submittedDate: '2026-05-01T11:00:00',
    daysOverdue: 4,
    status: 'Beklemede',
    diagnosis: 'R51 - Baş ağrısı',
    serviceDate: '2026-04-29',
    serviceItems: [
      { code: 'CPT-99213', description: 'Ofis Konsültasyonu', amount: 350.00 },
      { code: 'CPT-70450', description: 'Beyin CT Taraması', amount: 1330.00 },
    ],
    statusHistory: [
      { date: '2026-05-01T11:00:00', status: 'Gönderildi', note: 'İlk gönderim yapıldı' },
    ],
  },
];

export function Talepler() {
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [insuranceFilter, setInsuranceFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredClaims = MOCK_CLAIMS.filter(claim => {
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;
    const matchesInsurance = insuranceFilter === 'all' || claim.insuranceProvider === insuranceFilter;
    const matchesSearch =
      claim.claimNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.patientName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesInsurance && matchesSearch;
  });

  const kpiData = {
    pending: MOCK_CLAIMS.filter(c => c.status === 'Beklemede').length,
    approved: MOCK_CLAIMS.filter(c => c.status === 'Onaylandı').length,
    rejected: MOCK_CLAIMS.filter(c => c.status === 'Reddedildi').length,
    totalAmount: MOCK_CLAIMS.reduce((sum, c) => sum + c.amount, 0),
  };

  const statusColors: Record<ClaimStatus, { bg: string; text: string }> = {
    Beklemede: { bg: '#FEF3C7', text: '#92400E' },
    Onaylandı: { bg: '#D1FAE5', text: '#065F46' },
    Reddedildi: { bg: '#FEE2E2', text: '#991B1B' },
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffHours < 24) return `${diffHours} saat önce`;
    return `${diffDays} gün önce`;
  };

  const handleResend = (claimNumber: string) => {
    toast.success('Talep yeniden gönderildi', {
      description: `${claimNumber} numaralı talep sigorta şirketine yeniden gönderildi`,
    });
    setSelectedClaim(null);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
          Sigorta Talepleri
        </h1>
        <p style={{ color: 'var(--mb-text-muted)' }}>
          Tüm sigorta taleplerinizi görüntüleyin ve yönetin
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-4 gap-4">
        <div
          className="p-4 rounded-lg border"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8" style={{ color: '#F59E0B' }} />
            <div>
              <div className="text-2xl font-bold" style={{ color: 'var(--mb-text)' }}>
                {kpiData.pending}
              </div>
              <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Beklemede
              </div>
            </div>
          </div>
        </div>

        <div
          className="p-4 rounded-lg border"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8" style={{ color: '#16A34A' }} />
            <div>
              <div className="text-2xl font-bold" style={{ color: 'var(--mb-text)' }}>
                {kpiData.approved}
              </div>
              <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Onaylandı
              </div>
            </div>
          </div>
        </div>

        <div
          className="p-4 rounded-lg border"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div className="flex items-center gap-3">
            <XCircle className="w-8 h-8" style={{ color: '#DC2626' }} />
            <div>
              <div className="text-2xl font-bold" style={{ color: 'var(--mb-text)' }}>
                {kpiData.rejected}
              </div>
              <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Reddedildi
              </div>
            </div>
          </div>
        </div>

        <div
          className="p-4 rounded-lg border"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8" style={{ color: 'var(--mb-primary)' }} />
            <div>
              <div className="text-2xl font-bold" style={{ color: 'var(--mb-text)' }}>
                ₺{kpiData.totalAmount.toLocaleString('tr-TR')}
              </div>
              <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Toplam Tutar
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex items-center gap-4">
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border outline-none"
          style={{
            backgroundColor: 'var(--mb-surface-card)',
            borderColor: 'var(--mb-border)',
            color: 'var(--mb-text)',
          }}
        >
          <option value="all">Tüm Durumlar</option>
          <option value="Beklemede">Beklemede</option>
          <option value="Onaylandı">Onaylandı</option>
          <option value="Reddedildi">Reddedildi</option>
        </select>

        <select
          value={insuranceFilter}
          onChange={e => setInsuranceFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border outline-none"
          style={{
            backgroundColor: 'var(--mb-surface-card)',
            borderColor: 'var(--mb-border)',
            color: 'var(--mb-text)',
          }}
        >
          <option value="all">Tüm Sigorta Şirketleri</option>
          <option value="BlueCross PPO">BlueCross PPO</option>
          <option value="SGK">SGK</option>
          <option value="Axa Sigorta">Axa Sigorta</option>
          <option value="Allianz">Allianz</option>
        </select>

        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 rounded-lg border"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <Search className="w-5 h-5" style={{ color: 'var(--mb-text-muted)' }} />
          <input
            type="text"
            placeholder="Talep no veya hasta adı ile ara..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none"
            style={{ color: 'var(--mb-text)' }}
          />
        </div>
      </div>

      {/* Claims Table */}
      <div
        className="rounded-lg overflow-hidden"
        style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
      >
        <table className="w-full">
          <thead style={{ backgroundColor: 'var(--mb-surface)' }}>
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Talep No
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Hasta
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Sigorta
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Tutar
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Gönderildi
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Geciken Gün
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
            {filteredClaims.map(claim => (
              <tr
                key={claim.id}
                className="border-t hover:bg-gray-50"
                style={{ borderColor: 'var(--mb-border)' }}
              >
                <td className="px-4 py-3 font-medium" style={{ color: 'var(--mb-text)' }}>
                  {claim.claimNumber}
                </td>
                <td className="px-4 py-3" style={{ color: 'var(--mb-text)' }}>
                  {claim.patientName}
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  {claim.insuranceProvider}
                </td>
                <td className="px-4 py-3 font-semibold" style={{ color: 'var(--mb-text)' }}>
                  ₺{claim.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  {getTimeAgo(claim.submittedDate)}
                </td>
                <td className="px-4 py-3">
                  {claim.daysOverdue > 0 ? (
                    <span className="text-sm font-medium" style={{ color: 'var(--mb-danger)' }}>
                      {claim.daysOverdue} gün
                    </span>
                  ) : (
                    <span className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                      -
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: statusColors[claim.status]?.bg,
                      color: statusColors[claim.status]?.text,
                    }}
                  >
                    {claim.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedClaim(claim)}
                      className="text-sm font-medium hover:underline"
                      style={{ color: 'var(--mb-primary)' }}
                    >
                      Detay →
                    </button>
                    {claim.status === 'Reddedildi' && (
                      <button
                        onClick={() => handleResend(claim.claimNumber)}
                        className="px-2 py-1 rounded text-xs font-medium"
                        style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                      >
                        Yeniden Gönder
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Claim Detail Drawer */}
      {selectedClaim && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setSelectedClaim(null)}
        >
          <div
            className="w-[600px] h-full overflow-y-auto"
            style={{ backgroundColor: 'var(--mb-surface-card)' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div
              className="sticky top-0 px-6 py-4 border-b flex items-center justify-between"
              style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
            >
              <div>
                <h2 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
                  Talep Detayı
                </h2>
                <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  {selectedClaim.claimNumber}
                </p>
              </div>
              <button
                onClick={() => setSelectedClaim(null)}
                className="p-2 rounded hover:bg-gray-100"
              >
                <X className="w-5 h-5" style={{ color: 'var(--mb-text-muted)' }} />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
                  Temel Bilgiler
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Hasta:</span>
                    <span style={{ color: 'var(--mb-text)' }}>{selectedClaim.patientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Sigorta Şirketi:</span>
                    <span style={{ color: 'var(--mb-text)' }}>{selectedClaim.insuranceProvider}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Hizmet Tarihi:</span>
                    <span style={{ color: 'var(--mb-text)' }}>
                      {new Date(selectedClaim.serviceDate).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Tanı Kodu:</span>
                    <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                      {selectedClaim.diagnosis}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Toplam Tutar:</span>
                    <span className="font-bold text-lg" style={{ color: 'var(--mb-text)' }}>
                      ₺{selectedClaim.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Service Line Items */}
              <div>
                <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
                  Hizmet Kalemleri
                </h3>
                <div className="space-y-2">
                  {selectedClaim.serviceItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg"
                      style={{ backgroundColor: 'var(--mb-surface)' }}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div className="flex-1">
                          <div className="font-medium text-sm" style={{ color: 'var(--mb-text)' }}>
                            {item.description}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                            Kod: {item.code}
                          </div>
                        </div>
                        <div className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                          ₺{item.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div
                  className="mt-3 p-2 rounded text-xs italic"
                  style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}
                >
                  <AlertCircle className="w-3 h-3 inline mr-1" />
                  Klinik notlar RBAC gereği görüntülenememektedir. Sadece tanı kodları ve
                  faturalandırılabilir hizmet kalemleri gösterilmektedir.
                </div>
              </div>

              {/* Status History */}
              <div>
                <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
                  Durum Geçmişi
                </h3>
                <div className="space-y-3">
                  {selectedClaim.statusHistory.map((history, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: 'var(--mb-accent)' }}
                      >
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--mb-primary)' }} />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm" style={{ color: 'var(--mb-text)' }}>
                          {history.status}
                        </div>
                        <div className="text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                          {new Date(history.date).toLocaleString('tr-TR')}
                        </div>
                        <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                          {history.note}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t" style={{ borderColor: 'var(--mb-border)' }}>
                {selectedClaim.status === 'Reddedildi' && (
                  <button
                    onClick={() => handleResend(selectedClaim.claimNumber)}
                    className="flex-1 px-4 py-2 rounded-lg font-medium"
                    style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                  >
                    Yeniden Gönder
                  </button>
                )}
                <button
                  className="flex-1 px-4 py-2 rounded-lg font-medium border"
                  style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                >
                  İptal Et
                </button>
                <button
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium border"
                  style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                >
                  <Download className="w-4 h-4" />
                  PDF Yazdır
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
