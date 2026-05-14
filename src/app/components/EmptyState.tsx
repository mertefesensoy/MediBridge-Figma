import { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
        style={{ backgroundColor: 'var(--mb-surface)' }}
      >
        <div style={{ color: 'var(--mb-text-muted)' }}>
          {icon}
        </div>
      </div>
      <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--mb-text)' }}>
        {title}
      </h3>
      <p className="text-sm max-w-md mb-6" style={{ color: 'var(--mb-text-muted)' }}>
        {description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-6 py-3 rounded-lg font-medium"
          style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
