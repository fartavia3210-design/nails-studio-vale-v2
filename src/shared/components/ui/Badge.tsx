import { cn } from '@/shared/lib/cn';

export type BadgeVariant =
  | 'scheduled'
  | 'confirmed'
  | 'completed'
  | 'canceled'
  | 'no_show'
  | 'pending'
  | 'deposit_paid'
  | 'paid'
  | 'neutral';

const variantClasses: Record<BadgeVariant, string> = {
  scheduled: 'bg-[var(--status-scheduled-bg)] text-[var(--status-scheduled)]',
  confirmed: 'bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed)]',
  completed: 'bg-[var(--status-completed-bg)] text-[var(--status-completed)]',
  canceled: 'bg-[var(--status-canceled-bg)] text-[var(--status-canceled)]',
  no_show: 'bg-[var(--status-no-show-bg)] text-[var(--status-no-show)]',
  pending: 'bg-[var(--warning-bg)] text-[var(--warning-text)]',
  deposit_paid: 'bg-[var(--info-bg)] text-[var(--info-text)]',
  paid: 'bg-[var(--success-bg)] text-[var(--success-text)]',
  neutral: 'bg-[var(--surface-soft)] text-[var(--primary-dark)]'
};

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export const Badge = ({ children, variant = 'neutral', className }: BadgeProps) => (
  <span
    className={cn(
      'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap',
      variantClasses[variant],
      className
    )}
  >
    {children}
  </span>
);