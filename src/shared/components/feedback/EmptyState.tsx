import { cn } from '@/shared/lib/cn';

export interface EmptyStateProps {
  title: string;
  message?: string;
  text?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState = ({ title, message, text, action, icon, actionLabel, onAction, className }: EmptyStateProps) => (
  <div className={cn('text-center py-12 px-4', className)}>
    <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-[var(--surface-soft)] flex items-center justify-center text-[var(--primary)]">
      {icon || (
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
      )}
    </div>
    <h3 className="text-lg font-bold text-[var(--text)] mb-1">{title}</h3>
    {(message || text) && <p className="text-[var(--text-muted)] text-sm mb-4">{message || text}</p>}
    {action && <div className="mt-4">{action}</div>}
    {actionLabel && onAction && (
      <div className="mt-4">
        <button type="button" onClick={onAction} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--primary)] text-white font-bold hover:bg-[var(--primary-dark)]">
          {actionLabel}
        </button>
      </div>
    )}
  </div>
);