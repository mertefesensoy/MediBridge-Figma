import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Copy, Plus, ChevronLeft, ChevronRight, Search, Calendar as CalendarIcon, PlayCircle } from 'lucide-react';
import { toast } from 'sonner';
import { NewAppointmentModal } from '../components/NewAppointmentModal';
import { useApp } from '../contexts/AppContext';

interface CallListPatient {
  name: string;
  phone: string;
  status: 'KONTROL' | 'TEST SONUCU' | 'HATIRLATMA';
  initials: string;
}

interface AppointmentTile {
  day: number; // 0-6 for Mon-Sun
  startHour: number;
  duration: number; // in hours
  patientName: string;
  type: string;
  status: 'Dolu' | 'Acil' | 'Geldi' | 'Kapalı';
}

const CALL_LIST: CallListPatient[] = [
  { name: 'Canan Öztürk', phone: '0532 456 78 90', status: 'KONTROL', initials: 'CÖ' },
  { name: 'Hasan Demiral', phone: '0505 123 45 67', status: 'TEST SONUCU', initials: 'HD' },
  { name: 'Selin Aksoy', phone: '0544 987 65 43', status: 'HATIRLATMA', initials: 'SA' },
  { name: 'Mehmet Yıldız', phone: '0533 222 11 00', status: 'KONTROL', initials: 'MY' },
  { name: 'Ayşe Demir', phone: '0542 111 22 33', status: 'TEST SONUCU', initials: 'AD' },
  { name: 'Fatma Kaya', phone: '0535 888 77 66', status: 'KONTROL', initials: 'FK' },
  { name: 'Burak Arslan', phone: '0543 555 44 33', status: 'HATIRLATMA', initials: 'BA' },
  { name: 'Elif Çelik', phone: '0536 999 88 77', status: 'KONTROL', initials: 'EÇ' },
];

const STATIC_APPOINTMENTS: AppointmentTile[] = [
  { day: 0, startHour: 9, duration: 1, patientName: 'Ali Koç', type: 'Kontrol · 09:30-10:00', status: 'Dolu' },
  { day: 0, startHour: 11, duration: 1, patientName: 'Fatma Nur', type: 'Muayene', status: 'Dolu' },
  { day: 0, startHour: 14, duration: 1, patientName: 'Hasan D.', type: 'Test Sonucu', status: 'Dolu' },
  { day: 1, startHour: 10, duration: 1, patientName: 'Yusuf Han', type: 'Check-up', status: 'Dolu' },
  { day: 1, startHour: 13, duration: 1, patientName: 'Selin A.', type: 'Acil Ekleme', status: 'Acil' },
  { day: 2, startHour: 9, duration: 1, patientName: 'Ayşe Yılmaz', type: 'GELDİ', status: 'Geldi' },
  { day: 2, startHour: 10, duration: 2, patientName: 'Mehmet Demir', type: 'Kardiyoloji', status: 'Dolu' },
  { day: 2, startHour: 11, duration: 1, patientName: 'Zehra K.', type: 'Kontrol', status: 'Dolu' },
  { day: 2, startHour: 14, duration: 1, patientName: 'Canan Ö.', type: 'Kontrol', status: 'Dolu' },
  { day: 3, startHour: 9, duration: 1, patientName: 'Burak T.', type: 'Kontrol', status: 'Dolu' },
  { day: 3, startHour: 11, duration: 1, patientName: 'Elif S.', type: 'Test', status: 'Dolu' },
  { day: 4, startHour: 10, duration: 1, patientName: 'Bengisu A.', type: 'Check-up', status: 'Dolu' },
  { day: 4, startHour: 13, duration: 1, patientName: 'Yiğit B.', type: 'Kontrol', status: 'Dolu' },
  { day: 6, startHour: 12, duration: 1, patientName: 'KAPALI', type: '', status: 'Kapalı' },
];

const HOURS = [9, 10, 11, 12, 13, 14, 15];
const DAYS = [
  { label: 'Pzt 10', date: 10, isToday: false },
  { label: 'Sal 11', date: 11, isToday: false },
  { label: 'Çar 12', date: 12, isToday: true },
  { label: 'Per 13', date: 13, isToday: false },
  { label: 'Cum 14', date: 14, isToday: false },
  { label: 'Cmt 15', date: 15, isToday: false },
  { label: 'Paz 16', date: 16, isToday: false },
];

