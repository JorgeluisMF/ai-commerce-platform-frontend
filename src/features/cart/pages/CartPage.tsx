import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getCart,
  removeCartItem,
  updateCartItem,
} from '@/services/cart.service';
import { getProduct } from '@/services/product.service';
import { EmptyState } from '@/shared/components/EmptyState';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Loader } from '@/shared/ui/Loader';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';
import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '@/shared/utils/media';

export function CartPage() {
  const qc = useQueryClient();
  const { show } = useToast();

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: getCart,
  });

  const updateMut = useMutation({
    mutationFn: ({ id, qty }: { id: string; qty: number }) => updateCartItem(id, qty),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
    onError: (e) => show(getApiErrorMessage(e), 'error'),
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => removeCartItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
    onError: (e) => show(getApiErrorMessage(e), 'error'),
  });

  const lines = cartQuery.data?.items ?? [];
  const productImageQueries = useQueries({
    queries: lines.map((line) => ({
      queryKey: ['product', line.product_id],
      queryFn: () => getProduct(line.product_id),
      staleTime: 60_000,
      enabled: cartQuery.isSuccess,
    })),
  });
  const imageByProductId = new Map<number, string | undefined>(
    lines.map((line, index) => [line.product_id, productImageQueries[index]?.data?.images?.[0]]),
  );

  if (cartQuery.isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader />
      </div>
    );
  }

  if (cartQuery.isError) {
    return (
      <EmptyState title="Could not load the cart" description={getApiErrorMessage(cartQuery.error)} />
    );
  }

  const cart = cartQuery.data;
  if (!cart) {
    return (
      <EmptyState title="Could not load the cart" description="Unexpected empty response." />
    );
  }

  if (lines.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Explore the catalog and add products."
        action={
          <Link to="/products">
            <Button type="button">Go to catalog</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">Cart</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{lines.length} item(s) in your order</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          {lines.map((line) => {
            const isUpdating = updateMut.isPending && updateMut.variables?.id === line.id;
            const isRemoving = removeMut.isPending && removeMut.variables === line.id;

            return (
              <Card key={line.id} variant="elevated">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-secondary)] text-xs font-medium text-[var(--color-text-muted)]">
                    {imageByProductId.get(line.product_id) ? (
                      <img
                        src={resolveMediaUrl(imageByProductId.get(line.product_id) ?? '')}
                        alt={line.product_name}
                        className="h-full w-full rounded-xl object-cover"
                        loading="lazy"
                      />
                    ) : (
                      'ITEM'
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--color-text-primary)]">{line.product_name}</p>
                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">Unit price: {line.unit_price_snapshot}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="h-9 w-9 p-0"
                        aria-label="Disminuir cantidad"
                        disabled={line.quantity <= 1 || isUpdating}
                        onClick={() => updateMut.mutate({ id: line.id, qty: Math.max(1, line.quantity - 1) })}
                      >
                        -
                      </Button>
                      <span className="inline-flex h-9 min-w-10 items-center justify-center rounded-lg border border-[var(--color-border)] px-3 font-tabular text-sm text-[var(--color-text-primary)]">
                        {line.quantity}
                      </span>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="h-9 w-9 p-0"
                        aria-label="Aumentar cantidad"
                        disabled={isUpdating}
                        onClick={() => updateMut.mutate({ id: line.id, qty: line.quantity + 1 })}
                      >
                        +
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-red-600 dark:text-red-400"
                        disabled={isRemoving}
                        onClick={() => removeMut.mutate(line.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[var(--color-text-muted)]">Subtotal</p>
                    <p className="font-tabular text-base font-semibold text-[var(--color-text-primary)]">{line.line_subtotal}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="lg:col-span-2">
          <Card variant="elevated" className="lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">Order summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
                <span>Subtotal</span>
                <span className="font-tabular">{cart.subtotal}</span>
              </div>
              <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="border-t border-[var(--color-border)] pt-3 text-base font-semibold text-[var(--color-text-primary)]">
                <div className="flex items-center justify-between">
                  <span>Total</span>
                  <span className="font-tabular">{cart.subtotal}</span>
                </div>
              </div>
            </div>
            <Link to="/checkout" className="mt-6 block">
              <Button type="button" size="lg" className="w-full">
                Complete purchase
              </Button>
            </Link>
            <p className="mt-3 text-center text-xs text-[var(--color-text-muted)]">Secure and protected payment</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
