import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';

type ToastItem = { id: string; message: string; variant: 'success' | 'error' | 'info' };

type ToastContextValue = {
  show: (message: string, variant?: 'success' | 'error' | 'info') => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((message: string, variant: 'success' | 'error' | 'info' = 'success') => {
    const id = crypto.randomUUID();
    setItems((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      dismiss(id);
    }, 4200);
  }, [dismiss]);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
        <AnimatePresence>
          {items.map((t, index) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{
                opacity: 1,
                y: 0,
                height: 'auto',
                scale: 1 - index * 0.02,
                x: -index * 2,
              }}
              exit={{ opacity: 0, y: 12, height: 0 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="pointer-events-auto relative w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text-primary)] shadow-lg"
            >
              <button
                type="button"
                aria-label="Dismiss toast"
                className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-tertiary)]"
                onClick={(event: MouseEvent<HTMLButtonElement>) => {
                  event.stopPropagation();
                  dismiss(t.id);
                }}
              >
                <span aria-hidden="true">X</span>
              </button>
              <div className="flex items-start gap-3 pr-5">
                <span
                  className={`mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                    t.variant === 'error'
                      ? 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-300'
                      : t.variant === 'info'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}
                >
                  {t.variant === 'error' ? '!' : t.variant === 'info' ? 'i' : '✓'}
                </span>
                <p className="text-sm text-[var(--color-text-primary)]">{t.message}</p>
              </div>
              <motion.div
                className={`absolute bottom-0 left-0 h-px ${
                  t.variant === 'error' ? 'bg-red-500/70' : t.variant === 'info' ? 'bg-blue-500/70' : 'bg-emerald-500/70'
                }`}
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 4.2, ease: 'linear' }}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
