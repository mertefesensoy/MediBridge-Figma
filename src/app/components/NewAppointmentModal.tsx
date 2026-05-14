import { useState, useMemo } from 'react';
import { X, Search, Plus, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';

interface NewAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledSlot?: { day: number; hour: number; date: string } | null;
}

interface Doctor {
  id: string;
  name: string;
  specialty: string;
}

const DOCTORS: Doctor[] = [
  { id: 'doc-01', name: 'Dr. Canan Erçetin', specialty: 'Kardiyoloji' },
  { id: 'doc-02', name: 'Dr. Ahmet Yılmaz', specialty: 'Dahiliye' },
  { id: 'doc-03', name: 'Dr. Zeynep Kaya', specialty: 'Göz Hastalıkları' },
  { id: 'doc-04', name: 'Dr. Mehmet Demir', specialty: 'Ortopedi' },
  { id: 'doc-05', name: 'Dr. Ayşe Öztürk', specialty: 'Pediatri' },
];

const VISIT_REASONS = ['Kontrol', 'Muayene', 'Test Sonucu', 'Check-up', 'Acil', 'Konsültasyon'];

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00'
];

export function NewAppointmentModal({ isOpen, onClose, prefilledSlot }: NewAppointmentModalProps) {
  const { patients, addPatient, addAppointment, appointments } = useApp();
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [showNewPatientForm, setShowNewPatientForm] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [visitReason, setVisitReason] = useState('');
  const [isWalkIn, setIsWalkIn] = useState(false);
  const [selectedDate, setSelectedDate] = useState(prefilledSlot?.date || '2026-05-12');
  const [selectedTime, setSelectedTime] = useState(prefilledSlot?.hour ? `${prefilledSlot.hour.toString().padStart(2, '0')}:00` : '');
  const [sendSMS, setSendSMS] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);
  const [addToCallList, setAddToCallList] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New patient form fields
  const [newPatientData, setNewPatientData] = useState({
    firstName: '',
    lastName: '',
    birthDate: '',
    tcNo: '',
    phone: '',
    email: '',
    insurance: '',
  });

  const filteredPatients = useMemo(() => {
    if (!searchQuery) return [];
    const query = searchQuery.toLowerCase();
    return patients.filter(
      p =>
        p.name.toLowerCase().includes(query) ||
        p.mrn.toLowerCase().includes(query) ||
        p.phone?.toLowerCase().includes(query)
    );
  }, [searchQuery, patients]);

  const bookedSlots = useMemo(() => {
    if (!selectedDoctor || !selectedDate) return [];
    return appointments
      .filter(apt => apt.doctorId === selectedDoctor.id && apt.date === selectedDate)
      .map(apt => apt.time);
  }, [selectedDoctor, selectedDate, appointments]);

  const handlePatientSelect = (patient: any) => {
    setSelectedPatient(patient);
    setSearchQuery('');
  };

  const validateEmail = (email: string): boolean => {
    if (!email) return true; // Email is optional
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleNewPatientSave = () => {
    if (newPatientData.email && !validateEmail(newPatientData.email)) {
      setEmailError('Geçersiz e-posta formatı');
      return;
    }

    const newPatient = {
      id: `pat-${Date.now()}`,
      mrn: `MR-${Math.floor(10000 + Math.random() * 90000)}`,
      name: `${newPatientData.firstName} ${newPatientData.lastName}`,
      age: 0,
      gender: 'Belirtilmedi',
      insurance: newPatientData.insurance,
      phone: newPatientData.phone,
    };
    addPatient(newPatient);
    setSelectedPatient(newPatient);
    setShowNewPatientForm(false);
    setNewPatientData({
      firstName: '',
      lastName: '',
      birthDate: '',
      tcNo: '',
      phone: '',
      email: '',
      insurance: '',
    });
    setEmailError('');
    toast.success('Yeni hasta kaydedildi');
  };

  const findNextAvailableSlot = () => {
    if (!selectedDoctor) return null;
    for (const slot of TIME_SLOTS) {
      if (!bookedSlots.includes(slot)) {
        return slot;
      }
    }
    return null;
  };

  const handleWalkInToggle = (checked: boolean) => {
    setIsWalkIn(checked);
    if (checked && selectedDoctor) {
      const nextSlot = findNextAvailableSlot();
      if (nextSlot) {
        setSelectedTime(nextSlot);
        toast.success(`En erken müsait slot: ${nextSlot}`);
      }
    }
  };

  const hasDoubleBooking = useMemo(() => {
    if (!selectedDoctor || !selectedDate || !selectedTime) return false;
    return bookedSlots.includes(selectedTime);
  }, [selectedDoctor, selectedDate, selectedTime, bookedSlots]);

  const handleConfirm = async () => {
    if (!selectedPatient || !selectedDoctor || !visitReason || !selectedTime) {
      toast.error('Lütfen tüm alanları doldurun');
      return;
    }

    if (hasDoubleBooking) {
      toast.error('Bu saat zaten dolu');
      return;
    }

    setIsSubmitting(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const newAppointment = {
      id: `app-${Date.now()}`,
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      date: selectedDate,
      time: selectedTime,
      status: 'Dolu' as const,
      type: visitReason,
    };

    addAppointment(newAppointment);
    toast.success('Randevu oluşturuldu · QR gönderildi');
    setIsSubmitting(false);
    handleClose();
  };

  const handleClose = () => {
    setStep(1);
    setSearchQuery('');
    setSelectedPatient(null);
    setShowNewPatientForm(false);
    setSelectedDoctor(null);
    setVisitReason('');
    setIsWalkIn(false);
    setSelectedTime('');
    setSendSMS(true);
    setSendEmail(true);
    setAddToCallList(false);
    onClose();
  };

  const canProceedStep1 = selectedPatient !== null;
  const canProceedStep2 = selectedDoctor !== null && visitReason !== '';
  const canProceedStep3 = selectedTime !== '';

  const refNumber = useMemo(() => `REF-${Math.floor(10000 + Math.random() * 90000)}`, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div
        className="rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--mb-surface-card)', width: '640px' }}
      >
        {/* Header */}
        <div
          className="sticky top-0 px-6 py-4 border-b flex items-center justify-between"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <div>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
              Yeni Randevu Oluştur
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--mb-text-muted)' }}>
              Adım {step} / 4
            </p>
          </div>
          <button onClick={handleClose} className="p-2 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" style={{ color: 'var(--mb-text)' }} />
          </button>
        </div>

        {/* Steps Progress */}
        <div className="px-6 py-3 flex gap-2">
          {[1, 2, 3, 4].map(s => (
            <div
              key={s}
              className="flex-1 h-1.5 rounded-full"
              style={{ backgroundColor: s <= step ? 'var(--mb-primary)' : 'var(--mb-border)' }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* STEP 1: Patient Selection */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Hasta Seçimi
                </label>
                <div className="relative">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: 'var(--mb-text-muted)' }}
                  />
                  <input
                    type="text"
                    placeholder="Hasta ara... (Ad, MRN, telefon)"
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
                {searchQuery && filteredPatients.length > 0 && (
                  <div
                    className="mt-2 rounded-lg border max-h-48 overflow-y-auto"
                    style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                  >
                    {filteredPatients.map(patient => (
                      <button
                        key={patient.id}
                        onClick={() => handlePatientSelect(patient)}
                        className="w-full p-3 text-left hover:bg-gray-50 border-b last:border-b-0"
                        style={{ borderColor: 'var(--mb-border)' }}
                      >
                        <div className="font-medium" style={{ color: 'var(--mb-text)' }}>
                          {patient.name}
                        </div>
                        <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                          {patient.mrn} · {patient.phone}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowNewPatientForm(!showNewPatientForm)}
                className="text-sm hover:underline"
                style={{ color: 'var(--mb-primary)' }}
              >
                + Yeni Hasta (Walk-In) Kaydet
              </button>

              {/* New Patient Form */}
              {showNewPatientForm && (
                <div
                  className="p-4 rounded-lg border space-y-3"
                  style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                >
                  <h3 className="font-medium mb-2" style={{ color: 'var(--mb-text)' }}>
                    Yeni Hasta Kaydı
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Ad"
                      value={newPatientData.firstName}
                      onChange={e => setNewPatientData({ ...newPatientData, firstName: e.target.value })}
                      className="px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                    />
                    <input
                      type="text"
                      placeholder="Soyad"
                      value={newPatientData.lastName}
                      onChange={e => setNewPatientData({ ...newPatientData, lastName: e.target.value })}
                      className="px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                    />
                    <input
                      type="date"
                      placeholder="Doğum Tarihi"
                      value={newPatientData.birthDate}
                      onChange={e => setNewPatientData({ ...newPatientData, birthDate: e.target.value })}
                      className="px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                    />
                    <input
                      type="text"
                      placeholder="TC Kimlik No"
                      value={newPatientData.tcNo}
                      onChange={e => setNewPatientData({ ...newPatientData, tcNo: e.target.value })}
                      className="px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                    />
                    <input
                      type="tel"
                      placeholder="Telefon"
                      value={newPatientData.phone}
                      onChange={e => setNewPatientData({ ...newPatientData, phone: e.target.value })}
                      className="px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                    />
                    <div className="col-span-2">
                      <input
                        type="email"
                        placeholder="E-posta"
                        value={newPatientData.email}
                        onChange={e => {
                          setNewPatientData({ ...newPatientData, email: e.target.value });
                          setEmailError('');
                        }}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: emailError ? 'var(--mb-danger)' : 'var(--mb-border)' }}
                      />
                      {emailError && (
                        <p className="text-xs mt-1" style={{ color: 'var(--mb-danger)' }}>
                          {emailError}
                        </p>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Sigorta"
                      value={newPatientData.insurance}
                      onChange={e => setNewPatientData({ ...newPatientData, insurance: e.target.value })}
                      className="px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                    />
                  </div>
                  <button
                    onClick={handleNewPatientSave}
                    className="w-full py-2 rounded-lg text-sm font-medium"
                    style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                    disabled={!newPatientData.firstName || !newPatientData.lastName}
                  >
                    Kaydet
                  </button>
                </div>
              )}

              {/* Selected Patient Card */}
              {selectedPatient && (
                <div
                  className="p-4 rounded-lg border"
                  style={{ backgroundColor: 'var(--mb-accent)', borderColor: 'var(--mb-primary)' }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Check className="w-4 h-4" style={{ color: 'var(--mb-primary)' }} />
                    <span className="text-sm font-medium" style={{ color: 'var(--mb-primary)' }}>
                      Seçili Hasta
                    </span>
                  </div>
                  <div className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                    {selectedPatient.name}
                  </div>
                  <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    {selectedPatient.mrn} · {selectedPatient.phone}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Doctor and Visit Reason */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Doktor Seçimi
                </label>
                <select
                  value={selectedDoctor?.id || ''}
                  onChange={e => {
                    const doctor = DOCTORS.find(d => d.id === e.target.value);
                    setSelectedDoctor(doctor || null);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                >
                  <option value="">Doktor seçin...</option>
                  {DOCTORS.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} · {doctor.specialty}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--mb-text)' }}>
                  Ziyaret Sebebi
                </label>
                <select
                  value={visitReason}
                  onChange={e => setVisitReason(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                >
                  <option value="">Ziyaret sebebi seçin...</option>
                  {VISIT_REASONS.map(reason => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
                <input
                  type="checkbox"
                  id="walkIn"
                  checked={isWalkIn}
                  onChange={e => handleWalkInToggle(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="walkIn" className="text-sm cursor-pointer" style={{ color: 'var(--mb-text)' }}>
                  Walk-In · En erken müsait slot
                </label>
              </div>
            </div>
          )}

          {/* STEP 3: Date and Time */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                    Tarih Seçimi
                  </label>
                  <div className="flex items-center gap-2">
                    <button className="p-1.5 rounded hover:bg-gray-100">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      className="px-3 py-1 rounded text-sm"
                      style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-primary)' }}
                    >
                      Bugün
                    </button>
                    <button className="p-1.5 rounded hover:bg-gray-100">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border"
                  style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                />
              </div>

              <div>
                <label className="block text-sm mb-2 font-medium" style={{ color: 'var(--mb-text)' }}>
                  Saat Seçimi
                </label>
                <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto p-2 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
                  {TIME_SLOTS.map(slot => {
                    const isBooked = bookedSlots.includes(slot);
                    const isSelected = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        onClick={() => !isBooked && setSelectedTime(slot)}
                        disabled={isBooked}
                        className="px-3 py-2 rounded-lg text-sm font-medium transition-all disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: isSelected
                            ? 'var(--mb-primary)'
                            : isBooked
                            ? '#FEE2E2'
                            : 'var(--mb-surface-card)',
                          color: isSelected ? 'white' : isBooked ? '#DC2626' : 'var(--mb-text)',
                          border: `1px solid ${isSelected ? 'var(--mb-primary)' : 'var(--mb-border)'}`,
                        }}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasDoubleBooking && (
                <div
                  className="p-3 rounded-lg flex items-center gap-2 text-sm"
                  style={{ backgroundColor: '#FEE2E2', color: '#DC2626' }}
                >
                  <X className="w-4 h-4" />
                  Bu saat zaten dolu · Lütfen başka bir saat seçin
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Confirmation */}
          {step === 4 && (
            <div className="space-y-4">
              {/* Summary Card */}
              <div
                className="p-4 rounded-lg border"
                style={{ backgroundColor: 'var(--mb-accent)', borderColor: 'var(--mb-primary)' }}
              >
                <h3 className="font-semibold mb-3" style={{ color: 'var(--mb-text)' }}>
                  Randevu Özeti
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Hasta:</span>
                    <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                      {selectedPatient?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Doktor:</span>
                    <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                      {selectedDoctor?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Ziyaret Sebebi:</span>
                    <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                      {visitReason}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--mb-text-muted)' }}>Tarih & Saat:</span>
                    <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                      {new Date(selectedDate).toLocaleDateString('tr-TR')} · {selectedTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="flex flex-col items-center py-4">
                <div
                  className="w-48 h-48 rounded-lg flex items-center justify-center mb-2"
                  style={{ backgroundColor: 'var(--mb-surface)', border: '2px solid var(--mb-border)' }}
                >
                  <svg width="180" height="180" viewBox="0 0 180 180">
                    <rect width="180" height="180" fill="white" />
                    {/* QR Code pattern placeholder */}
                    <g fill="black">
                      {[...Array(9)].map((_, i) => (
                        <g key={i}>
                          {[...Array(9)].map((_, j) => (
                            <rect
                              key={`${i}-${j}`}
                              x={j * 20}
                              y={i * 20}
                              width="15"
                              height="15"
                              fill={(i + j) % 2 === 0 ? 'black' : 'white'}
                            />
                          ))}
                        </g>
                      ))}
                    </g>
                  </svg>
                </div>
                <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  Randevu QR Kodu · {refNumber}
                </p>
              </div>

              {/* Notification Preferences */}
              <div>
                <label className="block text-sm mb-2 font-medium" style={{ color: 'var(--mb-text)' }}>
                  Bildirim Tercihleri
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer" style={{ backgroundColor: 'var(--mb-surface)' }}>
                    <input type="checkbox" checked={sendSMS} onChange={e => setSendSMS(e.target.checked)} className="w-4 h-4" />
                    <span className="text-sm" style={{ color: 'var(--mb-text)' }}>
                      SMS gönder
                    </span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer" style={{ backgroundColor: 'var(--mb-surface)' }}>
                    <input type="checkbox" checked={sendEmail} onChange={e => setSendEmail(e.target.checked)} className="w-4 h-4" />
                    <span className="text-sm" style={{ color: 'var(--mb-text)' }}>
                      E-posta gönder
                    </span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer" style={{ backgroundColor: 'var(--mb-surface)' }}>
                    <input
                      type="checkbox"
                      checked={addToCallList}
                      onChange={e => setAddToCallList(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm" style={{ color: 'var(--mb-text)' }}>
                      Çağrı listesine ekle
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          className="sticky bottom-0 px-6 py-4 border-t flex items-center justify-between"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : handleClose())}
            className="px-4 py-2 rounded-lg border"
            style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
          >
            {step === 1 ? 'İptal' : 'Geri'}
          </button>
          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={
                (step === 1 && !canProceedStep1) ||
                (step === 2 && !canProceedStep2) ||
                (step === 3 && (!canProceedStep3 || hasDoubleBooking))
              }
              className="px-6 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
            >
              Devam
            </button>
          ) : (
            <button
              onClick={handleConfirm}
              disabled={isSubmitting}
              className="px-6 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
            >
              {isSubmitting ? 'Kaydediliyor...' : 'Randevuyu Onayla'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