interface DoctorPatient {
  id: string;
  name: string;
  time: string;
  reason: string;
  status: 'GELDİ' | 'BEKLİYOR' | 'MUAYENE DEVAM EDİYOR';
  initials: string;
}

const DOCTOR_QUEUE: DoctorPatient[] = [
  { id: 'pat-01', name: 'Ayşe Yılmaz', time: '09:00', reason: 'Kardiyoloji Kontrol', status: 'GELDİ', initials: 'AY' },
  { id: 'pat-02', name: 'Mehmet Demir', time: '10:00', reason: 'Kardiyoloji konsültasyon', status: 'BEKLİYOR', initials: 'MD' },
  { id: 'pat-03', name: 'Zehra K.', time: '11:00', reason: 'Kontrol', status: 'BEKLİYOR', initials: 'ZK' },
  { id: 'pat-05', name: 'Canan Ö.', time: '14:00', reason: 'Kontrol', status: 'BEKLİYOR', initials: 'CÖ' },
];

export function RandevularResepsiyon() {
  const { appointments: contextAppointments, activeUser } = useApp();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'week' | 'day' | 'month'>('week');
  const [showAllCallList, setShowAllCallList] = useState(false);
  const [showNewAppointmentModal, setShowNewAppointmentModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ day: number; hour: number; date: string } | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentTile | null>(null);

  const isDoctor = activeUser.role === 'doktor';

  // Convert context appointments to calendar tiles
  const dynamicAppointments: AppointmentTile[] = contextAppointments
    .filter(apt => {
      const aptDate = new Date(apt.date);
      const weekStart = new Date('2026-05-10');
      const weekEnd = new Date('2026-05-16');
      const isInWeek = aptDate >= weekStart && aptDate <= weekEnd;

      // For doctors, filter to only show their appointments
      if (isDoctor) {
        return isInWeek && apt.doctorId === activeUser.id;
      }

      return isInWeek;
    })
    .map(apt => {
      const aptDate = new Date(apt.date);
      const weekStart = new Date('2026-05-10');
      const dayDiff = Math.floor((aptDate.getTime() - weekStart.getTime()) / (1000 * 60 * 60 * 24));
      const [hours] = apt.time.split(':');

      return {
        day: dayDiff,
        startHour: parseInt(hours),
        duration: 1,
        patientName: apt.patientName,
        type: apt.type,
        status: apt.status as 'Dolu' | 'Acil' | 'Geldi' | 'Kapalı',
      };
    });

  // For doctors, filter static appointments too
  const filteredStaticAppointments = isDoctor
    ? STATIC_APPOINTMENTS.filter(apt => {
        // Doctor-specific appointments (days 2, 3, 4 have Dr. Canan Erçetin's patients)
        return apt.day === 2 || apt.day === 3 || apt.day === 4 || apt.day === 0;
      })
    : STATIC_APPOINTMENTS;

  const allAppointments = [...filteredStaticAppointments, ...dynamicAppointments];
  const visibleCallList = showAllCallList ? CALL_LIST : CALL_LIST.slice(0, 4);

  const handleCall = (phone: string) => {
    toast.success(`Aranıyor: ${phone}`);
  };

  const handleCopy = (phone: string) => {
    navigator.clipboard.writeText(phone);
    toast.success('Telefon numarası kopyalandı');
  };

  const handleCellClick = (day: number, hour: number) => {
    // Check if there's already an appointment
    const existing = allAppointments.find(
      apt => apt.day === day && hour >= apt.startHour && hour < apt.startHour + apt.duration
    );
    if (existing) {
      if (isDoctor) {
        // For doctors, route to patient detail
        navigate('/hastalar/pat-01'); // TODO: Map to actual patient ID
      } else {
        setSelectedAppointment(existing);
      }
    } else if (!isDoctor) {
      // Only allow reception to create new appointments
      const baseDate = new Date('2026-05-10');
      const targetDate = new Date(baseDate);
      targetDate.setDate(baseDate.getDate() + day);
      const dateString = targetDate.toISOString().split('T')[0];

      setSelectedSlot({ day, hour, date: dateString });
      setShowNewAppointmentModal(true);
    }
  };

  const handleStartExamination = (patientId: string) => {
    toast.success('Muayene başlatıldı');
    navigate(`/hastalar/${patientId}`);
  };

  const getAppointmentAtSlot = (day: number, hour: number) => {
    return allAppointments.find(
      apt => apt.day === day && apt.startHour === hour
    );
  };

  const isSlotOccupied = (day: number, hour: number) => {
    return allAppointments.some(
      apt => apt.day === day && hour >= apt.startHour && hour < apt.startHour + apt.duration
    );
  };

  const statusColors: Record<string, { bg: string; text: string; border?: string }> = {
    KONTROL: { bg: 'var(--mb-primary)', text: 'white' },
    'TEST SONUCU': { bg: '#F97316', text: 'white' },
    HATIRLATMA: { bg: '#F59E0B', text: 'white' },
    Dolu: { bg: 'var(--mb-primary)', text: 'white' },
    Acil: { bg: '#F97316', text: 'white' },
    Geldi: { bg: '#10B981', text: 'white' },
    Kapalı: { bg: '#6B7280', text: 'white' },
  };

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="flex gap-6 h-full">
        {/* Left Panel - Doctor Queue OR Reception Call List */}
        <div className="flex-shrink-0" style={{ width: '340px' }}>
          <div
            className="rounded-lg p-4 h-fit"
            style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
          >
            {isDoctor ? (
              /* Doctor's Patient Queue */
              <>
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                    Bugünkü Hastalarım
                  </h2>
                  <span
                    className="px-2 py-0.5 rounded-full text-xs"
                    style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                  >
                    {DOCTOR_QUEUE.length} hasta
                  </span>
                </div>
                <p className="text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
                  Bugün · 14 Mayıs 2026
                </p>

                {/* Patient Queue Cards */}
                <div className="space-y-3">
                  {DOCTOR_QUEUE.map(patient => (
                    <div
                      key={patient.id}
                      className="p-3 rounded-lg border"
                      style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm"
                          style={{ backgroundColor: '#E5E7EB', color: 'var(--mb-text)' }}
                        >
                          {patient.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium mb-0.5" style={{ color: 'var(--mb-text)' }}>
                            {patient.name}
                          </div>
                          <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                            {patient.time} · {patient.reason}
                          </div>
                          <span
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs"
                            style={{
                              backgroundColor: patient.status === 'GELDİ' ? '#10B981' : patient.status === 'MUAYENE DEVAM EDİYOR' ? '#F59E0B' : 'var(--mb-primary)',
                              color: 'white',
                            }}
                          >
                            {patient.status === 'GELDİ' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            {patient.status}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleStartExamination(patient.id)}
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg transition-all hover:opacity-90"
                        style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                      >
                        <PlayCircle className="w-4 h-4" />
                        Muayeneyi Başlat
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              /* Reception's Call List */
              <>
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                    Günlük Arama Listesi
                  </h2>
                  <span
                    className="px-2 py-0.5 rounded-full text-xs"
                    style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                  >
                    {CALL_LIST.length} hasta
                  </span>
                </div>
                <p className="text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
                  Bugün aranacak hastalar · 10 Mayıs 2026
                </p>

            {/* Patient Cards */}
            <div className="space-y-3 mb-4">
              {visibleCallList.map((patient, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border"
                  style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm"
                      style={{ backgroundColor: '#E5E7EB', color: 'var(--mb-text)' }}
                    >
                      {patient.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium mb-0.5" style={{ color: 'var(--mb-text)' }}>
                        {patient.name}
                      </div>
                      <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                        {patient.phone}
                      </div>
                      <span
                        className="inline-block px-2 py-0.5 rounded-full text-xs mt-1"
                        style={{
                          backgroundColor: statusColors[patient.status]?.bg,
                          color: statusColors[patient.status]?.text,
                        }}
                      >
                        {patient.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCall(patient.phone)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all"
                      style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleCopy(patient.phone)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all hover:bg-gray-50"
                      style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

                {/* Show More */}
                {!showAllCallList && CALL_LIST.length > 4 && (
                  <button
                    onClick={() => setShowAllCallList(true)}
                    className="w-full text-sm text-center py-2 hover:underline"
                    style={{ color: 'var(--mb-primary)' }}
                  >
                    Daha fazla göster ({CALL_LIST.length - 4}) ▼
                  </button>
                )}

                {/* New Appointment Button */}
                <button
                  onClick={() => {
                    setSelectedSlot(null);
                    setShowNewAppointmentModal(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium mt-4 transition-all hover:opacity-90"
                  style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                >
                  <Plus className="w-5 h-5" />
                  Yeni Randevu Oluştur
                </button>
              </>
            )}

            {/* Doctor: Disabled New Appointment Hint */}
            {isDoctor && (
              <div
                className="mt-4 p-3 rounded-lg text-sm text-center"
                style={{ backgroundColor: 'var(--mb-surface)', color: 'var(--mb-text-muted)' }}
              >
                Yeni randevu oluşturmak için resepsiyonu kullanın
              </div>
            )}
          </div>
        </div>

        {/* Weekly Calendar */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Calendar Header */}
          <div className="mb-4">
            <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--mb-text)' }}>
              {isDoctor ? 'Randevularım' : 'Haftalık Randevu Takvimi'}
            </h1>
            <p className="text-sm mb-4" style={{ color: 'var(--mb-text-muted)' }}>
              {isDoctor ? 'Bu hafta · 10 - 16 Mayıs 2026' : '10 - 16 Mayıs 2026 Haftası'}
            </p>

            {/* Controls */}
            <div className="flex items-center gap-3">
              {/* Search & Date Inputs */}
              <div className="relative flex-shrink-0" style={{ width: '200px' }}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
                <input
                  type="text"
                  placeholder="Hasta ara..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm outline-none"
                  style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                />
              </div>
              <div className="relative flex-shrink-0" style={{ width: '150px' }}>
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
                <input
                  type="text"
                  placeholder="Tarih seç"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm outline-none"
                  style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                />
              </div>

              <div className="flex-1" />

              {/* View Mode Tabs */}
              <div className="flex gap-1 p-1 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
                {(['week', 'day', 'month'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className="px-4 py-1.5 rounded text-sm font-medium transition-all"
                    style={{
                      backgroundColor: viewMode === mode ? 'var(--mb-surface-card)' : 'transparent',
                      color: viewMode === mode ? 'var(--mb-primary)' : 'var(--mb-text-muted)',
                      boxShadow: viewMode === mode ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                    }}
                  >
                    {mode === 'week' ? 'Hafta' : mode === 'day' ? 'Gün' : 'Ay'}
                  </button>
                ))}
              </div>

              {/* Navigation */}
              <div className="flex items-center gap-1">
                <button className="p-2 rounded hover:bg-gray-100">
                  <ChevronLeft className="w-4 h-4" style={{ color: 'var(--mb-text)' }} />
                </button>
                <button
                  className="px-3 py-1.5 rounded text-sm font-medium"
                  style={{ backgroundColor: 'var(--mb-accent)', color: 'var(--mb-primary)' }}
                >
                  Bugün
                </button>
                <button className="p-2 rounded hover:bg-gray-100">
                  <ChevronRight className="w-4 h-4" style={{ color: 'var(--mb-text)' }} />
                </button>
              </div>
            </div>
          </div>

          {/* Calendar Grid */}
          {viewMode === 'week' && (
            <div
              className="flex-1 rounded-lg overflow-hidden border"
              style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
            >
              <div className="grid grid-cols-8 border-b" style={{ borderColor: 'var(--mb-border)' }}>
                <div className="p-2 border-r" style={{ borderColor: 'var(--mb-border)' }} />
                {DAYS.map((day, idx) => (
                  <div
                    key={idx}
                    className="p-2 text-center text-sm font-medium border-r"
                    style={{
                      backgroundColor: day.isToday ? 'var(--mb-accent)' : 'transparent',
                      color: day.isToday ? 'var(--mb-primary)' : 'var(--mb-text)',
                      borderColor: 'var(--mb-border)',
                    }}
                  >
                    {day.label}
                    {day.isToday && <span className="ml-1">· BUGÜN</span>}
                  </div>
                ))}
              </div>

              {/* Time Rows */}
              <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 400px)' }}>
                {HOURS.map(hour => (
                  <div key={hour} className="grid grid-cols-8" style={{ height: '80px' }}>
                    {/* Time Label */}
                    <div
                      className="p-2 text-sm border-r border-b flex items-start"
                      style={{ color: 'var(--mb-text-muted)', borderColor: 'var(--mb-border)' }}
                    >
                      {hour.toString().padStart(2, '0')}:00
                    </div>

                    {/* Day Cells */}
                    {DAYS.map((day, dayIdx) => {
                      const appointment = getAppointmentAtSlot(dayIdx, hour);
                      const isOccupied = isSlotOccupied(dayIdx, hour);
                      const isOccupiedByPrevious = !appointment && isOccupied;

                      return (
                        <div
                          key={dayIdx}
                          className={`border-r border-b relative ${!isOccupiedByPrevious ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                          style={{ borderColor: 'var(--mb-border)' }}
                          onClick={() => !isOccupiedByPrevious && handleCellClick(dayIdx, hour)}
                        >
                          {appointment && (
                            <div
                              className="absolute inset-1 rounded p-2 text-xs overflow-hidden"
                              style={{
                                backgroundColor: statusColors[appointment.status]?.bg,
                                color: statusColors[appointment.status]?.text,
                                height: appointment.duration === 2 ? '158px' : 'calc(100% - 8px)',
                                zIndex: 10,
                              }}
                            >
                              {appointment.status === 'Geldi' && (
                                <div className="w-2 h-2 rounded-full bg-white mb-1" />
                              )}
                              <div className="font-medium">{appointment.patientName}</div>
                              <div className="text-xs opacity-90 mt-0.5">{appointment.type}</div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {viewMode === 'day' && (
            <div
              className="flex-1 flex items-center justify-center rounded-lg border"
              style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
            >
              <div className="text-center p-8">
                <h3 className="font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
                  Günlük Görünüm
                </h3>
                <p style={{ color: 'var(--mb-text-muted)' }}>
                  Tek gün detaylı görünümü burada gösterilecek
                </p>
              </div>
            </div>
          )}

          {viewMode === 'month' && (
            <div
              className="flex-1 flex items-center justify-center rounded-lg border"
              style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
            >
              <div className="text-center p-8">
                <h3 className="font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
                  Aylık Görünüm
                </h3>
                <p style={{ color: 'var(--mb-text-muted)' }}>
                  Ay genelinde özet görünüm burada gösterilecek
                </p>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#E5E7EB' }} />
              <span style={{ color: 'var(--mb-text-muted)' }}>Uygun</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: 'var(--mb-primary)' }} />
              <span style={{ color: 'var(--mb-text-muted)' }}>Dolu</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: '#F97316' }} />
              <span style={{ color: 'var(--mb-text-muted)' }}>Acil/Walk-in</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: '#6B7280' }} />
              <span style={{ color: 'var(--mb-text-muted)' }}>Bloke/Kapalı</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#10B981' }} />
              <span style={{ color: 'var(--mb-text-muted)' }}>Geldi</span>
            </div>
          </div>
        </div>
      </div>

      {/* New Appointment Modal - Reception Only */}
      {!isDoctor && (
        <NewAppointmentModal
          isOpen={showNewAppointmentModal}
          onClose={() => {
            setShowNewAppointmentModal(false);
            setSelectedSlot(null);
          }}
          prefilledSlot={selectedSlot}
        />
      )}

      {/* Patient Detail Modal - Reception Only */}
      {!isDoctor && selectedAppointment && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedAppointment(null)}
        >
          <div
            className="rounded-lg p-6 max-w-md w-full mx-4"
            style={{ backgroundColor: 'var(--mb-surface-card)' }}
            onClick={e => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--mb-text)' }}>
              Randevu Detayı
            </h2>
            <div className="space-y-3">
              <div>
                <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  Hasta
                </div>
                <div className="font-medium" style={{ color: 'var(--mb-text)' }}>
                  {selectedAppointment.patientName}
                </div>
              </div>
              <div>
                <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  Tür
                </div>
                <div style={{ color: 'var(--mb-text)' }}>
                  {selectedAppointment.type}
                </div>
              </div>
              <div>
                <div className="text-sm mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                  Durum
                </div>
                <span
                  className="inline-block px-3 py-1 rounded-full text-sm"
                  style={{
                    backgroundColor: statusColors[selectedAppointment.status]?.bg,
                    color: statusColors[selectedAppointment.status]?.text,
                  }}
                >
                  {selectedAppointment.status}
                </span>
              </div>
              <button
                onClick={() => setSelectedAppointment(null)}
                className="w-full py-2 rounded-lg mt-4"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
