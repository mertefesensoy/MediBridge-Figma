import { useState, useMemo } from 'react';
import { X, Search, Plus, Trash2, Pill, AlertTriangle, Check } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';

interface NewPrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
  patientMrn: string;
  patientAge: number;
  patientAllergies?: string;
}

interface Medication {
  id: string;
  name: string;
  class: string;
  manufacturer: string;
  stock: number;
}

interface AddedMedication extends Medication {
  dose: string;
  frequency: string;
  duration: string;
  customInstructions: string;
}

const FORMULARY: Medication[] = [
  { id: 'med-001', name: 'Atorvastatin 20mg Tablet', class: 'Hipolipidemik', manufacturer: 'Pfizer', stock: 240 },
  { id: 'med-002', name: 'Atorvastatin 40mg Tablet', class: 'Hipolipidemik', manufacturer: 'Pfizer', stock: 180 },
  { id: 'med-003', name: 'Atorvastatin 10mg Tablet', class: 'Hipolipidemik', manufacturer: 'Pfizer', stock: 320 },
  { id: 'med-004', name: 'Atorvastatin/Ezetimib 20/10mg Tablet', class: 'Hipolipidemik Kombinasyon', manufacturer: 'MSD', stock: 150 },
  { id: 'med-005', name: 'Metoprolol 50mg Tablet', class: 'Beta Bloker', manufacturer: 'AstraZeneca', stock: 280 },
  { id: 'med-006', name: 'Parol 500mg Tablet', class: 'Analjezik/Antipiretik', manufacturer: 'Atabay', stock: 500 },
  { id: 'med-007', name: 'Arveles 25mg Tablet', class: 'NSAİİ', manufacturer: 'Abdi İbrahim', stock: 220 },
  { id: 'med-008', name: 'Amoksisilin 1000mg Tablet', class: 'Penisilin Antibiyotik', manufacturer: 'Bilim', stock: 180 },
  { id: 'med-009', name: 'Augmentin 1000mg Tablet', class: 'Penisilin Kombinasyonu', manufacturer: 'GSK', stock: 160 },
];

