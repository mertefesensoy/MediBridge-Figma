import { useState } from 'react';
import { X, Lock, Mail, Check, FileText, TestTube, Image, Pill, DollarSign, User, Copy, Shield, Clock, Eye, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';

interface GuvenliSevkModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
  patientMrn: string;
}

interface MedicalRecord {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  disabled?: boolean;
  disabledReason?: string;
  hasCritical?: boolean;
}

const MEDICAL_RECORDS: MedicalRecord[] = [
  {
    id: 'notes',
    label: 'Klinik Notlar',
    description: '3 not · Son 30 gün\nKardiyak muayene, EKG yorumu...',
    icon: <FileText className="w-5 h-5" />,
  },
  {
    id: 'lab',
    label: 'Lab Sonuçları',
    description: '5 sonuç\nTroponin, CRP, Lipid',
    icon: <TestTube className="w-5 h-5" />,
    hasCritical: true,
  },
  {
    id: 'imaging',
    label: 'Görüntüleme',
    description: 'Göğüs Röntgeni\n2 dosya · 8 May 2026',
    icon: <Image className="w-5 h-5" />,
  },
  {
    id: 'prescriptions',
    label: 'Reçete Geçmişi',
    description: '12 reçete kaydı',
    icon: <Pill className="w-5 h-5" />,
  },
  {
    id: 'billing',
    label: 'Faturalama Geçmişi',
    description: 'Sevk için gerekli değil',
    icon: <DollarSign className="w-5 h-5" />,
    disabled: true,
    disabledReason: 'Sevk için gerekli değil',
  },
  {
    id: 'demographics',
    label: 'Demografik Detay',
    description: 'Otomatik anonimleştirilmiş',
    icon: <User className="w-5 h-5" />,
    disabled: true,
    disabledReason: 'Otomatik anonimleştirilmiş',
  },
];

