import { useApp } from '../contexts/AppContext';
import { Calendar, Clock } from 'lucide-react';

export function Randevular() {
  const { appointments } = useApp();

  // Group by date
  const groupedByDate = appointments.reduce((acc, apt) => {
    if (!acc[apt.date]) acc[apt.date] = [];
    acc[apt.date].push(apt);
    return acc;
  }, {} as Record<string, typeof appointments>);

  const sortedDates = Object.keys(groupedByDate).sort();

  const statusColors: Record<string, { bg: string; text: string }> = {
    Dolu: { bg: 'var(--mb-primary)', text: 'white' },
    Uygun: { bg: 'var(--mb-success)', text: 'white' },
    Geldi: { bg: 'var(--mb-accent)', text: 'var(--mb-primary)' },
    Acil: { bg: 'var(--mb-danger)', text: 'white' },
    Bloke: { bg: 'var(--mb-warning)', text: 'white' },
    Kapalı: { bg: 'var(--mb-text-muted)', text: 'white' },
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
          Randevular
        </h1>
        <p style={{ color: 'var(--mb-text-muted)' }}>
          10-16 Mayıs 2026 haftalık görünüm
        </p>
      </div>

      {/* Appointments by Date */}
      <div className="space-y-6">
        {sortedDates.map(date => (
          <div key={date}>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5" style={{ color: 'var(--mb-primary)' }} />
              <h2 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                {new Date(date).toLocaleDateString('tr-TR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </h2>
            </div>
            <div className="grid gap-3">
              {groupedByDate[date]
                .sort((a, b) => a.time.localeCompare(b.time))
                .map(apt => (
                  <div
                    key={apt.id}
                    className="p-4 rounded-lg border"
                    style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                        <Clock className="w-4 h-4" />
                        <span className="font-medium" style={{ color: 'var(--mb-text)' }}>
                          {apt.time}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold" style={{ color: 'var(--mb-text)' }}>
                            {apt.patientName}
                          </h3>
                          <span
                            className="px-2 py-0.5 rounded-full text-xs"
                            style={{
                              backgroundColor: statusColors[apt.status]?.bg || 'var(--mb-text-muted)',
                              color: statusColors[apt.status]?.text || 'white',
                            }}
                          >
                            {apt.status}
                          </span>
                        </div>
                        {apt.type && (
                          <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                            {apt.type}
                          </p>
                        )}
                        <p className="text-xs mt-1" style={{ color: 'var(--mb-text-muted)' }}>
                          {apt.doctorName}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
