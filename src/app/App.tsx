import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppProvider, useApp } from './contexts/AppContext';
import { InternalLayout } from './components/InternalLayout';
import { ExternalLayout } from './components/ExternalLayout';
import { PlaceholderPage } from './components/PlaceholderPage';
import { Hastalar } from './pages/Hastalar';
import { Randevular } from './pages/Randevular';
import { RandevularResepsiyon } from './pages/RandevularResepsiyon';
import { KomutaMerkezi } from './pages/KomutaMerkezi';
import { Login } from './pages/Login';
import { PatientDetail } from './pages/PatientDetail';
import { Receteler } from './pages/Receteler';
import { Laboratuvar } from './pages/Laboratuvar';
import { Mesajlar } from './pages/Mesajlar';
import { Hastalarim } from './pages/Hastalarim';
import { HastalarimDetail } from './pages/HastalarimDetail';
import { VitalTakip } from './pages/VitalTakip';
import { LabSonuclari } from './pages/LabSonuclari';
import { CheckIn } from './pages/CheckIn';
import { Faturalama } from './pages/Faturalama';
import { Talepler } from './pages/Talepler';
import { YonetimPaneli } from './pages/YonetimPaneli';
import { Personel } from './pages/Personel';
import { Ayarlar } from './pages/Ayarlar';

function AppRoutes() {
  const { activeUser, isAuthenticated } = useApp();
  const isExternal = activeUser.role === 'hasta';

  // Login route
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/check-in" element={<CheckIn />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (isExternal) {
    return (
      <Routes>
        <Route path="/check-in" element={<CheckIn />} />
        <Route path="/randevu-al" element={
          <ExternalLayout>
            <PlaceholderPage title="Randevu Al" />
          </ExternalLayout>
        } />
        <Route path="/randevularim" element={
          <ExternalLayout>
            <PlaceholderPage title="Randevularım" />
          </ExternalLayout>
        } />
        <Route path="/sonuclarim" element={
          <ExternalLayout>
            <PlaceholderPage title="Sonuçlarım" />
          </ExternalLayout>
        } />
        <Route path="/profil" element={
          <ExternalLayout>
            <PlaceholderPage title="Profil" />
          </ExternalLayout>
        } />
        <Route path="*" element={<Navigate to="/check-in" replace />} />
      </Routes>
    );
  }

  return (
    <InternalLayout>
      <Routes>
        {/* Doktor */}
        <Route path="/hastalar" element={<Hastalar />} />
        <Route path="/hastalar/:patientId" element={<PatientDetail />} />
        <Route
          path="/randevular"
          element={
            activeUser.role === 'resepsiyon' || activeUser.role === 'doktor' ? (
              <RandevularResepsiyon />
            ) : (
              <Randevular />
            )
          }
        />
        <Route path="/receteler" element={<Receteler />} />
        <Route path="/laboratuvar" element={<Laboratuvar />} />

        {/* Hemşire */}
        <Route path="/komuta-merkezi" element={<KomutaMerkezi />} />
        <Route path="/hastalarim" element={<Hastalarim />} />
        <Route path="/hastalarim/:patientId" element={<HastalarimDetail />} />
        <Route path="/vital-takip" element={<VitalTakip />} />
        <Route path="/lab-sonuclari" element={<LabSonuclari />} />

        {/* Resepsiyon */}
        <Route path="/check-in" element={<CheckIn />} />

        {/* Faturalama */}
        <Route path="/faturalama" element={<Faturalama />} />
        <Route path="/talepler" element={<Talepler />} />
        <Route path="/sigorta" element={<PlaceholderPage title="Sigorta" />} />
        <Route path="/raporlar" element={<PlaceholderPage title="Raporlar" />} />
        <Route path="/odemeler" element={<PlaceholderPage title="Ödemeler" />} />

        {/* Yönetici */}
        <Route path="/yonetim-paneli" element={<YonetimPaneli />} />
        <Route path="/personel-yonetimi" element={<Personel />} />
        <Route path="/finansal-raporlar" element={<PlaceholderPage title="Finansal Raporlar" />} />
        <Route path="/sigorta-talepleri" element={<PlaceholderPage title="Sigorta Talepleri" />} />
        <Route path="/sistem-loglari" element={<PlaceholderPage title="Sistem Logları" />} />

        {/* Common */}
        <Route path="/mesajlar" element={<Mesajlar />} />
        <Route path="/ayarlar" element={<Ayarlar />} />

        {/* Redirect to role default */}
        <Route
          path="*"
          element={
            <Navigate
              to={
                activeUser.role === 'doktor'
                  ? '/hastalar'
                  : activeUser.role === 'hemsire'
                  ? '/komuta-merkezi'
                  : activeUser.role === 'resepsiyon'
                  ? '/randevular'
                  : activeUser.role === 'faturalama'
                  ? '/faturalama'
                  : activeUser.role === 'yonetici'
                  ? '/yonetim-paneli'
                  : '/hastalar'
              }
              replace
            />
          }
        />
      </Routes>
    </InternalLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" />
      </BrowserRouter>
    </AppProvider>
  );
}