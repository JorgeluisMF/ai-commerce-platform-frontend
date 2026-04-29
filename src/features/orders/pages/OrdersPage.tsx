import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

import { listOrders } from '@/services/order.service';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Loader } from '@/shared/ui/Loader';
import { EmptyState } from '@/shared/components/EmptyState';

const PAGE_SIZE = 10;
const orderStatuses = ['pending', 'paid', 'shipped', 'cancelled'] as const;

export function OrdersPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<(typeof orderStatuses)[number] | ''>('');
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const statusMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!statusMenuRef.current) return;
      if (!statusMenuRef.current.contains(event.target as Node)) {
        setStatusMenuOpen(false);
      }
    }
    window.addEventListener('mousedown', handleOutsideClick);
    return () => window.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const query = useQuery({
    queryKey: ['orders', page, status],
    queryFn: () =>
      listOrders({
        page,
        page_size: PAGE_SIZE,
        ...(status.trim() ? { status: status.trim() } : {}),
      }),
  });

  if (query.isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return <EmptyState title="Could not load orders" />;
  }

  const data = query.data;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">My orders</h1>
          <p className="mt-1 text-sm text-zinc-500">Order history and status timeline.</p>
        </div>
        <div className="max-w-xs" ref={statusMenuRef}>
          <label className="mb-1 block text-xs font-medium text-zinc-600">
            Filter by status (optional)
          </label>
          <div className="relative w-60">
            <button
              type="button"
              className="inline-flex h-11 w-full items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 text-sm text-[var(--color-text-primary)] transition-shadow duration-150 hover:bg-[var(--color-surface-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
              aria-haspopup="listbox"
              aria-expanded={statusMenuOpen}
              onClick={() => setStatusMenuOpen((prev) => !prev)}
            >
              <span>{status ? status : 'All'}</span>
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden>
                <path d="m5 7.5 5 5 5-5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {statusMenuOpen ? (
              <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-lg">
                <button
                  type="button"
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)]"
                  onClick={() => {
                    setStatus('');
                    setPage(1);
                    setStatusMenuOpen(false);
                  }}
                >
                  All
                </button>
                {orderStatuses.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)]"
                    onClick={() => {
                      setStatus(item);
                      setPage(1);
                      setStatusMenuOpen(false);
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {data.items.length === 0 ? (
        <EmptyState title="You do not have any orders yet" />
      ) : (
        <Card className="divide-y divide-zinc-100 overflow-hidden dark:divide-zinc-800">
          {data.items.map((o) => (
            <Link
              key={o.id}
              to={`/orders/${o.id}`}
              className="flex flex-col gap-2 p-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/60 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-zinc-900 dark:text-white">{o.id.slice(0, 8)}…</p>
                <p className="text-xs text-zinc-500">{new Date(o.created_at).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <Badge>{o.status}</Badge>
                <span className="font-medium tabular-nums text-zinc-900 dark:text-zinc-50">
                  {o.total_amount} {o.currency}
                </span>
              </div>
            </Link>
          ))}
        </Card>
      )}

      <div className="flex items-center justify-between gap-4">
        <Button type="button" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <span className="text-sm text-zinc-500">
          Page {page} of {data.pages || 1}
        </span>
        <Button
          type="button"
          variant="secondary"
          disabled={page >= (data.pages || 1)}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
