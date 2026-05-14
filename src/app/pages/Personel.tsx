import { useState } from 'react';
import { Plus, Search, Edit, Ban, X, Shield } from 'lucide-react';
import { toast } from 'sonner';

type UserRole = 'doktor' | 'hemsire' | 'resepsiyon' | 'faturalama' | 'yonetici' | 'eczaci' | 'lab';
type StaffStatus = 'Aktif' | 'İzinli' | 'Pasif';

interface StaffMember {
  id: string;
  name: string;
  role: UserRole;
  department: string;
  lastLogin: string;
  status: StaffStatus;
}

interface RolePermissions {
  [key: string]: string[];
}

const ROLE_PERMISSIONS: RolePermissions = {
  doktor: [
    'Hasta kayıtlarını görüntüleme (tam)',
    'Klinik notlar okuma/yazma',
    'Reçete yazma',
    'Lab testi sipariş etme',
    'Randevu görüntüleme',
    'Güvenli sevk oluşturma',
  ],
  hemsire: [
    'Hasta kayıtlarını görüntüleme (sınırlı)',
    'Vital bulgu girişi',
    'Lab sonuçlarını onaylama',
    'Klinik notlar okuma (yazma yok)',
    'İlaç dağıtım kaydı',
    'Acil durum müdahale',
  ],
  resepsiyon: [
    'Hasta kaydı oluşturma',
    'Randevu yönetimi (tam)',
    'Check-in işlemleri',
    'Demografik bilgi güncelleme',
    'Klinik bilgiler (erişim yok)',
    'Bekleme listesi yönetimi',
  ],
  faturalama: [
    'Fatura oluşturma',
    'Sigorta talebi gönderme',
    'Ödeme işlemleri',
    'Mali raporlar',
    'Klinik notlar (ERİŞİM YOK - RBAC)',
    'Demografik bilgiler (sadece okuma)',
  ],
  yonetici: [
    'Tüm sistem erişimi',
    'Personel yönetimi',
    'Rol atama/değiştirme',
    'Sistem ayarları',
    'Audit log görüntüleme',
    'Raporlama ve analitik (tam)',
  ],
  eczaci: [
    'Reçete görüntüleme',
    'İlaç dağıtım onayı',
    'Stok yönetimi',
    'İlaç etkileşim kontrolü',
    'Klinik notlar (okuma sınırlı)',
  ],
  lab: [
    'Lab testi sonuç girişi',
    'Kritik değer bildirimi',
    'Örnek takibi',
    'Kalite kontrol',
    'Klinik notlar (erişim yok)',
  ],
};

const MOCK_STAFF: StaffMember[] = [
  { id: 'staff-001', name: 'Dr. Canan Erçetin', role: 'doktor', department: 'Kardiyoloji', lastLogin: '2026-05-14T14:30:00', status: 'Aktif' },
  { id: 'staff-002', name: 'Dr. Ahmet Yılmaz', role: 'doktor', department: 'Ortopedi', lastLogin: '2026-05-14T13:15:00', status: 'Aktif' },
  { id: 'staff-003', name: 'Dr. Zeynep Kaya', role: 'doktor', department: 'Pediatri', lastLogin: '2026-05-14T12:00:00', status: 'Aktif' },
  { id: 'staff-004', name: 'Hemşire Demir', role: 'hemsire', department: 'Yoğun Bakım', lastLogin: '2026-05-14T14:45:00', status: 'Aktif' },
  { id: 'staff-005', name: 'Hemşire Ayşe Şahin', role: 'hemsire', department: 'Acil Servis', lastLogin: '2026-05-14T14:20:00', status: 'Aktif' },
  { id: 'staff-006', name: 'Hemşire Mehmet Aksoy', role: 'hemsire', department: 'Cerrahi', lastLogin: '2026-05-14T11:30:00', status: 'Aktif' },
  { id: 'staff-007', name: 'Selin Kaya', role: 'resepsiyon', department: 'Ön Büro', lastLogin: '2026-05-14T14:50:00', status: 'Aktif' },
  { id: 'staff-008', name: 'Elif Yıldız', role: 'resepsiyon', department: 'Randevu Merkezi', lastLogin: '2026-05-14T13:45:00', status: 'Aktif' },
  { id: 'staff-009', name: 'Fatima Nasir', role: 'faturalama', department: 'Mali İşler', lastLogin: '2026-05-14T14:10:00', status: 'Aktif' },
  { id: 'staff-010', name: 'Burak Öztürk', role: 'faturalama', department: 'Sigorta Talepleri', lastLogin: '2026-05-14T12:30:00', status: 'Aktif' },
  { id: 'staff-011', name: 'Emre Özkan', role: 'yonetici', department: 'Yönetim Kurulu', lastLogin: '2026-05-14T14:52:00', status: 'Aktif' },
  { id: 'staff-012', name: 'Murat Arslan', role: 'eczaci', department: 'Eczane', lastLogin: '2026-05-14T13:00:00', status: 'Aktif' },
  { id: 'staff-013', name: 'Can Demiral', role: 'lab', department: 'Laboratuvar', lastLogin: '2026-05-14T14:25:00', status: 'Aktif' },
  { id: 'staff-014', name: 'Deniz Arslan', role: 'lab', department: 'Mikrobiyoloji', lastLogin: '2026-05-13T16:30:00', status: 'İzinli' },
  { id: 'staff-015', name: 'Hasan Yılmaz', role: 'resepsiyon', department: 'Check-in Kiosk', lastLogin: '2026-05-10T09:00:00', status: 'Pasif' },
];

