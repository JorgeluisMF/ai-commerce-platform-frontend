import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

import { AssistantChat } from '@/features/rag/components/AssistantChat';

export function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocDown(e: MouseEvent) {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || fabRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [open]);

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Product assistant"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            id="assistant-chat-panel"
            className="fixed bottom-[5.75rem] right-6 z-[105] flex max-h-[min(560px,calc(100vh-7rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            <header className="flex shrink-0 items-center justify-between gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 px-4 py-3 text-white">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <AssistantGlyph className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">Asistente</p>
                  <p className="truncate text-xs text-indigo-100">Ask about the catalog</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10"
                aria-label="Close chat"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </header>

            <AssistantChat density="compact" className="min-h-0 flex-1" />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        ref={fabRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.97 }}
        className="fixed bottom-6 right-6 z-[106] flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/35 ring-2 ring-white dark:ring-zinc-950"
        aria-expanded={open}
        aria-controls="assistant-chat-panel"
        aria-label={open ? 'Close assistant' : 'Open assistant'}
      >
        {open ? (
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <AssistantGlyph className="h-8 w-8" />
        )}
      </motion.button>
    </>
  );
}

function AssistantGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2a2 2 0 012 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 017 7h1v1.5a3.5 3.5 0 01-3.5 3.5h-1.08a8.45 8.45 0 01-7.84 4H9a1 1 0 01-1-1v-1a2 2 0 00-2-2H5a2 2 0 01-2-2v-2.5A7 7 0 017 7h1V5.73C7.4 5.39 7 4.74 7 4a2 2 0 012-2zM9 18h3.5a6.5 6.5 0 006.48-6H15a1 1 0 01-1-1v-2.5A5 5 0 007.68 5.09 5 5 0 009 9.5V11a1 1 0 01-1 1H7.5a4.5 4.5 0 00-4.5 4.5V18h2a4 4 0 014 4v.5h.5a6.44 6.44 0 004.35-1.69A6.48 6.48 0 019 18z" />
      <circle cx="9.5" cy="11.5" r="1" className="fill-white/90" />
      <circle cx="14.5" cy="11.5" r="1" className="fill-white/90" />
    </svg>
  );
}
