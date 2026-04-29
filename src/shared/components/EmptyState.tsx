import type { ReactNode } from 'react';

type EmptyVariant = 'default' | 'cart' | 'list' | 'search' | 'error';

const variantIcon: Record<EmptyVariant, ReactNode> = {
  default: (
    <svg viewBox="0 0 96 96" className="h-20 w-20 text-[var(--color-text-muted)]" aria-hidden="true">
      <rect x="16" y="22" width="64" height="52" rx="12" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M30 40h36M30 52h24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  cart: (
    <svg viewBox="0 0 96 96" className="h-20 w-20 text-[var(--color-text-muted)]" aria-hidden="true">
      <circle cx="36" cy="74" r="6" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="66" cy="74" r="6" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M16 22h10l8 34h34l10-24H30" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  list: (
    <svg viewBox="0 0 96 96" className="h-20 w-20 text-[var(--color-text-muted)]" aria-hidden="true">
      <rect x="22" y="18" width="52" height="60" rx="10" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M34 36h28M34 48h28M34 60h18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 96 96" className="h-20 w-20 text-[var(--color-text-muted)]" aria-hidden="true">
      <circle cx="42" cy="42" r="20" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="m58 58 16 16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  error: (
    <svg viewBox="0 0 96 96" className="h-20 w-20 text-[var(--color-text-muted)]" aria-hidden="true">
      <path d="M48 18 14 76h68L48 18Z" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M48 38v18M48 64h.01" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
};

export function EmptyState({
  title,
  description,
  action,
  variant = 'default',
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  variant?: EmptyVariant;
}) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      {variantIcon[variant]}
      <p className="mt-4 text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">{title}</p>
      {description ? (
        <p className="mx-auto mt-1 max-w-xs text-sm text-[var(--color-text-secondary)]">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
