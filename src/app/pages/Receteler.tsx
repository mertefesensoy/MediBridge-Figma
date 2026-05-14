import { useState } from 'react';
import { Plus, Eye, X, RefreshCw } from 'lucide-react';
import { useApp, Prescription } from '../contexts/AppContext';
import { NewPrescriptionModal } from '../components/NewPrescriptionModal';
import { PrescriptionDetailDrawer } from '../components/PrescriptionDetailDrawer';
import { toast } from 'sonner';

type PrescriptionStatus = 'Gönderildi' | 'Beklemede' | 'Tamamlandı' | 'İptal';

interface PrescriptionWithDetails {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  medicationCount: number;
  totalDose: string;
  status: PrescriptionStatus;
  medications: string[];
}

const MOCK_PRESCRIPTIONS: PrescriptionWithDetails[] = [
  {
    id: 'rx-001',
    patientId: 'pat-01',
    patientName: 'Ayşe Yılmaz',
    date: '2026-05-14',
    medicationCount: 2,
    totalDose: '30 gün',
    status: 'Gönderildi',
    medications: ['Atorvastatin 20mg', 'Metoprolol 50mg'],
  },
  {
    id: 'rx-002',
    patientId: 'pat-02',
    patientName: 'Mehmet Demir',
    date: '2026-05-13',
    medicationCount: 3,
    totalDose: '14 gün',
    status: 'Gönderildi',
    medications: ['Parol 500mg', 'Arveles 25mg', 'Nexium 20mg'],
  },
  {
    id: 'rx-003',
    patientId: 'pat-03',
    patientName: 'Zehra Kaya',
    date: '2026-05-12',
    medicationCount: 1,
    totalDose: '7 gün',
    status: 'Tamamlandı',
    medications: ['Augmentin 1000mg'],
  },
  {
    id: 'rx-004',
    patientId: 'pat-04',
    patientName: 'Selin Aksoy',
    date: '2026-05-10',
    medicationCount: 2,
    totalDose: '30 gün',
    status: 'Beklemede',
    medications: ['Concor 5mg', 'Ramipril 5mg'],
  },
];

export function Receteler() {
  const { prescriptions, pharmacyAPIOffline, setPharmacyAPIOffline } = useApp();
  const [activeFilter, setActiveFilter] = useState('all');
  const [showNewPrescriptionModal, setShowNewPrescriptionModal] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

  const allPrescriptions = [...prescriptions, ...MOCK_PRESCRIPTIONS];

  const filteredPrescriptions = allPrescriptions
    .filter(rx => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'sent') return rx.status === 'Gönderildi';
      if (activeFilter === 'pending') return rx.status === 'Beklemede';
      if (activeFilter === 'completed') return rx.status === 'Tamamlandı';
      return true;
    })
    .sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime());

  const handleRetry = (rxId: string) => {
    if (!pharmacyAPIOffline) {
      // Simulate successful retry
      toast.success('Reçete eczaneye başarıyla gönderildi');
    } else {
      toast.error('Eczane API hala çevrimdışı');
    }
  };

  const handleCancel = (rxId: string) => {
    // In real app, would update prescription status to 'İptal'
    toast.success('Reçete iptal edildi');
    setSelectedPrescription(null);
  };

  const getTotalDuration = (prescription: Prescription | PrescriptionWithDetails) => {
    if ('drugs' in prescription) {
      const durations = prescription.drugs.map(d => {
        if (d.duration === '7gün') return 7;
        if (d.duration === '14gün') return 14;
        if (d.duration === '30gün') return 30;
        return 0;
      });
      return `${Math.max(...durations, 0)} gün`;
    }
    return prescription.totalDose;
  };

  const getMedicationCount = (prescription: Prescription | PrescriptionWithDetails) => {
    if ('drugs' in prescription) {
      return prescription.drugs.length;
    }
    return prescription.medicationCount;
  };

  const statusColors: Record<PrescriptionStatus, { bg: string; text: string }> = {
    Gönderildi: { bg: 'var(--mb-primary)', text: 'white' },
    Beklemede: { bg: '#F59E0B', text: 'white' },
    Tamamlandı: { bg: '#6B7280', text: 'white' },
    İptal: { bg: 'var(--mb-danger)', text: 'white' },
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
            Reçetelerim
          </h1>
          <p style={{ color: 'var(--mb-text-muted)' }}>
            Toplam {allPrescriptions.length} reçete
          </p>
        </div>
        <button
          onClick={() => setShowNewPrescriptionModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
          style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
        >
          <Plus className="w-5 h-5" />
          Yeni Reçete
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'Tümü' },
          { id: 'sent', label: 'Eczaneye Gönderildi' },
          { id: 'pending', label: 'Beklemede' },
          { id: 'completed', label: 'Tamamlandı' },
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

      {/* Prescriptions Table */}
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
                Reçete Tarihi
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                İlaç Sayısı
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Toplam Doz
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
            {filteredPrescriptions.map((rx, idx) => (
              <tr
                key={rx.id}
                className="border-t"
                style={{ borderColor: 'var(--mb-border)' }}
              >
                <td className="px-4 py-3">
                  <div className="font-medium" style={{ color: 'var(--mb-text)' }}>
                    {rx.patientName}
                  </div>
                </td>
                <td className="px-4 py-3" style={{ color: 'var(--mb-text-muted)' }}>
                  {new Date('createdAt' in rx ? rx.createdAt : rx.date).toLocaleDateString('tr-TR', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td className="px-4 py-3" style={{ color: 'var(--mb-text)' }}>
                  {getMedicationCount(rx)} ilaç
                </td>
                <td className="px-4 py-3" style={{ color: 'var(--mb-text)' }}>
                  {getTotalDuration(rx)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className="px-3 py-1 rounded-full text-xs"
                    style={{
                      backgroundColor: statusColors[rx.status]?.bg,
                      color: statusColors[rx.status]?.text,
                    }}
                  >
                    {rx.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => 'drugs' in rx ? setSelectedPrescription(rx) : null}
                      className="p-1.5 rounded hover:bg-gray-100"
                      title="Detay"
                      disabled={'drugs' in rx ? false : true}
                    >
                      <Eye className="w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
                    </button>
                    {rx.status === 'Beklemede' && 'drugs' in rx && (
                      <button
                        onClick={() => handleRetry(rx.id)}
                        className="p-1.5 rounded hover:bg-green-50"
                        title="Tekrar Dene"
                      >
                        <RefreshCw className="w-4 h-4" style={{ color: 'var(--mb-success)' }} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* New Prescription Modal */}
      <NewPrescriptionModal
        isOpen={showNewPrescriptionModal}
        onClose={() => setShowNewPrescriptionModal(false)}
        patientId="pat-01"
        patientName="Ayşe Yılmaz"
        patientMrn="MR-04823"
        patientAge={42}
        patientAllergies="Penisilin"
      />

      {/* Prescription Detail Drawer */}
      {selectedPrescription && (
        <PrescriptionDetailDrawer
          prescription={selectedPrescription}
          onClose={() => setSelectedPrescription(null)}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}
