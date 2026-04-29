import type { HTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

import { cn } from '@/shared/lib/cn';

type CardVariant = 'default' | 'elevated' | 'interactive' | 'flat';

const variants: Record<CardVariant, string> = {
  default: 'rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6',
  elevated: 'rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm',
  interactive:
    'cursor-pointer rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 transition-all duration-200 hover:border-[var(--color-border-strong)] hover:shadow-md',
  flat: 'rounded-2xl bg-[var(--color-surface-secondary)] p-6',
};

export function Card({
  className,
  children,
  variant = 'default',
  ...props
}: HTMLAttributes<HTMLDivElement> & { children?: ReactNode; variant?: CardVariant }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}>
      <div className={cn(variants[variant], className)} {...props}>
        {children}
      </div>
    </motion.div>
  );
}
