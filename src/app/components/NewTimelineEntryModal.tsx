import { useState, useRef } from 'react';
import { X, Upload, AlertCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';

interface NewTimelineEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
  patientMrn: string;
}

type EntryType = 'note' | 'vital' | 'observation' | 'lab';

const LAB_TEST_TYPES = [
  'Troponin I',
  'Troponin T',
  'CRP (C-Reaktif Protein)',
  'Glukoz',
  'HbA1c',
  'Kreatinin',
  'BUN',
  'ALT',
  'AST',
  'TSH',
  'Hemoglobin',
  'Lökosit',
  'Trombosit',
];

const UNIT_OPTIONS = ['ng/mL', 'mg/dL', 'mmol/L', 'U/L', 'mU/L', 'g/dL', 'K/μL'];

export function NewTimelineEntryModal({
  isOpen,
  onClose,
  patientId,
  patientName,
  patientMrn,
}: NewTimelineEntryModalProps) {
  const { addTimelineEntry, activeUser, connectionStatus } = useApp();
  const [entryType, setEntryType] = useState<EntryType>('note');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clinical Note
  const [noteText, setNoteText] = useState('');

  // Vitals
  const [vitals, setVitals] = useState({
    systolic: '',
    diastolic: '',
    pulse: '',
    temperature: '',
    spo2: '',
    respiratoryRate: '',
    painScore: '',
  });

  // Observation
  const [observationText, setObservationText] = useState('');
  const [observationSeverity, setObservationSeverity] = useState<'normal' | 'info' | 'kritik'>('normal');

  // Lab Result
  const [labTest, setLabTest] = useState('');
  const [labValue, setLabValue] = useState('');
  const [labUnit, setLabUnit] = useState('ng/mL');
  const [labReference, setLabReference] = useState('');
  const [labCritical, setLabCritical] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const isOffline = connectionStatus === 'offline';
  const charLimit = 10000;
  const charCount = noteText.length;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      const maxSize = 50 * 1024 * 1024; // 50MB
      return validTypes.includes(file.type) && file.size <= maxSize;
    });

    if (validFiles.length !== files.length) {
      toast.error('Bazı dosyalar geçersiz (JPEG/PNG/PDF, maks 50MB)');
    }

    setUploadedFiles(prev => [...prev, ...validFiles]);
  };

  const handleSave = () => {
    let title = '';
    let content = '';
    let type: 'note' | 'vital' | 'lab' | 'prescription' = 'note';
    let severity: 'kritik' | 'normal' | 'info' = 'normal';

    if (entryType === 'note') {
      if (!noteText.trim()) {
        toast.error('Lütfen bir not girin');
        return;
      }
      title = 'Klinik Muayene Notu';
      content = noteText;
      type = 'note';
    } else if (entryType === 'vital') {
      if (!vitals.systolic || !vitals.diastolic || !vitals.pulse || !vitals.temperature || !vitals.spo2) {
        toast.error('Lütfen tüm vital bulguları girin');
        return;
      }

      title = 'Vital Bulgular';
      content = `TA: ${vitals.systolic}/${vitals.diastolic} mmHg · KH: ${vitals.pulse} bpm · Ateş: ${vitals.temperature}°C · SpO2: ${vitals.spo2}%`;
      if (vitals.respiratoryRate) content += ` · Solunum: ${vitals.respiratoryRate} rpm`;
      if (vitals.painScore) content += ` · Ağrı: ${vitals.painScore}/10`;
      type = 'vital';

      // Auto-flag abnormal values
      const sys = parseInt(vitals.systolic);
      const dia = parseInt(vitals.diastolic);
      const temp = parseFloat(vitals.temperature);
      if (sys > 140 || dia > 90 || temp > 37.5) {
        severity = 'kritik';
      }
    } else if (entryType === 'observation') {
      if (!observationText.trim()) {
        toast.error('Lütfen bir gözlem girin');
        return;
      }
      title = 'Gözlem Notu';
      content = observationText;
      type = 'note';
      severity = observationSeverity;
    } else if (entryType === 'lab') {
      if (!labTest || !labValue) {
        toast.error('Lütfen test türü ve sonuç değeri girin');
        return;
      }
      title = `${labTest} Sonucu`;
      content = `${labTest}: ${labValue} ${labUnit}`;
      if (labReference) content += ` · Referans aralığı: ${labReference}`;
      type = 'lab';
      if (labCritical) severity = 'kritik';
    }

    const newEntry = {
      id: `tl-${Date.now()}`,
      patientId,
      type,
      timestamp: new Date().toISOString(),
      author: activeUser.name,
      title,
      content,
      severity,
    };

    addTimelineEntry(newEntry);
    toast.success(
      isOffline
        ? 'Zaman çizelgesi yerel önbelleğe kaydedildi · Senkronize edilecek'
        : 'Zaman çizelgesi güncellendi'
    );
    handleClose();
  };

  const handleClose = () => {
    setNoteText('');
    setVitals({
      systolic: '',
      diastolic: '',
      pulse: '',
      temperature: '',
      spo2: '',
      respiratoryRate: '',
      painScore: '',
    });
    setObservationText('');
    setObservationSeverity('normal');
    setLabTest('');
    setLabValue('');
    setLabUnit('ng/mL');
    setLabReference('');
    setLabCritical(false);
    setUploadedFiles([]);
    setEntryType('note');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div
        className="rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--mb-surface-card)', width: '600px' }}
      >
        {/* Offline Banner */}
        {isOffline && (
          <div
            className="p-3 flex items-center gap-2 text-sm border-b"
            style={{ backgroundColor: '#FEF3C7', color: '#92400E', borderColor: 'var(--mb-border)' }}
          >
            <AlertCircle className="w-4 h-4" />
            <span>
              ⚠ Çevrimdışı modunda · Giriş yerel önbelleğe kaydedilecek ve bağlantı geri geldiğinde senkronize
              edilecek
            </span>
          </div>
        )}

        {/* Header */}
        <div
          className="sticky top-0 px-6 py-4 border-b flex items-center justify-between"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
              Yeni Zaman Çizelgesi Girişi
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--mb-text-muted)' }}>
              {patientName} · {patientMrn}
            </p>
          </div>
          <button onClick={handleClose} className="p-2 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" style={{ color: 'var(--mb-text)' }} />
          </button>
        </div>

        {/* Entry Type Tabs */}
        <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--mb-border)' }}>
          <div className="flex gap-2">
            {[
              { id: 'note', label: 'Klinik Not' },
              { id: 'vital', label: 'Vital Bulgular' },
              { id: 'observation', label: 'Gözlem' },
              { id: 'lab', label: 'Lab Sonucu' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setEntryType(tab.id as EntryType)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  backgroundColor: entryType === tab.id ? 'var(--mb-primary)' : 'var(--mb-surface)',
                  color: entryType === tab.id ? 'white' : 'var(--mb-text)',
                  border: `1px solid ${entryType === tab.id ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* CLINICAL NOTE TAB */}
          {entryType === 'note' && (
            <div className="space-y-4">
              <div>
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value.slice(0, charLimit))}
                  placeholder="Notunuzu yazın... · Maks 10.000 karakter"
                  rows={12}
                  className="w-full px-4 py-3 rounded-lg border outline-none focus:ring-2 resize-none"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                />
                <div className="text-right text-xs mt-1" style={{ color: 'var(--mb-text-muted)' }}>
                  {charCount} / {charLimit}
                </div>
              </div>

              <button
                className="text-sm hover:underline"
                style={{ color: 'var(--mb-primary)' }}
              >
                + ICD-10 kodu ekle
              </button>
            </div>
          )}

          {/* VITAL BULGULAR TAB */}
          {entryType === 'vital' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Blood Pressure */}
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                    Tansiyon <span style={{ color: 'var(--mb-danger)' }}>*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Sistolik"
                      value={vitals.systolic}
                      onChange={e => setVitals({ ...vitals, systolic: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                    <span className="self-center" style={{ color: 'var(--mb-text-muted)' }}>/</span>
                    <input
                      type="number"
                      placeholder="Diastolik"
                      value={vitals.diastolic}
                      onChange={e => setVitals({ ...vitals, diastolic: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                    <span className="self-center text-sm" style={{ color: 'var(--mb-text-muted)' }}>mmHg</span>
                  </div>
                </div>

                {/* Pulse */}
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                    Nabız <span style={{ color: 'var(--mb-danger)' }}>*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="72"
                      value={vitals.pulse}
                      onChange={e => setVitals({ ...vitals, pulse: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                    <span className="self-center text-sm" style={{ color: 'var(--mb-text-muted)' }}>bpm</span>
                  </div>
                </div>

                {/* Temperature */}
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                    Ateş <span style={{ color: 'var(--mb-danger)' }}>*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.1"
                      placeholder="36.5"
                      value={vitals.temperature}
                      onChange={e => setVitals({ ...vitals, temperature: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                    <span className="self-center text-sm" style={{ color: 'var(--mb-text-muted)' }}>°C</span>
                  </div>
                </div>

                {/* SpO2 */}
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                    SpO2 <span style={{ color: 'var(--mb-danger)' }}>*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="98"
                      value={vitals.spo2}
                      onChange={e => setVitals({ ...vitals, spo2: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                    <span className="self-center text-sm" style={{ color: 'var(--mb-text-muted)' }}>%</span>
                  </div>
                </div>

                {/* Respiratory Rate */}
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                    Solunum Hızı
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="16"
                      value={vitals.respiratoryRate}
                      onChange={e => setVitals({ ...vitals, respiratoryRate: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                    <span className="self-center text-sm" style={{ color: 'var(--mb-text-muted)' }}>rpm</span>
                  </div>
                </div>

                {/* Pain Score */}
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                    Ağrı Skoru
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      max="10"
                      placeholder="0-10"
                      value={vitals.painScore}
                      onChange={e => setVitals({ ...vitals, painScore: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    />
                    <span className="self-center text-sm" style={{ color: 'var(--mb-text-muted)' }}>/10</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* OBSERVATION TAB */}
          {entryType === 'observation' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Gözlem Notu
                </label>
                <textarea
                  value={observationText}
                  onChange={e => setObservationText(e.target.value)}
                  placeholder="Gözleminizi yazın..."
                  rows={8}
                  className="w-full px-4 py-3 rounded-lg border outline-none focus:ring-2 resize-none"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Önem Derecesi
                </label>
                <div className="flex gap-2">
                  {[
                    { id: 'normal', label: 'Normal', color: 'var(--mb-success)' },
                    { id: 'info', label: 'Dikkat', color: 'var(--mb-warning)' },
                    { id: 'kritik', label: 'Acil', color: 'var(--mb-danger)' },
                  ].map(severity => (
                    <button
                      key={severity.id}
                      onClick={() => setObservationSeverity(severity.id as any)}
                      className="flex-1 py-2 rounded-lg text-sm font-medium transition-all"
                      style={{
                        backgroundColor: observationSeverity === severity.id ? severity.color : 'var(--mb-surface)',
                        color: observationSeverity === severity.id ? 'white' : 'var(--mb-text)',
                        border: `1px solid ${observationSeverity === severity.id ? severity.color : 'var(--mb-border)'}`,
                      }}
                    >
                      {severity.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* LAB RESULT TAB */}
          {entryType === 'lab' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Test Türü <span style={{ color: 'var(--mb-danger)' }}>*</span>
                </label>
                <select
                  value={labTest}
                  onChange={e => setLabTest(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                >
                  <option value="">Test seçin...</option>
                  {LAB_TEST_TYPES.map(test => (
                    <option key={test} value={test}>
                      {test}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                    Sonuç Değeri <span style={{ color: 'var(--mb-danger)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="0.45"
                    value={labValue}
                    onChange={e => setLabValue(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                    Birim
                  </label>
                  <select
                    value={labUnit}
                    onChange={e => setLabUnit(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border"
                    style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                  >
                    {UNIT_OPTIONS.map(unit => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Referans Aralığı
                </label>
                <input
                  type="text"
                  placeholder="<0.04 ng/mL"
                  value={labReference}
                  onChange={e => setLabReference(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Dosya Eki (JPEG/PNG/PDF · Maks 50MB)
                </label>
                <div
                  className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition-all"
                  style={{ borderColor: 'var(--mb-border)' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--mb-text-muted)' }} />
                  <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    Dosyaları sürükle-bırak veya tıkla
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,application/pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {uploadedFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-2 rounded text-sm"
                        style={{ backgroundColor: 'var(--mb-surface)' }}
                      >
                        <span className="flex-1">{file.name}</span>
                        <span style={{ color: 'var(--mb-text-muted)' }}>
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                        <button
                          onClick={() => setUploadedFiles(files => files.filter((_, i) => i !== idx))}
                          className="text-xs hover:underline"
                          style={{ color: 'var(--mb-danger)' }}
                        >
                          Kaldır
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer" style={{ backgroundColor: 'var(--mb-surface)' }}>
                <input
                  type="checkbox"
                  checked={labCritical}
                  onChange={e => setLabCritical(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm" style={{ color: 'var(--mb-text)' }}>
                  KRİTİK olarak işaretle
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="sticky bottom-0 px-6 py-4 border-t flex items-center justify-between"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-lg border"
            style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
          >
            İptal
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 rounded-lg font-medium"
            style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
          >
            Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}
