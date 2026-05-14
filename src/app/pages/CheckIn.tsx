import { useState, useEffect } from 'react';
import { CheckCircle, AlertTriangle, HelpCircle, Accessibility, Printer } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

type CheckInStep = 1 | 2 | 3;

interface AppointmentData {
  patientName: string;
  time: string;
  doctor: string;
  queueNumber: string;
  estimatedWait: number;
}

export function CheckIn() {
  const { connectionStatus, appointments, updateAppointment } = useApp();
  const [currentStep, setCurrentStep] = useState<CheckInStep>(1);
  const [manualName, setManualName] = useState('');
  const [manualRef, setManualRef] = useState('');
  const [appointmentData, setAppointmentData] = useState<AppointmentData | null>(null);

  const isOffline = connectionStatus === 'offline';

  // Mock QR scan after 3 seconds on step 1
  useEffect(() => {
    if (currentStep === 1) {
      // Auto-scan simulation disabled for demo - user must click
    }
  }, [currentStep]);

  // Auto-reset after 5 seconds on step 3
  useEffect(() => {
    if (currentStep === 3) {
      const timer = setTimeout(() => {
        resetKiosk();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  const resetKiosk = () => {
    setCurrentStep(1);
    setManualName('');
    setManualRef('');
    setAppointmentData(null);
  };

  const handleManualLookup = () => {
    // Mock appointment lookup
    const mockData: AppointmentData = {
      patientName: 'Ayşe Yılmaz',
      time: '09:00',
      doctor: 'Dr. Canan Erçetin',
      queueNumber: 'A-23',
      estimatedWait: 12,
    };
    setAppointmentData(mockData);
    setCurrentStep(2);
  };

  const handleConfirm = () => {
    // Update appointment status to "Geldi" (FR-03)
    const appointment = appointments.find(
      apt => apt.patientName === appointmentData?.patientName && apt.time === appointmentData?.time
    );
    if (appointment) {
      updateAppointment(appointment.id, { status: 'Geldi' });
    }
    setCurrentStep(3);
  };

  const handleReject = () => {
    setCurrentStep(1);
    setAppointmentData(null);
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--mb-surface)' }}>
      {/* Top Bar */}
      <div
        className="px-6 py-4 flex items-center justify-between border-b"
        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
      >
        <div className="flex items-center gap-4">
          <div className="text-2xl font-bold" style={{ color: 'var(--mb-primary)' }}>
            MediBridge
          </div>
          <div className="text-lg font-semibold" style={{ color: 'var(--mb-text)' }}>
            Hasta Check-in
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            className="px-3 py-1.5 rounded border text-sm font-medium"
            style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
          >
            TR / EN
          </button>
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
          >
            <span className="text-sm font-semibold">👤</span>
          </div>
        </div>
      </div>

      {/* Offline Strip */}
      {isOffline && (
        <div
          className="px-6 py-2 text-center text-sm font-medium"
          style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}
        >
          ⚠ Çevrimdışı Modu · Veriler Daha Sonra Senkronize Edilecek
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Step Indicator */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold"
              style={{
                backgroundColor: currentStep >= 1 ? 'var(--mb-primary)' : 'var(--mb-surface)',
                color: currentStep >= 1 ? 'white' : 'var(--mb-text-muted)',
                border: `2px solid ${currentStep >= 1 ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
              }}
            >
              1
            </div>
            <span
              className="text-sm font-medium"
              style={{ color: currentStep >= 1 ? 'var(--mb-primary)' : 'var(--mb-text-muted)' }}
            >
              Kimlik Doğrulama
            </span>
          </div>

          <div
            className="w-12 h-0.5"
            style={{ backgroundColor: currentStep >= 2 ? 'var(--mb-primary)' : 'var(--mb-border)' }}
          />

          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold"
              style={{
                backgroundColor: currentStep >= 2 ? 'var(--mb-primary)' : 'var(--mb-surface)',
                color: currentStep >= 2 ? 'white' : 'var(--mb-text-muted)',
                border: `2px solid ${currentStep >= 2 ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
              }}
            >
              2
            </div>
            <span
              className="text-sm font-medium"
              style={{ color: currentStep >= 2 ? 'var(--mb-primary)' : 'var(--mb-text-muted)' }}
            >
              Onay
            </span>
          </div>

          <div
            className="w-12 h-0.5"
            style={{ backgroundColor: currentStep >= 3 ? 'var(--mb-primary)' : 'var(--mb-border)' }}
          />

          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold"
              style={{
                backgroundColor: currentStep >= 3 ? 'var(--mb-primary)' : 'var(--mb-surface)',
                color: currentStep >= 3 ? 'white' : 'var(--mb-text-muted)',
                border: `2px solid ${currentStep >= 3 ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
              }}
            >
              3
            </div>
            <span
              className="text-sm font-medium"
              style={{ color: currentStep >= 3 ? 'var(--mb-primary)' : 'var(--mb-text-muted)' }}
            >
              Tamamlandı
            </span>
          </div>
        </div>

        {/* Step 1 - Identity Verification */}
        {currentStep === 1 && (
          <div
            className="w-full max-w-xl p-8 rounded-lg"
            style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
          >
            <h2 className="text-2xl font-semibold mb-6 text-center" style={{ color: 'var(--mb-text)' }}>
              Randevu Barkodunuzu Okutun
            </h2>

            {/* QR Scanner Mockup */}
            <div
              className="relative mb-6 rounded-lg overflow-hidden"
              style={{ width: '480px', height: '320px', backgroundColor: '#374151', margin: '0 auto' }}
            >
              {/* Blue scanning corners */}
              <div className="absolute top-4 left-4 w-12 h-12 border-l-4 border-t-4" style={{ borderColor: '#3B82F6' }} />
              <div className="absolute top-4 right-4 w-12 h-12 border-r-4 border-t-4" style={{ borderColor: '#3B82F6' }} />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-l-4 border-b-4" style={{ borderColor: '#3B82F6' }} />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-r-4 border-b-4" style={{ borderColor: '#3B82F6' }} />

              {/* Center text */}
              <div className="absolute inset-0 flex items-center justify-center text-white text-center px-8">
                <p className="text-lg">Randevu QR kodunuzu kameraya gösterin</p>
              </div>
            </div>

            <p className="text-center text-sm mb-8" style={{ color: 'var(--mb-text-muted)' }}>
              QR kod otomatik olarak okunacaktır
            </p>

            {/* VEYA Divider */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px" style={{ backgroundColor: 'var(--mb-border)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--mb-text-muted)' }}>
                VEYA
              </span>
              <div className="flex-1 h-px" style={{ backgroundColor: 'var(--mb-border)' }} />
            </div>

            {/* Manual Entry */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--mb-text)' }}>
                  Manuel Giriş · QR kodunuz yoksa veya okunmuyorsa
                </label>
                <input
                  type="text"
                  placeholder="Örn: Ahmet Yılmaz · 01/01/1985"
                  value={manualName}
                  onChange={e => setManualName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border outline-none text-lg"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Randevu Referans Numarası: REF-12345"
                  value={manualRef}
                  onChange={e => setManualRef(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border outline-none text-lg"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                />
              </div>
              <button
                onClick={handleManualLookup}
                className="w-full px-6 py-4 rounded-lg font-semibold text-lg"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                🔍 Randevuyu Sorgula
              </button>
            </div>

            {/* Emergency Box */}
            <div
              className="p-4 rounded-lg mb-6"
              style={{ backgroundColor: '#FEE2E2', border: '2px solid #DC2626' }}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 flex-shrink-0" style={{ color: '#DC2626' }} />
                <p className="text-sm font-medium" style={{ color: '#991B1B' }}>
                  Acil durumlar için lütfen doğrudan danışmaya başvurun · Acil servis için 112'yi arayın
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--mb-border)' }}>
              <div className="flex gap-4">
                <button className="p-3 rounded-lg hover:bg-gray-100">
                  <HelpCircle className="w-8 h-8" style={{ color: 'var(--mb-primary)' }} />
                </button>
                <button className="p-3 rounded-lg hover:bg-gray-100">
                  <Accessibility className="w-8 h-8" style={{ color: 'var(--mb-primary)' }} />
                </button>
              </div>
              <p className="text-xs" style={{ color: 'var(--mb-text-muted)' }}>
                Bilgileriniz KVKK kapsamında korunmaktadır · AES-256 şifreli
              </p>
            </div>
          </div>
        )}

        {/* Step 2 - Confirmation */}
        {currentStep === 2 && appointmentData && (
          <div
            className="w-full max-w-xl p-8 rounded-lg"
            style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
          >
            <div className="flex flex-col items-center mb-6">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
                style={{ backgroundColor: '#D1FAE5' }}
              >
                <CheckCircle className="w-12 h-12" style={{ color: '#16A34A' }} />
              </div>
              <h2 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
                Randevunuz Bulundu
              </h2>
            </div>

            <div
              className="p-6 rounded-lg mb-6"
              style={{ backgroundColor: 'var(--mb-surface)', border: '1px solid var(--mb-border)' }}
            >
              <div className="space-y-3 mb-4">
                <div className="flex justify-between">
                  <span className="font-medium" style={{ color: 'var(--mb-text-muted)' }}>
                    Hasta Adı:
                  </span>
                  <span className="font-semibold text-lg" style={{ color: 'var(--mb-text)' }}>
                    {appointmentData.patientName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium" style={{ color: 'var(--mb-text-muted)' }}>
                    Randevu Saati:
                  </span>
                  <span className="font-semibold text-lg" style={{ color: 'var(--mb-text)' }}>
                    {appointmentData.time}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium" style={{ color: 'var(--mb-text-muted)' }}>
                    Doktor:
                  </span>
                  <span className="font-semibold text-lg" style={{ color: 'var(--mb-text)' }}>
                    {appointmentData.doctor}
                  </span>
                </div>
              </div>
              <p className="text-center font-medium" style={{ color: 'var(--mb-text-muted)' }}>
                Doğru mu? Lütfen kontrol edin
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleReject}
                className="flex-1 px-6 py-3 rounded-lg font-semibold border"
                style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
              >
                Bilgi Yanlış
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 px-6 py-3 rounded-lg font-semibold"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                Onaylıyorum
              </button>
            </div>
          </div>
        )}

        {/* Step 3 - Completed */}
        {currentStep === 3 && appointmentData && (
          <div
            className="w-full max-w-xl p-8 rounded-lg"
            style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
          >
            <div className="flex flex-col items-center mb-8">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center mb-4"
                style={{ backgroundColor: '#D1FAE5' }}
              >
                <CheckCircle className="w-16 h-16" style={{ color: '#16A34A' }} />
              </div>
              <h2 className="text-3xl font-bold mb-4" style={{ color: '#16A34A' }}>
                Check-in Tamamlandı
              </h2>
            </div>

            <div className="space-y-4 mb-6 text-center">
              <p className="text-lg" style={{ color: 'var(--mb-text)' }}>
                Lütfen bekleme alanında oturun
              </p>
              <p className="text-xl font-semibold" style={{ color: 'var(--mb-primary)' }}>
                {appointmentData.doctor} sizi {appointmentData.time}'da çağıracak
              </p>
              <div
                className="inline-block px-8 py-4 rounded-lg"
                style={{ backgroundColor: 'var(--mb-accent)' }}
              >
                <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  Sıra Numaranız
                </div>
                <div className="text-4xl font-bold" style={{ color: 'var(--mb-primary)' }}>
                  {appointmentData.queueNumber}
                </div>
              </div>
              <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                Tahmini bekleme süresi: {appointmentData.estimatedWait} dakika
              </p>
            </div>

            <button
              className="w-full px-6 py-4 rounded-lg font-semibold text-lg flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--mb-surface)', border: '1px solid var(--mb-border)', color: 'var(--mb-text)' }}
            >
              <Printer className="w-5 h-5" />
              Yazdır · Bilgi Fişi
            </button>

            <p className="text-center text-xs mt-4" style={{ color: 'var(--mb-text-muted)' }}>
              Bu ekran 5 saniye içinde otomatik olarak kapanacaktır...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
