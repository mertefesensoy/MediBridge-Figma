import { useState } from 'react';
import { Lock, Download, CreditCard, Plus, Briefcase, TestTube, AlertCircle, X, ArrowRight, Shield } from 'lucide-react';
import { toast } from 'sonner';

type TransactionStatus = 'Ödendi' | 'Beklemede' | 'İptal';

interface Transaction {
  id: string;
  service: string;
  date: string;
  provider: string;
  amount: number;
  status: TransactionStatus;
  icon: 'consult' | 'lab' | 'er' | 'imaging';
}

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'trx-001',
    service: 'Genel Konsültasyon',
    date: '12 Ekim 2026',
    provider: 'North Valley Clinic',
    amount: 150.00,
    status: 'Ödendi',
    icon: 'consult',
  },
  {
    id: 'trx-002',
    service: 'Kan Paneli Analizi',
    date: '5 Ekim 2026',
    provider: 'LabCorp Services',
    amount: 85.00,
    status: 'Ödendi',
    icon: 'lab',
  },
  {
    id: 'trx-003',
    service: 'Acil Servis Ziyareti',
    date: '28 Eylül 2026',
    provider: 'St. Jude Medical',
    amount: 1240.50,
    status: 'Beklemede',
    icon: 'er',
  },
  {
    id: 'trx-004',
    service: 'Göğüs Röntgeni',
    date: '8 Mayıs 2026',
    provider: 'MediBridge Görüntüleme',
    amount: 220.00,
    status: 'Ödendi',
    icon: 'imaging',
  },
  {
    id: 'trx-005',
    service: 'Kardiyoloji Konsültasyonu',
    date: '15 Nisan 2026',
    provider: 'Dr. Canan Erçetin',
    amount: 380.00,
    status: 'Ödendi',
    icon: 'consult',
  },
];

