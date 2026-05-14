import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Check, Paperclip, FileText, Activity, Pill, Upload, PlusCircle, Share2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { NewTimelineEntryModal } from '../components/NewTimelineEntryModal';
import { NewPrescriptionModal } from '../components/NewPrescriptionModal';
import { GuvenliSevkModal } from '../components/GuvenliSevkModal';
import { EmptyState } from '../components/EmptyState';

export function PatientDetail() {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const { patients, timelineEntries, prescriptions, appointments } = useApp();
  const [activeTab, setActiveTab] = useState('all');
  const [dateFilter, setDateFilter] = useState('30');
  const [showNewEntryModal, setShowNewEntryModal] = useState(false);
  const [showNewPrescriptionModal, setShowNewPrescriptionModal] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [showFileUploadModal, setShowFileUploadModal] = useState(false);

  const patient = patients.find(p => p.id === patientId);
  const patientTimeline = timelineEntries.filter(e => e.patientId === patientId);
  const patientPrescriptions = prescriptions.filter(p =>
    p.patientId === patientId && (p.status === 'Gönderildi' || p.status === 'Beklemede')
  );

  // Find today's appointment for this patient
  const todayDate = new Date().toISOString().split('T')[0];
  const todayAppointment = appointments.find(
    apt => apt.patientId === patientId && apt.date >= todayDate
  );

  // Filter timeline by tab
  const filteredTimeline = patientTimeline.filter(entry => {
    if (activeTab === 'all') return true;
    if (activeTab === 'notes') return entry.type === 'note';
    if (activeTab === 'vital') return entry.type === 'vital';
    if (activeTab === 'lab') return entry.type === 'lab';
    if (activeTab === 'prescription') return entry.type === 'prescription';
    if (activeTab === 'files') return false; // No files yet
    return true;
  });

  const tabs = [
    { id: 'all', label: 'Tümü' },
    { id: 'notes', label: 'Notlar' },
    { id: 'vital', label: 'Vital' },
    { id: 'lab', label: 'Lab Sonuç' },
    { id: 'prescription', label: 'Reçete' },
    { id: 'files', label: 'Ek Dosya' },
  ];

  const getAuthorRolePill = (author: string) => {
    if (author.includes('Hemşire')) {
      return { bg: '#14B8A6', text: 'white', label: 'Hemşire' };
    }
    if (author.includes('Dr.')) {
      return { bg: 'var(--mb-primary)', text: 'white', label: 'Doktor' };
    }
    return { bg: 'var(--mb-text-muted)', text: 'white', label: 'Sistem' };
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date('2026-05-14T15:00:00');
    const then = new Date(timestamp);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) return `${diffMins} dk önce`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} saat önce`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} gün önce`;
  };

  if (!patient) {
    return (
      <div className="p-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-4 text-sm hover:underline"
          style={{ color: 'var(--mb-primary)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          Geri
        </button>
        <div
          className="rounded-lg p-6 text-center"
          style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
        >
          <p style={{ color: 'var(--mb-text-muted)' }}>Hasta bulunamadı</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-4 text-sm hover:underline"
        style={{ color: 'var(--mb-primary)' }}
      >
        <ArrowLeft className="w-4 h-4" />
        Geri
      </button>

      <div className="flex gap-6 h-full">
        {/* LEFT SIDEBAR */}
        <div className="flex-shrink-0 space-y-4" style={{ width: '380px' }}>
          {/* Patient Header Card */}
          <div
            className="rounded-lg p-6"
            style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
          >
            <div className="flex items-start gap-4 mb-4">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                {patient.name
                  .split(' ')
                  .map(n => n[0])
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--mb-text)' }}>
                  {patient.name}
                </h1>
                <p className="mb-2" style={{ color: 'var(--mb-text-muted)' }}>
                  {patient.age} yaş · {patient.gender}
                </p>
                <span
                  className="inline-block px-3 py-1 rounded-full text-sm"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  {patient.mrn}
                </span>
              </div>
            </div>

            <div className="space-y-2 mb-4 text-sm">
              <div style={{ color: 'var(--mb-text-muted)' }}>
                Telefon: <span style={{ color: 'var(--mb-text)' }}>{patient.phone}</span>
              </div>
              <div className="flex items-center gap-2" style={{ color: 'var(--mb-text-muted)' }}>
                Sigorta:{' '}
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--mb-success)' }} />
                  <span style={{ color: 'var(--mb-text)' }}>{patient.insurance}</span>
                </div>
              </div>
              <div style={{ color: 'var(--mb-text-muted)' }}>
                Atanmış Hekim: <span style={{ color: 'var(--mb-text)' }}>Dr. Canan Erçetin · Kardiyoloji</span>
              </div>
            </div>

            <button
              onClick={() => setShowReferralModal(true)}
              className="text-sm hover:underline flex items-center gap-1 mt-2"
              style={{ color: 'var(--mb-primary)' }}
            >
              🔗 Bu hastayı bir uzmana sevk et
            </button>

            {patient.allergies && (
              <div
                className="p-3 rounded-lg flex items-center gap-2 text-sm mt-4"
                style={{ backgroundColor: '#FEE2E2', color: 'var(--mb-danger)' }}
              >
                <span>⚠</span>
                <span>
                  <strong>Alerji:</strong> {patient.allergies}
                </span>
              </div>
            )}
          </div>

          {/* Vital Bulgular Card */}
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                Son Vital Bulgular
              </h3>
              <span className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                10 Mayıs 2026 · 14:30
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Tansiyon', value: '120/80 mmHg' },
                { label: 'Nabız', value: '72 bpm' },
                { label: 'Ateş', value: '36.5°C' },
                { label: 'SpO2', value: '98%' },
              ].map((vital, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: 'var(--mb-surface)' }}
                >
                  <div className="text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                    {vital.label}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                      {vital.value}
                    </span>
                    <Check className="w-4 h-4" style={{ color: 'var(--mb-success)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Aktif Reçeteler Card */}
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
          >
            <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
              Aktif Reçeteler
            </h3>
            <div className="space-y-2">
              {patientPrescriptions.length === 0 ? (
                <p className="text-sm text-center py-4" style={{ color: 'var(--mb-text-muted)' }}>
                  Aktif reçete bulunmuyor
                </p>
              ) : (
                patientPrescriptions.map((rx, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg"
                    style={{ backgroundColor: 'var(--mb-surface)' }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium" style={{ color: 'var(--mb-text-muted)' }}>
                        {rx.id}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full text-xs"
                        style={{
                          backgroundColor: rx.status === 'Gönderildi' ? 'var(--mb-primary)' : '#F59E0B',
                          color: 'white'
                        }}
                      >
                        {rx.status}
                      </span>
                    </div>
                    {rx.drugs.map((drug, drugIdx) => (
                      <div key={drugIdx} className="mb-2 last:mb-0">
                        <div className="font-medium text-sm" style={{ color: 'var(--mb-text)' }}>
                          {drug.name}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                          {drug.frequency} · {drug.duration}
                        </div>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT MAIN AREA - SMART TIMELINE */}
        <div className="flex-1 min-w-0">
          {/* ACTION TOOLBAR */}
          <div
            className="rounded-lg p-4 shadow-sm mb-4"
            style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowNewEntryModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:opacity-90"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  <PlusCircle className="w-4 h-4" />
                  + Yeni Giriş Ekle
                </button>
                <button
                  onClick={() => setShowNewPrescriptionModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all hover:opacity-90"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  <Pill className="w-4 h-4" />
                  + Yeni Reçete
                </button>
                <button
                  onClick={() => setShowReferralModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium border transition-all hover:bg-gray-50"
                  style={{ borderColor: 'var(--mb-primary)', color: 'var(--mb-primary)' }}
                >
                  <Share2 className="w-4 h-4" />
                  🔗 Hasta Sevki Oluştur
                </button>
                <button
                  onClick={() => setShowFileUploadModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium border transition-all hover:bg-gray-50"
                  style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                >
                  <Paperclip className="w-4 h-4" />
                  📎 Dosya Ekle
                </button>
              </div>

              {/* Appointment Status */}
              <div
                className="px-4 py-2 rounded-full text-sm font-medium"
                style={{
                  backgroundColor: todayAppointment?.status === 'Geldi' ? 'var(--mb-accent)' : 'var(--mb-surface)',
                  color: todayAppointment?.status === 'Geldi' ? 'var(--mb-success)' : 'var(--mb-text-muted)',
                }}
              >
                {todayAppointment?.status === 'Geldi'
                  ? 'GELDİ · Muayene Devam Ediyor'
                  : todayAppointment
                  ? `RANDEVU ${todayAppointment.time} · Henüz Gelmedi`
                  : 'Bugün Randevu Yok'}
              </div>
            </div>
          </div>

          {/* Header */}
          <div className="mb-4">
            <h2 className="text-2xl font-semibold" style={{ color: 'var(--mb-text)' }}>
              Akıllı Zaman Çizelgesi
            </h2>
          </div>

          {/* Tabs and Filter */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-1 p-1 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-4 py-2 rounded text-sm font-medium transition-all"
                  style={{
                    backgroundColor: activeTab === tab.id ? 'var(--mb-surface-card)' : 'transparent',
                    color: activeTab === tab.id ? 'var(--mb-primary)' : 'var(--mb-text-muted)',
                    boxShadow: activeTab === tab.id ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border text-sm"
              style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
            >
              <option value="7">Son 7 gün</option>
              <option value="30">Son 30 gün</option>
              <option value="90">Son 90 gün</option>
              <option value="all">Tümü</option>
            </select>
          </div>

          {/* Timeline Entries */}
          <div className="space-y-4">
            {filteredTimeline.length === 0 && (
              <EmptyState
                icon={<FileText className="w-12 h-12" />}
                title="Bu hasta için henüz klinik kayıt yok"
                description="İlk girişi siz ekleyin. 'Yeni Giriş Ekle' butonuna tıklayarak başlayabilirsiniz."
              />
            )}

            {filteredTimeline
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
              .map((entry, idx) => {
                const rolePill = getAuthorRolePill(entry.author);
                const timeAgo = getTimeAgo(entry.timestamp);

                return (
                  <div
                    key={idx}
                    className="rounded-lg p-4 relative"
                    style={{
                      backgroundColor: 'var(--mb-surface-card)',
                      border: '1px solid var(--mb-border)',
                      borderLeft: `4px solid ${entry.severity === 'kritik' ? 'var(--mb-danger)' : 'var(--mb-primary)'}`,
                    }}
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded-full text-xs"
                          style={{ backgroundColor: rolePill.bg, color: rolePill.text }}
                        >
                          {rolePill.label}
                        </span>
                        <span className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                          {entry.author}
                        </span>
                        {entry.severity === 'kritik' && (
                          <span
                            className="px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{ backgroundColor: 'var(--mb-danger)', color: 'white' }}
                          >
                            KRİTİK
                          </span>
                        )}
                      </div>
                      <span className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                        {new Date(entry.timestamp).toLocaleDateString('tr-TR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        ·{' '}
                        {new Date(entry.timestamp).toLocaleTimeString('tr-TR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        · {timeAgo}
                      </span>
                    </div>

                    {/* Title */}
                    <h4 className="font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
                      {entry.title}
                    </h4>

                    {/* Content */}
                    <p className="text-sm mb-3" style={{ color: 'var(--mb-text)' }}>
                      {entry.content}
                    </p>

                    {/* Files (for lab results) */}
                    {entry.type === 'lab' && entry.severity === 'kritik' && (
                      <div className="flex gap-2 mb-3">
                        {['Lab_Sonuc_TRP_240510.pdf', 'EKG_140530.pdf'].map((file, fileIdx) => (
                          <button
                            key={fileIdx}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border"
                            style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                          >
                            <Paperclip className="w-3 h-3" />
                            {file}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Approval Status */}
                    {entry.type === 'lab' && entry.severity === 'kritik' && (
                      <div className="text-xs" style={{ color: 'var(--mb-success)' }}>
                        Onaylandı · Dr. Erçetin · 14:48
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* New Timeline Entry Modal */}
      <NewTimelineEntryModal
        isOpen={showNewEntryModal}
        onClose={() => setShowNewEntryModal(false)}
        patientId={patientId || ''}
        patientName={patient.name}
        patientMrn={patient.mrn}
      />

      {/* New Prescription Modal */}
      <NewPrescriptionModal
        isOpen={showNewPrescriptionModal}
        onClose={() => setShowNewPrescriptionModal(false)}
        patientId={patientId || ''}
        patientName={patient.name}
        patientMrn={patient.mrn}
        patientAge={patient.age}
        patientAllergies={patient.allergies}
      />

      {/* Güvenli Sevk Modal */}
      <GuvenliSevkModal
        isOpen={showReferralModal}
        onClose={() => setShowReferralModal(false)}
        patientId={patientId || ''}
        patientName={patient.name}
        patientMrn={patient.mrn}
      />

      {/* File Upload Modal */}
      {showFileUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div
            className="rounded-xl shadow-2xl"
            style={{ backgroundColor: 'var(--mb-surface-card)', width: '540px' }}
          >
            {/* Header */}
            <div
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{ borderColor: 'var(--mb-border)' }}
            >
              <div>
                <h2 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
                  Dosya Ekle
                </h2>
                <p className="text-sm mt-0.5" style={{ color: 'var(--mb-text-muted)' }}>
                  Hasta: {patient.name} · {patient.mrn}
                </p>
              </div>
              <button
                onClick={() => setShowFileUploadModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" style={{ color: 'var(--mb-text)' }} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Drag-Drop Area */}
              <div
                className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:bg-gray-50 transition-colors"
                style={{ borderColor: 'var(--mb-border)' }}
                onClick={() => {
                  // Trigger file input
                  document.getElementById('fileInput')?.click();
                }}
              >
                <Upload className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--mb-text-muted)' }} />
                <p className="font-medium mb-2" style={{ color: 'var(--mb-text)' }}>
                  Dosyaları sürükleyin veya tıklayarak seçin
                </p>
                <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  JPEG, PNG, PDF · Max 50MB
                </p>
                <input
                  id="fileInput"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      // Handle file upload
                      console.log('Files selected:', e.target.files);
                      setShowFileUploadModal(false);
                    }
                  }}
                />
              </div>

              {/* File Type Chips */}
              <div className="flex gap-2 mt-4 justify-center">
                {['Lab Sonucu', 'Radyoloji', 'EKG', 'Diğer'].map(type => (
                  <button
                    key={type}
                    className="px-3 py-1.5 rounded-lg text-sm border hover:bg-gray-50"
                    style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div
              className="px-6 py-4 border-t flex items-center justify-end gap-2"
              style={{ borderColor: 'var(--mb-border)' }}
            >
              <button
                onClick={() => setShowFileUploadModal(false)}
                className="px-4 py-2 rounded-lg border"
                style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
              >
                İptal
              </button>
              <button
                className="px-6 py-2 rounded-lg font-medium"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                Yükle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
