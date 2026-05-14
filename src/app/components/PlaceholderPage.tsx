interface PlaceholderPageProps {
  title: string;
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div
        className="p-8 rounded-lg text-center max-w-md"
        style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
      >
        <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
          {title}
        </h2>
        <p style={{ color: 'var(--mb-text-muted)' }}>
          Bu sayfa henüz hazır değil
        </p>
      </div>
    </div>
  );
}
