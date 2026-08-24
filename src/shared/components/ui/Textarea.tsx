import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  maxLength?: number;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, maxLength, id, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'w-full px-4 py-3 rounded-xl border transition-all duration-150 resize-y min-h-[96px]',
            'bg-white text-[var(--text)] placeholder:text-[var(--text-faint)]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2',
            error
              ? 'border-[var(--danger-text)] focus-visible:ring-[var(--danger-text)]'
              : 'border-[var(--border)] hover:border-[var(--border-strong)]',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${textareaId}-error` : helperText ? `${textareaId}-helper` : undefined}
          maxLength={maxLength}
          {...props}
        />
        {error && <p id={`${textareaId}-error`} className="mt-1.5 text-sm text-[var(--danger-text)]" role="alert">{error}</p>}
        {helperText && !error && <p id={`${textareaId}-helper`} className="mt-1.5 text-sm text-[var(--text-faint)]">{helperText}</p>}
        {maxLength && !error && (
          <p className="mt-1.5 text-sm text-[var(--text-faint)] text-right">
            {props.value?.toString().length ?? 0} / {maxLength}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';