export function GuvenliSevkModal({
  isOpen,
  onClose,
  patientId,
  patientName,
  patientMrn,
}: GuvenliSevkModalProps) {
  const { createReferral, addTimelineEntry, activeUser } = useApp();
  const [specialistName, setSpecialistName] = useState('');
  const [institution, setInstitution] = useState('');
  const [specialistEmail, setSpecialistEmail] = useState('');
  const [selectedRecords, setSelectedRecords] = useState<string[]>(['notes', 'lab', 'imaging']);
  const [linkValidity, setLinkValidity] = useState<24 | 48 | 72>(48);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [accessKey, setAccessKey] = useState('');
  const [referralLink, setReferralLink] = useState('');

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isVerifiedDomain = (email: string) => {
    if (!isValidEmail(email)) return false;
    const domain = email.split('@')[1]?.toLowerCase();
    const verifiedDomains = [
      'edu.tr',
      'hacettepe.edu.tr',
      'ankara.edu.tr',
      'gazi.edu.tr',
      'hospital.gov.tr',
    ];
    return verifiedDomains.some(vd => domain?.endsWith(vd));
  };

  const toggleRecord = (recordId: string) => {
    if (MEDICAL_RECORDS.find(r => r.id === recordId)?.disabled) return;

    if (selectedRecords.includes(recordId)) {
      setSelectedRecords(selectedRecords.filter(id => id !== recordId));
    } else {
      setSelectedRecords([...selectedRecords, recordId]);
    }
  };

  const estimatedSize = (selectedRecords.length * 2.8).toFixed(1);

  const generateAccessKey = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let key = '';
    for (let i = 0; i < 8; i++) {
      key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return key;
  };

  const generateReferralLink = () => {
    const date = new Date().toISOString().split('T')[0];
    const patientSlug = patientName.toLowerCase().split(' ').join('-').replace(/[^a-z-]/g, '');
    const random = Math.random().toString(36).substring(2, 6);
    return `https://medibridge.health/r/${patientSlug}-${patientMrn.toLowerCase()}-${date}-${random}`;
  };

  const handleCreateReferral = () => {
    if (!specialistName.trim() || !institution.trim() || !specialistEmail.trim()) {
      toast.error('Lütfen tüm alanları doldurun');
      return;
    }

    if (!isValidEmail(specialistEmail)) {
      toast.error('Geçerli bir e-posta adresi girin');
      return;
    }

    if (selectedRecords.length === 0) {
      toast.error('Lütfen en az bir kayıt seçin');
      return;
    }

    const key = generateAccessKey();
    const link = generateReferralLink();

    setAccessKey(key);
    setReferralLink(link);

    // Create referral
    createReferral({
      id: `ref-${Date.now()}`,
      patientId,
      fromDepartment: activeUser.department,
      toDepartment: `${specialistName} · ${institution}`,
      reason: 'Kardiyoloji konsültasyonu',
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
    });

    // Add timeline entry
    addTimelineEntry({
      id: `tl-${Date.now()}`,
      patientId,
      type: 'note',
      timestamp: new Date().toISOString(),
      author: activeUser.name,
      title: 'Güvenli sevk oluşturuldu',
      content: `${specialistName} · ${linkValidity} saat geçerli`,
      severity: 'info',
    });

    setShowSuccessModal(true);
  };

  const handleClose = () => {
    setSpecialistName('');
    setInstitution('');
    setSpecialistEmail('');
    setSelectedRecords(['notes', 'lab', 'imaging']);
    setLinkValidity(48);
    setShowSuccessModal(false);
    setAccessKey('');
    setReferralLink('');
    onClose();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Link kopyalandı');
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(accessKey);
    toast.success('Erişim anahtarı kopyalandı');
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
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--mb-primary)' }}
              >
                <Lock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
                  Güvenli Hasta Sevki
                </h2>
                <p className="text-sm mt-0.5" style={{ color: 'var(--mb-text-muted)' }}>
                  Hasta: {patientName} · {patientMrn} · Kardiyoloji konsültasyonu
                </p>
              </div>
            </div>
            <button onClick={handleClose} className="p-2 rounded-lg hover:bg-gray-100">
              <X className="w-5 h-5" style={{ color: 'var(--mb-text)' }} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Sevk Edilen Uzman */}
            <div>
              <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
                Sevk Edilen Uzman
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--mb-text)' }}>
                    Uzman Adı
                  </label>
                  <input
                    type="text"
                    placeholder="Örn: Dr. Mehmet Aksoy"
                    value={specialistName}
                    onChange={e => setSpecialistName(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border outline-none focus:ring-2"
                    style={{
                      backgroundColor: 'var(--mb-surface)',
                      borderColor: 'var(--mb-border)',
                      color: 'var(--mb-text)',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--mb-text)' }}>
                    Kurum
                  </label>
                  <input
                    type="text"
                    placeholder="Örn: Hacettepe Üniversitesi Tıp Fakültesi"
                    value={institution}
                    onChange={e => setInstitution(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border outline-none focus:ring-2"
                    style={{
                      backgroundColor: 'var(--mb-surface)',
                      borderColor: 'var(--mb-border)',
                      color: 'var(--mb-text)',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--mb-text)' }}>
                    Uzman E-posta Adresi
                  </label>
                  <div className="relative">
                    <Mail
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                      style={{ color: 'var(--mb-text-muted)' }}
                    />
                    <input
                      type="email"
                      placeholder="uzman@hastane.edu.tr"
                      value={specialistEmail}
                      onChange={e => setSpecialistEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-lg border outline-none focus:ring-2"
                      style={{
                        backgroundColor: 'var(--mb-surface)',
                        borderColor: isValidEmail(specialistEmail) && isVerifiedDomain(specialistEmail)
                          ? 'var(--mb-success)'
                          : 'var(--mb-border)',
                        color: 'var(--mb-text)',
                      }}
                    />
                  </div>
                  {isValidEmail(specialistEmail) && isVerifiedDomain(specialistEmail) && (
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Check className="w-4 h-4" style={{ color: 'var(--mb-success)' }} />
                      <span className="text-sm" style={{ color: 'var(--mb-success)' }}>
                        Doğrulanmış kurum
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Paylaşılacak Tıbbi Kayıtlar */}
            <div>
              <h3 className="font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
                Paylaşılacak Tıbbi Kayıtlar
              </h3>
              <p className="text-sm mb-3" style={{ color: 'var(--mb-danger)' }}>
                Sadece seçili kayıtlar uzman ile paylaşılacaktır · Diğer hasta verileri gizli kalacaktır
              </p>

              <div className="grid grid-cols-2 gap-3 mb-3">
                {MEDICAL_RECORDS.map(record => (
                  <button
                    key={record.id}
                    onClick={() => toggleRecord(record.id)}
                    disabled={record.disabled}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      record.disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:shadow-sm'
                    }`}
                    style={{
                      backgroundColor: selectedRecords.includes(record.id) && !record.disabled
                        ? 'var(--mb-accent)'
                        : 'var(--mb-surface)',
                      borderColor: selectedRecords.includes(record.id) && !record.disabled
                        ? 'var(--mb-primary)'
                        : 'var(--mb-border)',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedRecords.includes(record.id) && !record.disabled}
                        onChange={() => {}}
                        disabled={record.disabled}
                        className="mt-0.5"
                      />
                      <div
                        className="flex-shrink-0 mt-0.5"
                        style={{ color: record.disabled ? 'var(--mb-text-muted)' : 'var(--mb-primary)' }}
                      >
                        {record.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm" style={{ color: 'var(--mb-text)' }}>
                            {record.label}
                          </span>
                          {record.hasCritical && (
                            <span
                              className="px-1.5 py-0.5 rounded text-xs"
                              style={{ backgroundColor: 'var(--mb-danger)', color: 'white' }}
                            >
                              1 KRİTİK
                            </span>
                          )}
                        </div>
                        <p className="text-xs whitespace-pre-line" style={{ color: 'var(--mb-text-muted)' }}>
                          {record.description}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div
                className="p-3 rounded-lg text-sm"
                style={{ backgroundColor: '#DBEAFE', color: '#1E40AF' }}
              >
                {selectedRecords.length} kayıt seçildi · Tahmini paylaşım boyutu: {estimatedSize} MB · Otomatik
                anonimleştirme: Aktif
              </div>
            </div>

            {/* Link Güvenlik Ayarları */}
            <div>
              <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
                Link Güvenlik Ayarları
              </h3>
              <div className="mb-2">
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Link Geçerlilik Süresi
                </label>
                <div className="flex gap-2">
                  {[24, 48, 72].map(hours => (
                    <button
                      key={hours}
                      onClick={() => setLinkValidity(hours as 24 | 48 | 72)}
                      className="flex-1 py-2 rounded-lg text-sm font-medium transition-all"
                      style={{
                        backgroundColor: linkValidity === hours ? 'var(--mb-primary)' : 'var(--mb-surface)',
                        color: linkValidity === hours ? 'white' : 'var(--mb-text)',
                        border: `1px solid ${linkValidity === hours ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
                      }}
                    >
                      {hours} saat
                    </button>
                  ))}
                </div>
                <p className="text-xs mt-1.5" style={{ color: 'var(--mb-text-muted)' }}>
                  {linkValidity} saatten sonra link otomatik olarak çalışmaz hale gelir
                </p>
              </div>
            </div>

            {/* Oluşturulacak Link Önizlemesi */}
            <div
              className="p-4 rounded-lg border-2"
              style={{ backgroundColor: '#F0FDF4', borderColor: '#10B981' }}
            >
              <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
                Oluşturulacak Link Önizlemesi
              </h4>
              <div
                className="p-3 rounded-lg mb-3 font-mono text-sm"
                style={{ backgroundColor: 'white', color: 'var(--mb-text)' }}
              >
                https://medibridge.health/r/{patientName.toLowerCase().split(' ').join('-')}-{patientMrn.toLowerCase()}-2026-05-14-x7q8
              </div>
              <div className="flex flex-wrap gap-2">
                <div
                  className="px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5"
                  style={{ backgroundColor: 'white' }}
                >
                  <Shield className="w-3 h-3" />
                  AES-256 şifreli
                </div>
                <div
                  className="px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5"
                  style={{ backgroundColor: 'white' }}
                >
                  <Clock className="w-3 h-3" />
                  {linkValidity} saat geçerli
                </div>
                <div
                  className="px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5"
                  style={{ backgroundColor: 'white' }}
                >
                  <Eye className="w-3 h-3" />
                  İlk erişimde bildirim
                </div>
                <div
                  className="px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5"
                  style={{ backgroundColor: 'white' }}
                >
                  <Trash2 className="w-3 h-3" />
                  Tek kullanımlık şifre
                </div>
              </div>
            </div>

            {/* Maksimum Erişim Denemesi */}
            <div
              className="p-3 rounded-lg text-sm"
              style={{ backgroundColor: '#FEF3C7' }}
            >
              <p style={{ color: '#92400E' }}>
                <strong>5 deneme</strong> · 5 başarısız erişimden sonra link kalıcı olarak devre dışı bırakılır
              </p>
              <p className="text-xs mt-1" style={{ color: '#92400E', opacity: 0.8 }}>
                Başarısız erişimde size bildirim gönderilir
              </p>
            </div>
          </div>

          {/* Footer */}
          <div
            className="sticky bottom-0 px-6 py-4 border-t flex items-center justify-end gap-2"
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
              onClick={handleCreateReferral}
              className="px-6 py-2 rounded-lg font-medium"
              style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
            >
              Sevki Oluştur ve Gönder
            </button>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] backdrop-blur-sm">
          <div
            className="rounded-xl shadow-2xl p-6"
            style={{ backgroundColor: 'var(--mb-surface-card)', width: '480px' }}
          >
            {/* Success Icon */}
            <div className="flex justify-center mb-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#D1FAE5' }}
              >
                <Check className="w-8 h-8" style={{ color: 'var(--mb-success)' }} />
              </div>
            </div>

            {/* Title */}
            <h3 className="text-xl font-semibold text-center mb-2" style={{ color: 'var(--mb-text)' }}>
              Sevk Oluşturuldu
            </h3>
            <p className="text-center text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
              Link e-posta ile gönderildi: {specialistEmail}
            </p>

            {/* Access Key */}
            <div
              className="p-4 rounded-lg mb-4"
              style={{ backgroundColor: 'var(--mb-surface)', border: '2px dashed var(--mb-border)' }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                  Erişim Anahtarı:
                </span>
                <button
                  onClick={handleCopyKey}
                  className="p-1.5 rounded hover:bg-gray-100"
                >
                  <Copy className="w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
                </button>
              </div>
              <div className="text-2xl font-mono font-bold text-center" style={{ color: 'var(--mb-primary)' }}>
                {accessKey}
              </div>
            </div>

            <p className="text-sm text-center mb-6" style={{ color: 'var(--mb-text-muted)' }}>
              Bu anahtarı uzmana telefonla veya yüz yüze iletin · E-posta ile gönderilmedi
            </p>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleCopyLink}
                className="flex-1 py-2 rounded-lg border"
                style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
              >
                Linki Kopyala
              </button>
              <button
                onClick={handleClose}
                className="flex-1 py-2 rounded-lg font-medium"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
