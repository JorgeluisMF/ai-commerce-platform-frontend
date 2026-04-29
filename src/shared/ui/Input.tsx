import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  error?: string;
  success?: boolean;
  wrapperClassName?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, label, id, leftIcon, rightIcon, error, success, wrapperClassName, ...props },
  ref,
) {
  const inputId = id ?? props.name;
  const hasError = Boolean(error);

  return (
    <div className={cn('flex w-full flex-col gap-1.5', wrapperClassName)}>
      {label ? (
        <label htmlFor={inputId} className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-secondary)]">
          {label}
        </label>
      ) : null}
      <div className="relative">
        {leftIcon ? (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
            {leftIcon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-shadow duration-150 focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20 dark:bg-[var(--color-surface-tertiary)]',
            leftIcon && 'pl-10',
            rightIcon && 'pr-10',
            success && !hasError && 'border-emerald-500/60',
            hasError && 'border-red-500/70 focus:border-red-500 focus:ring-red-500/20',
            className,
          )}
          {...props}
        />
        {rightIcon ? (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">{rightIcon}</span>
        ) : null}
      </div>
      {hasError ? (
        <p className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
          <span aria-hidden="true">!</span>
          {error}
        </p>
      ) : null}
    </div>
  );
});