export function Faturalama() {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('1240.50');
  const [paymentMethod, setPaymentMethod] = useState('visa');

  const totalBalance = 1240.50;

  const handlePayment = () => {
    toast.success('Ödeme alındı', {
      description: `₺${paymentAmount} tutarında ${paymentMethod.toUpperCase()} ile ödeme kaydedildi`,
    });
    setShowPaymentModal(false);
  };

  const getTransactionIcon = (type: Transaction['icon']) => {
    switch (type) {
      case 'consult':
        return <Briefcase className="w-5 h-5" />;
      case 'lab':
        return <TestTube className="w-5 h-5" />;
      case 'er':
        return <AlertCircle className="w-5 h-5" />;
      case 'imaging':
        return <X className="w-5 h-5" />;
    }
  };

  const statusColors: Record<TransactionStatus, { bg: string; text: string }> = {
    Ödendi: { bg: '#D1FAE5', text: '#065F46' },
    Beklemede: { bg: '#FEF3C7', text: '#92400E' },
    İptal: { bg: '#FEE2E2', text: '#991B1B' },
  };

  return (
    <div className="p-6 space-y-6">
      {/* RBAC Banner */}
      <div
        className="px-4 py-2 rounded-lg flex items-center gap-2"
        style={{ backgroundColor: 'var(--mb-surface)', border: '1px solid var(--mb-border)' }}
      >
        <Lock className="w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
        <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--mb-text-muted)' }}>
          ROL: FATURALAMA · KLİNİK ERİŞİM YOK
        </span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
            Faturalama ve Sigorta
          </h1>
          <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
            <span>Faturalama</span>
            <span>›</span>
            <span>Hasta Detayı</span>
            <span>›</span>
            <span style={{ color: 'var(--mb-primary)' }}>Ayşe Yılmaz</span>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium border"
            style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
          >
            <Download className="w-4 h-4" />
            Rapor İndir
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
            style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
          >
            <Plus className="w-4 h-4" />
            Yeni Talep Oluştur
          </button>
        </div>
      </div>

      {/* Patient Header Card */}
      <div
        className="p-6 rounded-lg border"
        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
      >
        <div className="grid grid-cols-10 gap-6">
          {/* Left - Patient Info (40%) */}
          <div className="col-span-4 space-y-3">
            <div className="flex items-start gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-xl font-bold"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                AY
              </div>
              <div>
                <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--mb-text)' }}>
                  Ayşe Yılmaz
                </h2>
                <div className="flex flex-col gap-2">
                  <span
                    className="inline-block px-3 py-1 rounded-full text-xs font-medium w-fit"
                    style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-primary)' }}
                  >
                    MR-04823
                  </span>
                  <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    TC: 12345****90
                  </div>
                  <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    Telefon: 0532 *** ** 90
                  </div>
                </div>
              </div>
            </div>
            <p className="text-sm italic" style={{ color: 'var(--mb-text-muted)' }}>
              Bu görünümde sadece faturalama ile ilgili bilgiler gösterilmektedir
            </p>
          </div>

          {/* Middle - Balance (30%) */}
          <div className="col-span-3 border-l border-r px-6" style={{ borderColor: 'var(--mb-border)' }}>
            <div className="text-xs font-semibold tracking-wider uppercase mb-2" style={{ color: 'var(--mb-text-muted)' }}>
              TOPLAM BAKIYE
            </div>
            <div className="text-4xl font-bold mb-2" style={{ color: 'var(--mb-text)' }}>
              ₺{totalBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
              Son ekstre: 24 Ekim 2026
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowPaymentModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                <CreditCard className="w-4 h-4" />
                Ödeme Al
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm border"
                style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
              >
                <Download className="w-4 h-4" />
                PDF İndir
              </button>
            </div>
          </div>

          {/* Right - Insurance (30%) */}
          <div className="col-span-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--mb-text-muted)' }}>
                SIGORTA DURUMU
              </div>
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#D1FAE5' }}
              >
                <span className="text-xs">✓</span>
              </div>
            </div>
            <div className="font-bold mb-3" style={{ color: 'var(--mb-text)' }}>
              BlueCross PPO · Aktif
            </div>
            <div className="space-y-2 text-sm mb-3">
              <div className="flex justify-between">
                <span style={{ color: 'var(--mb-text-muted)' }}>Birincil Kapsam:</span>
                <span style={{ color: 'var(--mb-text)' }}>Aktif</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--mb-text-muted)' }}>Ödenebilir Limit:</span>
                <span style={{ color: 'var(--mb-text)' }}>₺3.200</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--mb-text-muted)' }}>Yıllık Muafiyet:</span>
                <span style={{ color: 'var(--mb-text)' }}>₺500</span>
              </div>
            </div>
            <button className="text-sm font-medium hover:underline" style={{ color: 'var(--mb-primary)' }}>
              Plan Detayları →
            </button>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-5 gap-6">
        {/* Left - Recent Transactions (60%) */}
        <div className="col-span-3">
          <div
            className="rounded-lg border"
            style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
          >
            <div className="p-6 border-b" style={{ borderColor: 'var(--mb-border)' }}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold" style={{ color: 'var(--mb-text)' }}>
                  Son İşlemler
                </h3>
                <button className="text-sm font-medium hover:underline" style={{ color: 'var(--mb-primary)' }}>
                  Tümünü Gör →
                </button>
              </div>
              <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Bu hastaya ait faturalandırılmış hizmetler · {MOCK_TRANSACTIONS.length} işlem
              </p>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--mb-border)' }}>
              {MOCK_TRANSACTIONS.map(transaction => (
                <div key={transaction.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-start gap-4 flex-1">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-primary)' }}
                    >
                      {getTransactionIcon(transaction.icon)}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
                        {transaction.service}
                      </div>
                      <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                        {transaction.date} · {transaction.provider}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold" style={{ color: 'var(--mb-text)' }}>
                        ₺{transaction.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: statusColors[transaction.status]?.bg,
                        color: statusColors[transaction.status]?.text,
                      }}
                    >
                      {transaction.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right - Clinical Notes LOCKED (40%) */}
        <div className="col-span-2">
          <div
            className="rounded-lg border p-8 flex flex-col items-center justify-center text-center min-h-[500px]"
            style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
              style={{ backgroundColor: '#E5E7EB' }}
            >
              <Lock className="w-10 h-10" style={{ color: '#6B7280' }} />
            </div>
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--mb-text)' }}>
              Erişim Kısıtlandı
            </h3>
            <p className="text-sm mb-6 max-w-sm leading-relaxed" style={{ color: 'var(--mb-text-muted)' }}>
              Klinik notlar, doktor muayene kayıtları ve hasta öyküsü bilgileri, KVKK kapsamında ve rol tabanlı
              erişim kontrolü (RBAC) gereği, faturalama personeli için görüntülenmemektedir.
            </p>
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold"
              style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
            >
              <Shield className="w-4 h-4" style={{ color: 'var(--mb-primary)' }} />
              <span style={{ color: 'var(--mb-text-muted)' }}>
                Erişim Politikası: Rol-Bazlı Güvenlik (RBAC)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowPaymentModal(false)}
        >
          <div
            className="w-full max-w-md p-6 rounded-lg"
            style={{ backgroundColor: 'var(--mb-surface-card)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
                Ödeme Al
              </h3>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="w-5 h-5" style={{ color: 'var(--mb-text-muted)' }} />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--mb-text)' }}>
                  Ödeme Tutarı
                </label>
                <div className="relative">
                  <span
                    className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold"
                    style={{ color: 'var(--mb-text-muted)' }}
                  >
                    ₺
                  </span>
                  <input
                    type="text"
                    value={paymentAmount}
                    onChange={e => setPaymentAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 rounded-lg border outline-none text-lg font-semibold"
                    style={{
                      backgroundColor: 'var(--mb-surface)',
                      borderColor: 'var(--mb-border)',
                      color: 'var(--mb-text)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--mb-text)' }}>
                  Ödeme Yöntemi
                </label>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border outline-none"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                >
                  <option value="visa">Visa/Mastercard</option>
                  <option value="sgk">SGK</option>
                  <option value="nakit">Nakit</option>
                  <option value="havale">Havale/EFT</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 px-4 py-3 rounded-lg font-medium border"
                style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
              >
                İptal
              </button>
              <button
                onClick={handlePayment}
                className="flex-1 px-4 py-3 rounded-lg font-medium"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                Ödemeyi Al
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
