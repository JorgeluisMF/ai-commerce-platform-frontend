import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

import { askRag } from '@/services/rag.service';
import type { RAGCitation } from '@/shared/types/api';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { Loader } from '@/shared/ui/Loader';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';

export type ChatEntry = {
  role: 'user' | 'assistant';
  content: string;
  sources?: RAGCitation[];
  lowConfidence?: boolean;
};

type AssistantChatProps = {
  className?: string;
  /** More compact for floating panel */
  density?: 'comfortable' | 'compact';
};

export function AssistantChat({ className, density = 'comfortable' }: AssistantChatProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const { show } = useToast();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const compact = density === 'compact';

  const mut = useMutation({
    mutationFn: (question: string) =>
      askRag({
        question,
        top_k: 5,
        is_active: true,
      }),
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.answer,
          sources: data.citations?.length ? data.citations : data.sources,
          lowConfidence: data.low_confidence,
        },
      ]);
    },
    onError: (e) => show(getApiErrorMessage(e, 'Error del asistente'), 'error'),
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, mut.isPending]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (q.length < 3) {
      show('Escribe al menos 3 caracteres.', 'error');
      return;
    }
    setMessages((prev) => [...prev, { role: 'user', content: q }]);
    setInput('');
    mut.mutate(q);
  }

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col', className)}>
      <div
        className={cn(
          'scrollbar-thin flex-1 space-y-3 overflow-y-auto',
          compact ? 'p-3' : 'p-4 space-y-4',
        )}
      >
        {messages.length === 0 ? (
          <p className={cn('text-center text-sm text-zinc-500', compact ? 'py-8' : 'py-12')}>
            Ask a question about the catalog.
          </p>
        ) : (
          messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={cn(
                  'max-w-[90%] rounded-2xl text-sm leading-relaxed',
                  compact ? 'px-3 py-2' : 'px-4 py-3',
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'border border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-50',
                )}
              >
                <p className="whitespace-pre-wrap">{m.content}</p>
                {m.role === 'assistant' && m.sources && m.sources.length > 0 ? (
                  <div className="mt-2 border-t border-zinc-200/80 pt-2 text-xs dark:border-zinc-600">
                    <p className="font-medium text-zinc-600 dark:text-zinc-300">Fuentes</p>
                    <ul className="mt-1.5 space-y-0.5">
                      {m.sources.map((s) => (
                        <li key={`${s.product_id}-${s.sku}`} className="text-zinc-600 dark:text-zinc-400">
                          {s.name}{' '}
                          <span className="tabular-nums text-zinc-400">({s.score.toFixed(3)})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {m.role === 'assistant' && m.lowConfidence ? (
                  <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">Baja confianza.</p>
                ) : null}
              </div>
            </motion.div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => void onSubmit(e)}
        className="border-t border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900"
      >
        <div className="flex gap-2">
          <Input
            placeholder="Escribe tu pregunta…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={mut.isPending}
            className="text-sm"
          />
          <Button type="submit" disabled={mut.isPending} className="shrink-0">
            {mut.isPending ? <Loader size="sm" className="border-white border-t-transparent" /> : 'Enviar'}
          </Button>
        </div>
      </form>
    </div>
  );
}
