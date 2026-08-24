import { cn } from '@/shared/lib/cn';

export interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string;
  height?: string;
}

export const Skeleton = ({ className, variant = 'text', width, height }: SkeletonProps) => (
  <div
    className={cn(
      'animate-pulse bg-[var(--surface-soft)] rounded',
      variant === 'text' && 'h-4',
      variant === 'circular' && 'rounded-full',
      variant === 'rectangular' && 'rounded-xl',
      variant === 'card' && 'rounded-2xl border border-[var(--border)]',
      className
    )}
    style={{ width, height }}
    aria-hidden="true"
  />
);

export const CardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-[var(--border)] p-4 space-y-3 animate-in duration-300">
    <div className="flex gap-3">
      <Skeleton variant="circular" width="48px" height="48px" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="40%" />
      </div>
    </div>
    <Skeleton variant="text" width="80%" />
    <Skeleton variant="text" width="50%" />
  </div>
);

export const AppointmentCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-[var(--border)] p-4 animate-in duration-300">
    <div className="grid grid-cols-[4rem_1fr] gap-4">
      <div className="bg-[var(--surface-soft)] rounded-xl h-20 animate-pulse" />
      <div className="space-y-3">
        <Skeleton variant="text" width="70%" />
        <Skeleton variant="text" width="50%" />
        <div className="flex gap-2">
          <Skeleton variant="text" width="60px" height="24px" />
          <Skeleton variant="text" width="60px" height="24px" />
        </div>
      </div>
    </div>
  </div>
);

export const LoadingSkeleton = () => (
  <div className="space-y-4" aria-busy="true">
    <Skeleton variant="rectangular" width="100%" />
  </div>
);