export function Personel() {
  const [staff, setStaff] = useState(MOCK_STAFF);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [editedRole, setEditedRole] = useState<UserRole>('doktor');
  const [editedDepartment, setEditedDepartment] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStaff = staff.filter(member => {
    const matchesRole = roleFilter === 'all' || member.role === roleFilter;
    const matchesDepartment = departmentFilter === 'all' || member.department === departmentFilter;
    const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesDepartment && matchesStatus && matchesSearch;
  });

  const handleEditClick = (member: StaffMember) => {
    setSelectedStaff(member);
    setEditedRole(member.role);
    setEditedDepartment(member.department);
  };

  const handleSaveRole = () => {
    if (!selectedStaff) return;

    setStaff(prev =>
      prev.map(member =>
        member.id === selectedStaff.id
          ? { ...member, role: editedRole, department: editedDepartment }
          : member
      )
    );

    toast.success('Rol değiştirildi', {
      description: 'Audit kaydı eklendi · Değişiklik sistem loguna kaydedildi',
    });

    setSelectedStaff(null);
  };

  const handleDeactivate = (staffId: string, staffName: string) => {
    setStaff(prev =>
      prev.map(member =>
        member.id === staffId ? { ...member, status: 'Pasif' } : member
      )
    );
    toast.warning('Personel devre dışı bırakıldı', {
      description: `${staffName} sisteme erişimi kapatıldı`,
    });
  };

  const roleLabels: Record<UserRole, string> = {
    doktor: 'Doktor',
    hemsire: 'Hemşire',
    resepsiyon: 'Resepsiyon',
    faturalama: 'Faturalama',
    yonetici: 'Yönetici',
    eczaci: 'Eczacı',
    lab: 'Laboratuvar',
  };

  const roleColors: Record<UserRole, { bg: string; text: string }> = {
    doktor: { bg: '#DBEAFE', text: '#1E40AF' },
    hemsire: { bg: '#D1FAE5', text: '#065F46' },
    resepsiyon: { bg: '#FEF3C7', text: '#92400E' },
    faturalama: { bg: '#FCE7F3', text: '#9F1239' },
    yonetici: { bg: '#E0E7FF', text: '#3730A3' },
    eczaci: { bg: '#FED7AA', text: '#92400E' },
    lab: { bg: '#E9D5FF', text: '#6B21A8' },
  };

  const statusColors: Record<StaffStatus, { bg: string; text: string }> = {
    Aktif: { bg: '#D1FAE5', text: '#065F46' },
    İzinli: { bg: '#FEF3C7', text: '#92400E' },
    Pasif: { bg: '#FEE2E2', text: '#991B1B' },
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} dk önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    return `${diffDays} gün önce`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
            Personel Yönetimi
          </h1>
          <p style={{ color: 'var(--mb-text-muted)' }}>
            Toplam {staff.length} personel · {staff.filter(s => s.status === 'Aktif').length} aktif
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
          style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
        >
          <Plus className="w-5 h-5" />
          Yeni Personel Ekle
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex items-center gap-4">
        <select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border outline-none"
          style={{
            backgroundColor: 'var(--mb-surface-card)',
            borderColor: 'var(--mb-border)',
            color: 'var(--mb-text)',
          }}
        >
          <option value="all">Tüm Roller</option>
          <option value="doktor">Doktor</option>
          <option value="hemsire">Hemşire</option>
          <option value="resepsiyon">Resepsiyon</option>
          <option value="faturalama">Faturalama</option>
          <option value="yonetici">Yönetici</option>
          <option value="eczaci">Eczacı</option>
          <option value="lab">Laboratuvar</option>
        </select>

        <select
          value={departmentFilter}
          onChange={e => setDepartmentFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border outline-none"
          style={{
            backgroundColor: 'var(--mb-surface-card)',
            borderColor: 'var(--mb-border)',
            color: 'var(--mb-text)',
          }}
        >
          <option value="all">Tüm Departmanlar</option>
          <option value="Kardiyoloji">Kardiyoloji</option>
          <option value="Ortopedi">Ortopedi</option>
          <option value="Pediatri">Pediatri</option>
          <option value="Yoğun Bakım">Yoğun Bakım</option>
          <option value="Acil Servis">Acil Servis</option>
          <option value="Ön Büro">Ön Büro</option>
          <option value="Mali İşler">Mali İşler</option>
          <option value="Eczane">Eczane</option>
          <option value="Laboratuvar">Laboratuvar</option>
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border outline-none"
          style={{
            backgroundColor: 'var(--mb-surface-card)',
            borderColor: 'var(--mb-border)',
            color: 'var(--mb-text)',
          }}
        >
          <option value="all">Tüm Durumlar</option>
          <option value="Aktif">Aktif</option>
          <option value="İzinli">İzinli</option>
          <option value="Pasif">Pasif</option>
        </select>

        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 rounded-lg border"
          style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
        >
          <Search className="w-5 h-5" style={{ color: 'var(--mb-text-muted)' }} />
          <input
            type="text"
            placeholder="İsim veya departman ara..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none"
            style={{ color: 'var(--mb-text)' }}
          />
        </div>
      </div>

      {/* Staff Table */}
      <div
        className="rounded-lg overflow-hidden"
        style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
      >
        <table className="w-full">
          <thead style={{ backgroundColor: 'var(--mb-surface)' }}>
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Personel
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Rol
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Departman
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Son Giriş
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                Durum
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium" style={{ color: 'var(--mb-text)' }}>
                İşlem
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredStaff.map(member => (
              <tr
                key={member.id}
                className="border-t hover:bg-gray-50"
                style={{ borderColor: 'var(--mb-border)' }}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0"
                      style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
                    >
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="font-medium" style={{ color: 'var(--mb-text)' }}>
                        {member.name}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: roleColors[member.role]?.bg,
                      color: roleColors[member.role]?.text,
                    }}
                  >
                    {roleLabels[member.role]}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  {member.department}
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  {getTimeAgo(member.lastLogin)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: statusColors[member.status]?.bg,
                      color: statusColors[member.status]?.text,
                    }}
                  >
                    {member.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditClick(member)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-100"
                      style={{ color: 'var(--mb-primary)' }}
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Düzenle
                    </button>
                    {member.status === 'Aktif' && (
                      <button
                        onClick={() => handleDeactivate(member.id, member.name)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium hover:bg-red-50"
                        style={{ color: 'var(--mb-danger)' }}
                      >
                        <Ban className="w-3.5 h-3.5" />
                        Devre Dışı
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Role Modal */}
      {selectedStaff && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setSelectedStaff(null)}
        >
          <div
            className="w-full max-w-2xl p-6 rounded-lg"
            style={{ backgroundColor: 'var(--mb-surface-card)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold" style={{ color: 'var(--mb-text)' }}>
                Personel Düzenle
              </h3>
              <button
                onClick={() => setSelectedStaff(null)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="w-5 h-5" style={{ color: 'var(--mb-text-muted)' }} />
              </button>
            </div>

            {/* Staff Info */}
            <div className="flex items-center gap-4 mb-6 p-4 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }}>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                {selectedStaff.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="font-semibold text-lg mb-1" style={{ color: 'var(--mb-text)' }}>
                  {selectedStaff.name}
                </div>
                <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                  Mevcut Rol: {roleLabels[selectedStaff.role]} · {selectedStaff.department}
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--mb-text)' }}>
                  Rol
                </label>
                <select
                  value={editedRole}
                  onChange={e => setEditedRole(e.target.value as UserRole)}
                  className="w-full px-4 py-3 rounded-lg border outline-none"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                >
                  <option value="doktor">Doktor</option>
                  <option value="hemsire">Hemşire</option>
                  <option value="resepsiyon">Resepsiyon</option>
                  <option value="faturalama">Faturalama</option>
                  <option value="yonetici">Yönetici</option>
                  <option value="eczaci">Eczacı</option>
                  <option value="lab">Laboratuvar</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--mb-text)' }}>
                  Departman
                </label>
                <input
                  type="text"
                  value={editedDepartment}
                  onChange={e => setEditedDepartment(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border outline-none"
                  style={{
                    backgroundColor: 'var(--mb-surface)',
                    borderColor: 'var(--mb-border)',
                    color: 'var(--mb-text)',
                  }}
                />
              </div>
            </div>

            {/* Permission Preview */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5" style={{ color: 'var(--mb-primary)' }} />
                <h4 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                  İzin Önizlemesi (Salt Okunur)
                </h4>
              </div>
              <div
                className="p-4 rounded-lg border"
                style={{ backgroundColor: 'var(--mb-surface)', borderColor: 'var(--mb-border)' }}
              >
                <p className="text-sm mb-3" style={{ color: 'var(--mb-text-muted)' }}>
                  {roleLabels[editedRole]} rolü için otomatik atanan izinler:
                </p>
                <ul className="space-y-2">
                  {ROLE_PERMISSIONS[editedRole]?.map((permission, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <div
                        className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                        style={{ backgroundColor: 'var(--mb-primary)' }}
                      />
                      <span style={{ color: 'var(--mb-text)' }}>{permission}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setSelectedStaff(null)}
                className="flex-1 px-4 py-3 rounded-lg font-medium border"
                style={{ borderColor: 'var(--mb-border)', color: 'var(--mb-text)' }}
              >
                İptal
              </button>
              <button
                onClick={handleSaveRole}
                className="flex-1 px-4 py-3 rounded-lg font-medium"
                style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
