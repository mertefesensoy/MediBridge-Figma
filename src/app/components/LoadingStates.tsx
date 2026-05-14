export function SkeletonCard() {
  return (
    <div
      className="p-5 rounded-lg border animate-pulse"
      style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-16 h-16 rounded-full flex-shrink-0"
          style={{ backgroundColor: 'var(--mb-surface)' }}
        />
        <div className="flex-1 space-y-3">
          <div className="h-4 rounded" style={{ backgroundColor: 'var(--mb-surface)', width: '60%' }} />
          <div className="h-3 rounded" style={{ backgroundColor: 'var(--mb-surface)', width: '40%' }} />
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="h-16 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }} />
            <div className="h-16 rounded-lg" style={{ backgroundColor: 'var(--mb-surface)' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ backgroundColor: 'var(--mb-surface-card)', border: '1px solid var(--mb-border)' }}
    >
      <div className="p-4 border-b animate-pulse" style={{ borderColor: 'var(--mb-border)' }}>
        <div className="grid grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-4 rounded" style={{ backgroundColor: 'var(--mb-surface)' }} />
          ))}
        </div>
      </div>
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 border-b animate-pulse"
          style={{ borderColor: 'var(--mb-border)' }}
        >
          <div className="grid grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-3 rounded" style={{ backgroundColor: 'var(--mb-surface)' }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`${sizeClasses[size]} relative`}>
      <div
        className="absolute inset-0 rounded-full border-2 border-t-transparent animate-spin"
        style={{ borderColor: 'var(--mb-primary)' }}
      />
    </div>
  );
}

export function LoadingOverlay({ message = 'Yükleniyor...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Spinner size="lg" />
      <p className="mt-4 text-sm" style={{ color: 'var(--mb-text-muted)' }}>
        {message}
      </p>
    </div>
  );
}
