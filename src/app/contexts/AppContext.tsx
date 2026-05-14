import React, { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'doktor' | 'hemsire' | 'resepsiyon' | 'faturalama' | 'yonetici' | 'hasta';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  department: string;
  initials: string;
}

export interface Patient {
  id: string;
  mrn: string;
  name: string;
  age: number;
  gender: string;
  insurance: string;
  allergies?: string;
  phone?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'Dolu' | 'Uygun' | 'Geldi' | 'Acil' | 'Bloke' | 'Kapalı';
  type: string;
}

export interface TimelineEntry {
  id: string;
  patientId: string;
  type: 'lab' | 'note' | 'vital' | 'prescription';
  timestamp: string;
  author: string;
  title: string;
  content: string;
  severity?: 'kritik' | 'normal' | 'info';
}

export interface PrescriptionDrug {
  id: string;
  name: string;
  class: string;
  dose: string;
  frequency: string;
  duration: string;
  customInstructions: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  drugs: PrescriptionDrug[];
  status: 'Gönderildi' | 'Beklemede' | 'Tamamlandı' | 'İptal';
  createdAt: string;
  pharmacyConfirmCode?: string;
  doctorNote?: string;
}

export interface LabResult {
  id: string;
  patientId: string;
  testName: string;
  result: string;
  normalRange: string;
  date: string;
  status: 'pending' | 'completed';
}

export interface Referral {
  id: string;
  patientId: string;
  fromDepartment: string;
  toDepartment: string;
  reason: string;
  date: string;
  status: 'pending' | 'approved' | 'completed';
}

export interface Claim {
  id: string;
  patientId: string;
  claimNumber: string;
  amount: number;
  insuranceProvider: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedDate: string;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  department: string;
  status: 'active' | 'on-leave';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'warning' | 'urgent';
}