export function NewPrescriptionModal({
  isOpen,
  onClose,
  patientId,
  patientName,
  patientMrn,
  patientAge,
  patientAllergies,
}: NewPrescriptionModalProps) {
  const { addPrescription, addTimelineEntry, activeUser, connectionStatus, pharmacyAPIOffline } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [addedMeds, setAddedMeds] = useState<AddedMedication[]>([]);
  const [doctorNote, setDoctorNote] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmChecked, setConfirmChecked] = useState(false);

  const isOffline = connectionStatus === 'offline';
  const isPharmacyDown = pharmacyAPIOffline;

  const filteredFormulary = useMemo(() => {
    if (!searchQuery) return [];
    const query = searchQuery.toLowerCase();
    return FORMULARY.filter(med =>
      med.name.toLowerCase().includes(query) ||
      med.class.toLowerCase().includes(query)
    ).slice(0, 5);
  }, [searchQuery]);

  const hasAllergyConflict = useMemo(() => {
    if (!patientAllergies) return false;
    const allergyLower = patientAllergies.toLowerCase();
    return addedMeds.some(med => med.class.toLowerCase().includes(allergyLower));
  }, [addedMeds, patientAllergies]);

  const handleAddMedication = (med: Medication) => {
    if (addedMeds.some(m => m.id === med.id)) {
      toast.error('Bu ilaç zaten eklenmiş');
      return;
    }

    setAddedMeds([
      ...addedMeds,
      {
        ...med,
        dose: '1',
        frequency: '1x1',
        duration: '30gün',
        customInstructions: '',
      },
    ]);
    setSearchQuery('');
  };

  const handleRemoveMedication = (medId: string) => {
    setAddedMeds(addedMeds.filter(m => m.id !== medId));
  };

  const handleUpdateMed = (medId: string, field: keyof AddedMedication, value: string) => {
    setAddedMeds(addedMeds.map(med =>
      med.id === medId ? { ...med, [field]: value } : med
    ));
  };

  const totalDays = useMemo(() => {
    const durations = addedMeds.map(med => {
      if (med.duration === '7gün') return 7;
      if (med.duration === '14gün') return 14;
      if (med.duration === '30gün') return 30;
      return 0;
    });
    return Math.max(...durations, 0);
  }, [addedMeds]);

  const estimatedCost = useMemo(() => {
    return (addedMeds.length * 25.5).toFixed(2);
  }, [addedMeds]);

  const handleSendToPharmacy = () => {
    if (addedMeds.length === 0) {
      toast.error('Lütfen en az bir ilaç ekleyin');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    if (!confirmChecked) {
      toast.error('Lütfen onay kutusunu işaretleyin');
      return;
    }

    // Generate prescription ID and pharmacy confirm code
    const prescriptionId = `RX-${Math.floor(10000 + Math.random() * 90000)}`;
    const pharmacyConfirmCode = `PHARM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Determine status
    const status = (isOffline || isPharmacyDown) ? 'Beklemede' : 'Gönderildi';

    // Create prescription object
    const prescription = {
      id: prescriptionId,
      patientId,
      patientName,
      doctorId: activeUser.id,
      doctorName: activeUser.name,
      drugs: addedMeds.map(med => ({
        id: med.id,
        name: med.name,
        class: med.class,
        dose: med.dose,
        frequency: med.frequency,
        duration: med.duration,
        customInstructions: med.customInstructions
      })),
      status,
      createdAt: new Date().toISOString(),
      pharmacyConfirmCode: status === 'Gönderildi' ? pharmacyConfirmCode : undefined,
      doctorNote: doctorNote || undefined
    };

    addPrescription(prescription);

    // Add timeline entry
    const medications = addedMeds.map(med => `${med.name} · ${med.frequency} · ${med.duration}`);
    addTimelineEntry({
      id: `tl-${Date.now()}`,
      patientId,
      type: 'prescription',
      timestamp: new Date().toISOString(),
      author: activeUser.name,
      title: `Yeni Reçete · ${addedMeds.length} ilaç · ${status}`,
      content: medications.join('\n'),
      severity: 'info',
    });

    // Show appropriate toast
    if (isOffline) {
      toast.success('Reçete yerel kuyruğa eklendi · Eczane sistemine bağlanılınca gönderilecek', { duration: 4000 });
    } else if (isPharmacyDown) {
      toast.warning('Eczane sistemi çevrimdışı · Reçete beklemede', { duration: 4000 });
    } else {
      toast.success(`Reçete eczaneye iletildi · Onay kodu: ${pharmacyConfirmCode}`);
    }

    handleClose();
  };

  const handleClose = () => {
    setSearchQuery('');
    setAddedMeds([]);
    setDoctorNote('');
    setShowConfirmModal(false);
    setConfirmChecked(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Main Modal */}
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
        <div
          className="rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto"
          style={{ backgroundColor: 'var(--mb-surface-card)', width: '720px' }}
        >
          {/* Header */}
          <div
            className="sticky top-0 px-6 py-4 border-b flex items-center justify-between"
            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          >
            <div>
              <h2 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
                Yeni E-Reçete
              </h2>
              <p className="text-sm mt-0.5" style={{ color: 'var(--mb-text-muted)' }}>
                Hasta: {patientName} · {patientMrn} · {patientAge} yaş
              </p>
            </div>
            <button onClick={handleClose} className="p-2 rounded-lg hover:bg-gray-100">
              <X className="w-5 h-5" style={{ color: 'var(--mb-text)' }} />
            </button>
          </div>

          {/* Pharmacy API Offline Banner */}
          {isPharmacyDown && (
            <div
              className="px-6 py-2 text-center text-sm font-medium"
              style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}
            >
              ⚠ Eczane API Çevrimdışı · Reçeteler beklemede kuyruğuna eklenecek · Sistem otomatik yeniden deneyecek
            </div>
          )}

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Search */}
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                İlaç Ara
              </label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: 'var(--mb-text-muted)' }}
                />
                <input
                  type="text"
                  placeholder="İlaç adı yazın... (formülerden seçin)"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                />
              </div>

              {/* Autocomplete Dropdown */}
              {searchQuery && filteredFormulary.length > 0 && (
                <div
                  className="mt-2 rounded-lg border max-h-64 overflow-y-auto"
                  style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                >
                  {filteredFormulary.map(med => (
                    <button
                      key={med.id}
                      onClick={() => handleAddMedication(med)}
                      className="w-full p-3 text-left hover:bg-gray-50 border-b last:border-b-0 flex items-center gap-3"
                      style={{ borderColor: 'var(--mb-border)' }}
                    >
                      <Pill className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--mb-primary)' }} />
                      <div className="flex-1">
                        <div className="font-medium mb-0.5" style={{ color: 'var(--mb-text)' }}>
                          {med.name}
                        </div>
                        <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                          {med.class} · {med.manufacturer} · Stok: {med.stock} kutu
                        </div>
                      </div>
                      <div
                        className="px-3 py-1 rounded-lg text-sm font-medium"
                        style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                      >
                        + Ekle
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Allergy Warning */}
            {hasAllergyConflict && (
              <div
                className="p-3 rounded-lg flex items-start gap-2 text-sm"
                style={{ backgroundColor: '#FEE2E2', color: 'var(--mb-danger)' }}
              >
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>⚠ Hasta {patientAllergies} alerjisine sahip</strong> · Bu reçeteyi kontrol edin · Yine de eklemek için 'Onayla' deyin
                </span>
              </div>
            )}

            {/* Added Medications */}
            {addedMeds.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
                  Reçeteye Eklenen İlaçlar
                </h3>
                <div className="space-y-3">
                  {addedMeds.map(med => (
                    <div
                      key={med.id}
                      className="p-4 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <Pill className="w-5 h-5 flex-shrink-0 mt-1" style={{ color: 'var(--mb-primary)' }} />
                        <div className="flex-1">
                          <div className="font-medium mb-0.5" style={{ color: 'var(--mb-text)' }}>
                            {med.name}
                          </div>
                          <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                            {med.class}
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveMedication(med.id)}
                          className="p-1.5 rounded hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" style={{ color: 'var(--mb-danger)' }} />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-3 mb-3">
                        <div>
                          <label className="block text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                            Doz
                          </label>
                          <input
                            type="text"
                            value={med.dose}
                            onChange={e => handleUpdateMed(med.id, 'dose', e.target.value)}
                            className="w-full px-3 py-1.5 rounded border text-sm"
                            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                          />
                        </div>
                        <div>
                          <label className="block text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                            Sıklık
                          </label>
                          <select
                            value={med.frequency}
                            onChange={e => handleUpdateMed(med.id, 'frequency', e.target.value)}
                            className="w-full px-3 py-1.5 rounded border text-sm"
                            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                          >
                            <option value="1x1">1x1</option>
                            <option value="2x1">2x1</option>
                            <option value="3x1">3x1</option>
                            <option value="4x1">4x1</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                            Süre
                          </label>
                          <select
                            value={med.duration}
                            onChange={e => handleUpdateMed(med.id, 'duration', e.target.value)}
                            className="w-full px-3 py-1.5 rounded border text-sm"
                            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                          >
                            <option value="7gün">7 gün</option>
                            <option value="14gün">14 gün</option>
                            <option value="30gün">30 gün</option>
                            <option value="Özel">Özel</option>
                          </select>
                        </div>
                      </div>

                      <input
                        type="text"
                        placeholder="Özel talimat (Örn: Aç karnına, Akşam yemekten sonra)"
                        value={med.customInstructions}
                        onChange={e => handleUpdateMed(med.id, 'customInstructions', e.target.value)}
                        className="w-full px-3 py-1.5 rounded border text-sm"
                        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Doctor Note */}
            <details className="group">
              <summary className="cursor-pointer text-sm font-medium list-none" style={{ color: 'var(--mb-text)' }}>
                <span className="group-open:hidden">+ Doktor Notu Ekle (Eczacıya)</span>
                <span className="hidden group-open:inline">- Doktor Notu (Eczacıya)</span>
              </summary>
              <textarea
                value={doctorNote}
                onChange={e => setDoctorNote(e.target.value)}
                placeholder="Eczacıya özel notunuzu yazın..."
                rows={3}
                className="w-full mt-2 px-4 py-2 rounded-lg border resize-none text-sm"
                style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
              />
            </details>
          </div>

          {/* Pharmacy Offline Warning */}
          {isPharmacyDown && (
            <div
              className="px-6 py-3 text-sm"
              style={{ backgroundColor: '#FEF3C7', color: '#92400E', borderTop: '1px solid #F59E0B' }}
            >
              ⚠ Eczane sistemi çevrimdışı · Reçete yerel kuyruğa eklenecek ve bağlantı geri geldiğinde otomatik gönderilecek
            </div>
          )}

          {/* Footer */}
          <div
            className="sticky bottom-0 px-6 py-4 border-t flex items-center justify-between"
            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          >
            <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
              {addedMeds.length} ilaç · {totalDays} günlük tedavi · Toplam tahmini SGK katkısı: ₺{estimatedCost}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleClose}
                className="px-4 py-2 rounded-lg border"
                style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
              >
                İptal
              </button>
              <button
                onClick={handleSendToPharmacy}
                disabled={addedMeds.length === 0}
                className="px-6 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: isPharmacyDown ? 'var(--mb-warning)' : 'var(--mb-primary)', color: 'white' }}
              >
                {isOffline ? 'Yerel Kuyruğa Ekle (Beklemede)' : isPharmacyDown ? 'Beklemede (Eczane API Kapalı)' : 'Eczaneye Gönder →'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] backdrop-blur-sm">
          <div
            className="rounded-xl shadow-2xl"
            style={{ backgroundColor: 'var(--mb-surface-card)', width: '480px' }}
          >
            <div className="p-6">
              {/* Warning Icon */}
              <div className="flex justify-center mb-4">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: '#FEE2E2' }}
                >
                  <AlertTriangle className="w-8 h-8" style={{ color: 'var(--mb-danger)' }} />
                </div>
              </div>

              {/* Title */}
              <h3 className="text-xl font-semibold text-center mb-2" style={{ color: 'var(--mb-text)' }}>
                Reçete Onayı Gerekli
              </h3>
              <p className="text-center text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
                Bu işlem hastanın eczane kaydını oluşturacak
              </p>

              {/* Content Box */}
              <div
                className="p-4 rounded-lg mb-4"
                style={{ backgroundColor: '#FEF3C7' }}
              >
                <div className="text-sm font-medium mb-3" style={{ color: '#92400E' }}>
                  ONAYLANACAK İÇERİK:
                </div>

                {/* Patient */}
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm"
                    style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                  >
                    {patientName.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium text-sm" style={{ color: 'var(--mb-text)' }}>
                      {patientName}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                      {patientMrn} · {patientAge} yaş
                    </div>
                  </div>
                </div>

                {/* Doctor */}
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm"
                    style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                  >
                    CE
                  </div>
                  <div>
                    <div className="font-medium text-sm" style={{ color: 'var(--mb-text)' }}>
                      {activeUser.name}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                      {activeUser.department}
                    </div>
                  </div>
                </div>

                {/* Medications */}
                <div className="space-y-1 mb-3">
                  {addedMeds.map(med => (
                    <div key={med.id} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4" style={{ color: 'var(--mb-success)' }} />
                      <span style={{ color: 'var(--mb-text)' }}>
                        {med.name} · {med.frequency} · {med.duration}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                  Toplam: {addedMeds.length} ilaç · {totalDays} günlük tedavi
                </div>
              </div>

              {/* Warning */}
              <div
                className="p-3 rounded-lg mb-4 text-sm"
                style={{ backgroundColor: '#FEE2E2', color: 'var(--mb-danger)' }}
              >
                ⚠ Bu işlem geri alınamaz · Eczane stoğundan düşülecek ve hasta SMS bildirimi gönderilecek
              </div>

              {/* Checkbox */}
              <label
                className="flex items-start gap-3 p-3 rounded-lg cursor-pointer mb-4"
                style={{ backgroundColor: 'var(--mb-surface)' }}
              >
                <input
                  type="checkbox"
                  checked={confirmChecked}
                  onChange={e => setConfirmChecked(e.target.checked)}
                  className="w-4 h-4 mt-0.5"
                />
                <span className="text-sm" style={{ color: 'var(--mb-text)' }}>
                  İlaç dozajlarını ve süresini kontrol ettim, hasta alerji geçmişiyle çelişmediğini doğruluyorum
                </span>
              </label>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                >
                  İptal
                </button>
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2 rounded-lg border"
                  style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                >
                  Düzenle
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={!confirmChecked}
                  className="flex-1 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: isPharmacyDown ? 'var(--mb-warning)' : 'var(--mb-primary)', color: 'white' }}
                >
                  {isPharmacyDown ? 'Yerel Kuyruğa Ekle (Beklemede)' : 'Onayla ve Eczaneye Gönder'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
