import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';

import { adminGetDashboard, adminUpdateOrderStatus } from '@/services/admin.service';
import { EmptyState } from '@/shared/components/EmptyState';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Loader } from '@/shared/ui/Loader';
import { Modal } from '@/shared/ui/Modal';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';

const orderStatuses = ['pending', 'paid', 'shipped', 'cancelled'] as const;
type OrderStatus = (typeof orderStatuses)[number];
const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  shipped: 'Shipped',
  cancelled: 'Cancelled',
};

function getStatusLabel(status: string) {
  return ORDER_STATUS_LABELS[status as OrderStatus] ?? status;
}

function getStatusTone(status: string) {
  if (status === 'paid') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300';
  if (status === 'pending') return 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300';
  if (status === 'shipped') return 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300';
  if (status === 'cancelled') return 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300';
  return 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]';
}

type PendingChange = {
  orderId: string;
  currentStatus: string;
  nextStatus: string;
};

export function AdminOrdersPage() {
  const { show } = useToast();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [draftStatusByOrderId, setDraftStatusByOrderId] = useState<Record<string, string>>({});
  const [pendingChange, setPendingChange] = useState<PendingChange | null>(null);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [rowMenuOpenFor, setRowMenuOpenFor] = useState<string | null>(null);
  const filterMenuRef = useRef<HTMLDivElement | null>(null);
  const rowMenusRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (filterMenuRef.current && !filterMenuRef.current.contains(target)) {
        setFilterMenuOpen(false);
      }
      if (rowMenusRef.current && !rowMenusRef.current.contains(target)) {
        setRowMenuOpenFor(null);
      }
    }
    window.addEventListener('mousedown', onOutsideClick);
    return () => window.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const dashboardQuery = useQuery({
    queryKey: ['admin-orders-dashboard'],
    queryFn: adminGetDashboard,
    refetchInterval: 20_000,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (payload: { orderId: string; status: string }) =>
      adminUpdateOrderStatus(payload.orderId, payload.status),
    onSuccess: async (_, payload) => {
      show('Order status updated successfully.');
      setPendingChange(null);
      setDraftStatusByOrderId((prev) => ({
        ...prev,
        [payload.orderId]: payload.status,
      }));
      await dashboardQuery.refetch();
    },
    onError: (e) => {
      show(getApiErrorMessage(e, 'Could not update the order.'), 'error');
    },
  });

  const filteredOrders = useMemo(() => {
    const rows = dashboardQuery.data?.recent_orders ?? [];
    if (statusFilter === 'all') return rows;
    return rows.filter((row) => row.status === statusFilter);
  }, [dashboardQuery.data?.recent_orders, statusFilter]);

  if (dashboardQuery.isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader />
      </div>
    );
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return (
      <EmptyState
        title="Could not load orders"
        description={getApiErrorMessage(dashboardQuery.error)}
      />
    );
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Order management</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Select an order and update its status without manually searching IDs.
            </p>
          </div>
          <div className="w-full md:w-60" ref={filterMenuRef}>
            <label className="mb-1 block text-xs font-medium text-zinc-500">Filter by status</label>
            <div className="relative">
              <button
                type="button"
                className="inline-flex h-11 w-full items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 text-sm text-[var(--color-text-primary)] transition-shadow duration-150 hover:bg-[var(--color-surface-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
                onClick={() => setFilterMenuOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={filterMenuOpen}
              >
                <span>{statusFilter === 'all' ? 'All' : getStatusLabel(statusFilter)}</span>
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden>
                  <path d="m5 7.5 5 5 5-5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {filterMenuOpen ? (
                <div className="absolute z-30 mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-lg">
                  <button
                    type="button"
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)]"
                    onClick={() => {
                      setStatusFilter('all');
                      setFilterMenuOpen(false);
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
                        setStatusFilter(item);
                        setFilterMenuOpen(false);
                      }}
                    >
                      {ORDER_STATUS_LABELS[item]}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-0">
        {filteredOrders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No orders for this filter"
              description="Try another status or wait for new orders."
            />
          </div>
        ) : (
          <div className="overflow-x-auto" ref={rowMenusRef}>
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-zinc-500 dark:border-zinc-800">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Current status</th>
                  <th className="px-4 py-3">New status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const draftStatus = draftStatusByOrderId[order.id] ?? order.status;
                  const isUnchanged = draftStatus === order.status;
                  const isUpdating =
                    updateStatusMutation.isPending && pendingChange?.orderId === order.id;

                  return (
                    <tr key={order.id} className="border-b border-zinc-100 dark:border-zinc-900">
                      <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-50">
                        {order.id.slice(0, 8)}...
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                        {new Date(order.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                        {order.currency} {order.total_amount}
                      </td>
                      <td className="px-4 py-3">
                        <Badge>{getStatusLabel(order.status)}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative w-44">
                          <button
                            type="button"
                            className="inline-flex h-10 w-full items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 text-sm text-[var(--color-text-primary)] transition-shadow duration-150 hover:bg-[var(--color-surface-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
                            onClick={() => setRowMenuOpenFor((prev) => (prev === order.id ? null : order.id))}
                            aria-haspopup="listbox"
                            aria-expanded={rowMenuOpenFor === order.id}
                          >
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusTone(draftStatus)}`}>
                              {getStatusLabel(draftStatus)}
                            </span>
                            <svg className="h-4 w-4 text-[var(--color-text-muted)]" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden>
                              <path d="m5 7.5 5 5 5-5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                          {rowMenuOpenFor === order.id ? (
                            <div className="absolute z-30 mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-lg">
                              {orderStatuses.map((item) => (
                                <button
                                  key={item}
                                  type="button"
                                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)]"
                                  onClick={() => {
                                    setDraftStatusByOrderId((prev) => ({ ...prev, [order.id]: item }));
                                    setRowMenuOpenFor(null);
                                  }}
                                >
                                  <span>{ORDER_STATUS_LABELS[item]}</span>
                                  {draftStatus === item ? <span className="text-[var(--color-accent)]">✓</span> : null}
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          type="button"
                          variant={isUnchanged ? 'secondary' : 'primary'}
                          disabled={isUpdating}
                          onClick={() => {
                            if (isUnchanged) {
                              show('Select a different status before updating the order.', 'info');
                              return;
                            }
                            setPendingChange({
                              orderId: order.id,
                              currentStatus: order.status,
                              nextStatus: draftStatus,
                            });
                          }}
                        >
                          {isUpdating ? (
                            <Loader size="sm" className="border-white border-t-transparent" />
                          ) : (
                            isUnchanged ? 'No changes' : 'Update'
                          )}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={pendingChange !== null}
        onClose={() => {
          if (updateStatusMutation.isPending) return;
          setPendingChange(null);
        }}
        title="Confirm status change"
        footer={
          <div className="mt-6 flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPendingChange(null)}
              disabled={updateStatusMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={updateStatusMutation.isPending}
              onClick={() => {
                if (!pendingChange) return;
                updateStatusMutation.mutate({
                  orderId: pendingChange.orderId,
                  status: pendingChange.nextStatus,
                });
              }}
            >
              {updateStatusMutation.isPending ? (
                <Loader size="sm" className="border-white border-t-transparent" />
              ) : (
                'Confirm change'
              )}
            </Button>
          </div>
        }
      >
        {pendingChange ? (
          <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
            <p>
              Order: <span className="font-medium text-zinc-900 dark:text-zinc-50">{pendingChange.orderId}</span>
            </p>
            <p>
              Current status: <span className="font-medium">{getStatusLabel(pendingChange.currentStatus)}</span>
            </p>
            <p>
              New status: <span className="font-medium">{getStatusLabel(pendingChange.nextStatus)}</span>
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
