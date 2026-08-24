import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const checkboxId = id || label.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        <label className="flex items-start gap-3 cursor-pointer" htmlFor={checkboxId}>
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            className={cn(
              'w-5 h-5 mt-0.5 shrink-0 rounded border-2 transition-all duration-150',
              'bg-white border-[var(--border)]',
              'checked:bg-[var(--primary)] checked:border-[var(--primary)] checked:before:content-none',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2',
              'before:content-["✓"] before:text-white before:text-xs before:flex before:items-center before:justify-center before:w-full before:h-full',
              className
            )}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${checkboxId}-error` : undefined}
            {...props}
          />
          <span className="text-sm text-[var(--text)] leading-relaxed">{label}</span>
        </label>
        {error && <p id={`${checkboxId}-error`} className="mt-1.5 ml-8 text-sm text-[var(--danger-text)]" role="alert">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';