interface AppContextType {
  activeUser: User;
  setActiveUser: (user: User) => void;
  roles: User[];
  patients: Patient[];
  appointments: Appointment[];
  timelineEntries: TimelineEntry[];
  prescriptions: Prescription[];
  labResults: LabResult[];
  referrals: Referral[];
  claims: Claim[];
  staff: Staff[];
  notifications: Notification[];
  connectionStatus: 'online' | 'offline';
  setConnectionStatus: (status: 'online' | 'offline') => void;
  pharmacyAPIOffline: boolean;
  setPharmacyAPIOffline: (offline: boolean) => void;
  insuranceAPIOffline: boolean;
  setInsuranceAPIOffline: (offline: boolean) => void;
  addTimelineEntry: (entry: TimelineEntry) => void;
  addPrescription: (prescription: Prescription) => void;
  createReferral: (referral: Referral) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  addPatient: (patient: Patient) => void;
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Seeded data
const DEMO_USERS: User[] = [
  { id: 'doc-01', name: 'Dr. Canan Erçetin', role: 'doktor', department: 'Kardiyoloji', initials: 'CE' },
  { id: 'nur-01', name: 'Hemşire Demir', role: 'hemsire', department: 'Yoğun Bakım', initials: 'HD' },
  { id: 'rec-01', name: 'Selin Kaya', role: 'resepsiyon', department: 'Ön Büro · Hasta Karşılama', initials: 'SK' },
  { id: 'bil-01', name: 'Fatima Nasir', role: 'faturalama', department: 'Mali İşler ve Sigorta', initials: 'FN' },
  { id: 'mgr-01', name: 'Emre Özkan', role: 'yonetici', department: 'Hastane Yönetim Kurulu', initials: 'EÖ' },
  { id: 'pat-01', name: 'Ayşe Yılmaz', role: 'hasta', department: 'Hasta No: MR-04823', initials: 'AY' },
];

const DEMO_PATIENTS: Patient[] = [
  {
    id: 'pat-01',
    mrn: 'MR-04823',
    name: 'Ayşe Yılmaz',
    age: 42,
    gender: 'Kadın',
    insurance: 'BlueCross PPO',
    allergies: 'Penisilin',
    phone: '+90 532 123 4567'
  },
  { id: 'pat-02', mrn: 'MR-04824', name: 'Mehmet Demir', age: 55, gender: 'Erkek', insurance: 'SGK', phone: '+90 532 234 5678' },
  { id: 'pat-03', mrn: 'MR-04825', name: 'Zehra Kaya', age: 38, gender: 'Kadın', insurance: 'Özel Sigorta', phone: '+90 532 345 6789' },
  { id: 'pat-04', mrn: 'MR-04826', name: 'Selin Aksoy', age: 29, gender: 'Kadın', insurance: 'SGK', phone: '+90 532 456 7890' },
  { id: 'pat-05', mrn: 'MR-04827', name: 'Canan Öztürk', age: 47, gender: 'Kadın', insurance: 'Axa Sigorta', phone: '+90 532 567 8901' },
  { id: 'pat-06', mrn: 'MR-04828', name: 'Hasan Demiral', age: 61, gender: 'Erkek', insurance: 'SGK', phone: '+90 532 678 9012' },
  { id: 'pat-07', mrn: 'MR-04829', name: 'Yusuf Han', age: 34, gender: 'Erkek', insurance: 'Allianz', phone: '+90 532 789 0123' },
  { id: 'pat-08', mrn: 'MR-04830', name: 'Fatma Nur', age: 26, gender: 'Kadın', insurance: 'SGK', phone: '+90 532 890 1234' },
];

const DEMO_APPOINTMENTS: Appointment[] = [
  { id: 'app-01', patientId: 'pat-01', patientName: 'Ayşe Yılmaz', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-14', time: '09:00', status: 'Geldi', type: 'Kontrol' },
  { id: 'app-02', patientId: 'pat-02', patientName: 'Mehmet Demir', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-14', time: '10:00', status: 'Dolu', type: 'İlk Muayene' },
  { id: 'app-03', patientId: 'pat-03', patientName: 'Zehra Kaya', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-14', time: '11:00', status: 'Dolu', type: 'Kontrol' },
  { id: 'app-04', patientId: 'pat-04', patientName: 'Selin Aksoy', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-14', time: '14:00', status: 'Acil', type: 'Acil' },
  { id: 'app-05', patientId: 'pat-05', patientName: 'Canan Öztürk', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-15', time: '09:00', status: 'Dolu', type: 'Kontrol' },
  { id: 'app-06', patientId: 'pat-06', patientName: 'Hasan Demiral', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-15', time: '10:00', status: 'Dolu', type: 'İlk Muayene' },
  { id: 'app-07', patientId: 'pat-07', patientName: 'Yusuf Han', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-15', time: '13:00', status: 'Bloke', type: 'Ameliyat Öncesi' },
  { id: 'app-08', patientId: 'pat-08', patientName: 'Fatma Nur', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-15', time: '15:00', status: 'Uygun', type: '' },
  { id: 'app-09', patientId: 'pat-01', patientName: 'Ayşe Yılmaz', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-16', time: '09:00', status: 'Dolu', type: 'Takip' },
  { id: 'app-10', patientId: 'pat-02', patientName: 'Mehmet Demir', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-16', time: '11:00', status: 'Kapalı', type: '' },
  { id: 'app-11', patientId: 'pat-03', patientName: 'Zehra Kaya', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-16', time: '14:00', status: 'Dolu', type: 'Kontrol' },
  { id: 'app-12', patientId: 'pat-04', patientName: 'Selin Aksoy', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-16', time: '15:00', status: 'Uygun', type: '' },
  { id: 'app-13', patientId: 'pat-05', patientName: 'Canan Öztürk', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-16', time: '16:00', status: 'Dolu', type: 'İlaç Reçetesi' },
  { id: 'app-14', patientId: 'pat-06', patientName: 'Hasan Demiral', doctorId: 'doc-01', doctorName: 'Dr. Canan Erçetin', date: '2026-05-10', time: '09:00', status: 'Geldi', type: 'Kontrol' },
];

const DEMO_TIMELINE: TimelineEntry[] = [
  {
    id: 'tl-01',
    patientId: 'pat-01',
    type: 'lab',
    timestamp: '2026-05-14T08:30:00',
    author: 'Lab Teknisyeni',
    title: 'Troponin Testi',
    content: 'Troponin I: 0.45 ng/mL (Normal: <0.04)',
    severity: 'kritik'
  },
  {
    id: 'tl-02',
    patientId: 'pat-01',
    type: 'note',
    timestamp: '2026-05-14T09:15:00',
    author: 'Dr. Canan Erçetin',
    title: 'Kardiyoloji Muayene',
    content: 'Hasta göğüs ağrısı şikayeti ile başvurdu. EKG normal sınırlarda. Troponin yüksekliği nedeniyle izlem önerildi.',
    severity: 'normal'
  },
  {
    id: 'tl-03',
    patientId: 'pat-01',
    type: 'vital',
    timestamp: '2026-05-14T10:00:00',
    author: 'Hemşire Demir',
    title: 'Vital Bulgular',
    content: 'Tansiyon: 140/90 mmHg, Nabız: 88/dk, SpO2: 97%, Ateş: 36.8°C',
    severity: 'info'
  },
  {
    id: 'tl-04',
    patientId: 'pat-01',
    type: 'prescription',
    timestamp: '2026-05-14T11:00:00',
    author: 'Dr. Canan Erçetin',
    title: 'Reçete',
    content: 'Atorvastatin 20mg, Metoprolol 50mg',
    severity: 'info'
  },
];

const DEMO_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'RX-10001',
    patientId: 'pat-01',
    patientName: 'Ayşe Yılmaz',
    doctorId: 'doc-01',
    doctorName: 'Dr. Canan Erçetin',
    drugs: [
      {
        id: 'med-001',
        name: 'Atorvastatin 20mg Tablet',
        class: 'Hipolipidemik',
        dose: '1',
        frequency: '1x1',
        duration: '30gün',
        customInstructions: 'Akşam yemekten sonra'
      },
      {
        id: 'med-005',
        name: 'Metoprolol 50mg Tablet',
        class: 'Beta Bloker',
        dose: '1',
        frequency: '2x1',
        duration: '30gün',
        customInstructions: ''
      }
    ],
    status: 'Gönderildi',
    createdAt: '2026-05-14T11:00:00',
    pharmacyConfirmCode: 'PHARM-A3X9K2'
  },
];

const DEMO_LAB_RESULTS: LabResult[] = [
  {
    id: 'lab-01',
    patientId: 'pat-01',
    testName: 'Troponin I',
    result: '0.45 ng/mL',
    normalRange: '<0.04 ng/mL',
    date: '2026-05-14',
    status: 'completed'
  },
  {
    id: 'lab-02',
    patientId: 'pat-01',
    testName: 'Tam Kan Sayımı',
    result: 'Normal',
    normalRange: 'Normal aralıkta',
    date: '2026-05-14',
    status: 'completed'
  },
];

const DEMO_REFERRALS: Referral[] = [];
const DEMO_CLAIMS: Claim[] = [];
const DEMO_STAFF: Staff[] = [];
const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-01',
    userId: 'doc-01',
    title: 'Yeni Lab Sonucu',
    message: 'Ayşe Yılmaz için troponin sonucu hazır',
    timestamp: '2026-05-14T08:35:00',
    read: false,
    type: 'urgent'
  },
  {
    id: 'notif-02',
    userId: 'nur-01',
    title: 'Acil Randevu',
    message: 'Selin Aksoy acil randevu - 14:00',
    timestamp: '2026-05-14T13:45:00',
    read: false,
    type: 'urgent'
  },
];

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [activeUser, setActiveUser] = useState<User>(DEMO_USERS[0]);
  const [patients, setPatients] = useState<Patient[]>(DEMO_PATIENTS);
  const [appointments, setAppointments] = useState<Appointment[]>(DEMO_APPOINTMENTS);
  const [timelineEntries, setTimelineEntries] = useState<TimelineEntry[]>(DEMO_TIMELINE);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(DEMO_PRESCRIPTIONS);
  const [labResults] = useState<LabResult[]>(DEMO_LAB_RESULTS);
  const [referrals, setReferrals] = useState<Referral[]>(DEMO_REFERRALS);
  const [claims] = useState<Claim[]>(DEMO_CLAIMS);
  const [staff] = useState<Staff[]>(DEMO_STAFF);
  const [notifications] = useState<Notification[]>(DEMO_NOTIFICATIONS);
  const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline'>('online');
  const [pharmacyAPIOffline, setPharmacyAPIOffline] = useState(false);
  const [insuranceAPIOffline, setInsuranceAPIOffline] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const addTimelineEntry = (entry: TimelineEntry) => {
    setTimelineEntries(prev => [...prev, entry]);
  };

  const addPrescription = (prescription: Prescription) => {
    setPrescriptions(prev => [...prev, prescription]);
  };

  const createReferral = (referral: Referral) => {
    setReferrals(prev => [...prev, referral]);
  };

  const addPatient = (patient: Patient) => {
    setPatients(prev => [...prev, patient]);
  };

  const addAppointment = (appointment: Appointment) => {
    setAppointments(prev => [...prev, appointment]);
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>) => {
    setAppointments(prev =>
      prev.map(apt => (apt.id === id ? { ...apt, ...updates } : apt))
    );
  };

  return (
    <AppContext.Provider
      value={{
        activeUser,
        setActiveUser,
        roles: DEMO_USERS,
        patients,
        appointments,
        timelineEntries,
        prescriptions,
        labResults,
        referrals,
        claims,
        staff,
        notifications,
        connectionStatus,
        setConnectionStatus,
        pharmacyAPIOffline,
        setPharmacyAPIOffline,
        insuranceAPIOffline,
        setInsuranceAPIOffline,
        addTimelineEntry,
        addPrescription,
        createReferral,
        isAuthenticated,
        setIsAuthenticated,
        addPatient,
        addAppointment,
        updateAppointment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
