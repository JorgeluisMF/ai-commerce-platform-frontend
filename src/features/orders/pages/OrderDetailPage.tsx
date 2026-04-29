import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';

import { getOrder, payOrder } from '@/services/order.service';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Loader } from '@/shared/ui/Loader';
import { useToast } from '@/shared/ui/Toast';
import { EmptyState } from '@/shared/components/EmptyState';
import { getApiErrorMessage } from '@/shared/utils/errors';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { show } = useToast();

  const query = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrder(id!),
    enabled: Boolean(id),
  });

  const payMut = useMutation({
    mutationFn: () => payOrder(id!, crypto.randomUUID()),
    onSuccess: () => {
      show('Payment processed');
      void qc.invalidateQueries({ queryKey: ['order', id] });
      void qc.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (e) => show(getApiErrorMessage(e, 'Could not process payment'), 'error'),
  });

  if (!id) return <EmptyState title="Order not found" />;

  if (query.isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return <EmptyState title="Could not load the order" description={getApiErrorMessage(query.error)} />;
  }

  const o = query.data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          to="/orders"
          className="group inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2 text-sm font-medium text-[var(--color-text-primary)] transition-all duration-150 hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-tertiary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2"
        >
          <span>Back to orders</span>
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Order</h1>
          <p className="mt-1 font-mono text-xs text-zinc-500">{o.id}</p>
          <p className="mt-2 text-sm text-zinc-500">{new Date(o.created_at).toLocaleString()}</p>
        </div>
        <Badge className="text-sm">{o.status}</Badge>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-100 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Quantity</th>
              <th className="px-4 py-3 font-medium text-right">Line total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {o.items.map((line, idx) => (
              <tr key={`${line.product_id}-${idx}`}>
                <td className="px-4 py-3">{line.product_name}</td>
                <td className="px-4 py-3 tabular-nums">{line.quantity}</td>
                <td className="px-4 py-3 text-right tabular-nums">{line.line_total}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-end border-t border-zinc-100 px-4 py-4 dark:border-zinc-800">
          <p className="text-lg font-semibold tabular-nums">
            Total: {o.total_amount} {o.currency}
          </p>
        </div>
      </Card>

      {o.status === 'pending' ? (
        <div className="flex justify-end">
          <Button type="button" disabled={payMut.isPending} onClick={() => payMut.mutate()}>
            {payMut.isPending ? <Loader size="sm" className="border-white border-t-transparent" /> : 'Pay (simulated)'}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
