import { X, FileText, Copy, Printer } from 'lucide-react';
import { Prescription } from '../contexts/AppContext';

interface PrescriptionDetailDrawerProps {
  prescription: Prescription;
  onClose: () => void;
  onCancel?: (id: string) => void;
}

export function PrescriptionDetailDrawer({ prescription, onClose, onCancel }: PrescriptionDetailDrawerProps) {
  const getStatusTimeline = () => {
    if (prescription.status === 'Gönderildi' || prescription.status === 'Tamamlandı') {
      return [
        { label: 'Oluşturuldu', completed: true, time: prescription.createdAt },
        { label: 'Gönderildi', completed: true, time: prescription.createdAt },
        { label: 'Tamamlandı', completed: prescription.status === 'Tamamlandı', time: prescription.status === 'Tamamlandı' ? prescription.createdAt : undefined }
      ];
    } else if (prescription.status === 'Beklemede') {
      return [
        { label: 'Oluşturuldu', completed: true, time: prescription.createdAt },
        { label: 'Beklemede', completed: true, time: prescription.createdAt },
        { label: 'Gönderilecek', completed: false }
      ];
    } else {
      return [
        { label: 'Oluşturuldu', completed: true, time: prescription.createdAt },
        { label: 'İptal Edildi', completed: true, time: prescription.createdAt }
      ];
    }
  };

  const timeline = getStatusTimeline();

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className="fixed top-0 right-0 h-full w-[600px] z-[60] shadow-2xl overflow-y-auto"
        style={{ backgroundColor: 'var(--mb-surface-card)' }}
      >
        {/* Header */}
        <div
          className="sticky top-0 px-6 py-4 border-b flex items-center justify-between"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
              Reçete Detayı
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--mb-text-muted)' }}>
              {prescription.id}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" style={{ color: 'var(--mb-text)' }} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Patient Info */}
          <div
            className="p-4 rounded-lg"
            style={{ backgroundColor: 'var(--mb-surface)', border: '1px solid var(--mb-border)' }}
          >
            <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
              Hasta Bilgileri
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span style={{ color: 'var(--mb-text-muted)' }}>Hasta Adı:</span>
                <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                  {prescription.patientName}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--mb-text-muted)' }}>Doktor:</span>
                <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                  {prescription.doctorName}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--mb-text-muted)' }}>Oluşturulma:</span>
                <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                  {new Date(prescription.createdAt).toLocaleString('tr-TR')}
                </span>
              </div>
              {prescription.pharmacyConfirmCode && (
                <div className="flex justify-between">
                  <span style={{ color: 'var(--mb-text-muted)' }}>Onay Kodu:</span>
                  <span className="font-medium" style={{ color: 'var(--mb-primary)' }}>
                    {prescription.pharmacyConfirmCode}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Status Timeline */}
          <div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
              Durum Geçmişi
            </h3>
            <div className="space-y-3">
              {timeline.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                        item.completed ? '' : 'border-2'
                      }`}
                      style={{
                        backgroundColor: item.completed ? 'var(--mb-success)' : 'transparent',
                        borderColor: item.completed ? 'transparent' : 'var(--mb-border)',
                      }}
                    >
                      {item.completed && (
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    {idx < timeline.length - 1 && (
                      <div
                        className="w-0.5 h-8 mt-1"
                        style={{ backgroundColor: item.completed ? 'var(--mb-success)' : 'var(--mb-border)' }}
                      />
                    )}
                  </div>
                  <div className="flex-1 pt-0.5">
                    <div className="text-sm font-medium" style={{ color: item.completed ? 'var(--mb-text)' : 'var(--mb-text-muted)' }}>
                      {item.label}
                    </div>
                    {item.time && (
                      <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                        {new Date(item.time).toLocaleString('tr-TR')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Drugs List */}
          <div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
              İlaçlar ({prescription.drugs.length})
            </h3>
            <div className="space-y-3">
              {prescription.drugs.map((drug, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: 'var(--mb-surface)', border: '1px solid var(--mb-border)' }}
                >
                  <div className="font-medium mb-2" style={{ color: 'var(--mb-text)' }}>
                    {drug.name}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm mb-2">
                    <div>
                      <span style={{ color: 'var(--mb-text-muted)' }}>Doz:</span>{' '}
                      <span style={{ color: 'var(--mb-text)' }}>{drug.dose}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--mb-text-muted)' }}>Sıklık:</span>{' '}
                      <span style={{ color: 'var(--mb-text)' }}>{drug.frequency}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--mb-text-muted)' }}>Süre:</span>{' '}
                      <span style={{ color: 'var(--mb-text)' }}>{drug.duration}</span>
                    </div>
                  </div>
                  <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                    {drug.class}
                  </div>
                  {drug.customInstructions && (
                    <div className="mt-2 text-sm" style={{ color: 'var(--mb-text)' }}>
                      📝 {drug.customInstructions}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Doctor Note */}
          {prescription.doctorNote && (
            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: '#FEF3C7', border: '1px solid #F59E0B' }}
            >
              <h3 className="text-sm font-semibold mb-2" style={{ color: '#92400E' }}>
                Doktor Notu (Eczacıya)
              </h3>
              <p className="text-sm" style={{ color: '#92400E' }}>
                {prescription.doctorNote}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          className="sticky bottom-0 px-6 py-4 border-t flex gap-2"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          {prescription.status !== 'İptal' && prescription.status !== 'Tamamlandı' && onCancel && (
            <button
              onClick={() => onCancel(prescription.id)}
              className="px-4 py-2 rounded-lg border"
              style={{ borderColor: 'var(--mb-danger)', color: 'var(--mb-danger)' }}
            >
              Reçeteyi İptal Et
            </button>
          )}
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg border flex-1"
            style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
          >
            <Printer className="w-4 h-4" />
            PDF Yazdır
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg"
            style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
          >
            <Copy className="w-4 h-4" />
            Kopyala (Yeni Reçete)
          </button>
        </div>
      </div>
    </>
  );
}
