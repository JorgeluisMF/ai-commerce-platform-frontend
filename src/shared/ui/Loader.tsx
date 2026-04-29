import { cn } from '@/shared/lib/cn';

export function Loader({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-4 w-4' : 'h-8 w-8';
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-zinc-200 border-t-indigo-600 dark:border-zinc-700 dark:border-t-indigo-400',
        dim,
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  );
}
