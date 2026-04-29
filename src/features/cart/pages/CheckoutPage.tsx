import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { checkout } from '@/services/order.service';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Loader } from '@/shared/ui/Loader';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';

export function CheckoutPage() {
  const { show } = useToast();
  const qc = useQueryClient();
  const [done, setDone] = useState<{ orderId: string } | null>(null);

  const mut = useMutation({
    mutationFn: () => checkout(crypto.randomUUID()),
    onSuccess: (data) => {
      setDone({ orderId: data.order_id });
      void qc.invalidateQueries({ queryKey: ['cart'] });
      void qc.invalidateQueries({ queryKey: ['orders'] });
      show('Order created');
    },
    onError: (e) => show(getApiErrorMessage(e, 'Checkout failed'), 'error'),
  });

  if (done) {
    return (
      <Card className="mx-auto max-w-lg p-10 text-center">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">Order confirmed!</h1>
        <p className="mt-2 text-sm text-zinc-500">Your order has been placed successfully.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to={`/orders/${done.orderId}`}>
            <Button type="button">View order</Button>
          </Link>
          <Link to="/products">
            <Button type="button" variant="secondary">
              Continue shopping
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Checkout</h1>
      <Card className="p-8">
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          When you confirm, an order will be created with your current cart items, stock will be updated, and the cart
          will be cleared.
        </p>
        <Button
          type="button"
          className="mt-8 w-full"
          disabled={mut.isPending}
          onClick={() => mut.mutate()}
        >
          {mut.isPending ? <Loader size="sm" className="border-white border-t-transparent" /> : 'Confirm order'}
        </Button>
      </Card>
    </div>
  );
}
