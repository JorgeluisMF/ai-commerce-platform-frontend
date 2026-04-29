import { api } from '@/services/api';
import type { CheckoutResponse, OrderDetail, OrdersPageResponse } from '@/shared/types/api';

export async function checkout(idempotencyKey?: string): Promise<CheckoutResponse> {
  const { data } = await api.post<CheckoutResponse>(
    '/cart/checkout',
    {},
    {
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    },
  );
  return data;
}

export async function listOrders(params: {
  page: number;
  page_size: number;
  status?: string;
}): Promise<OrdersPageResponse> {
  const { data } = await api.get<OrdersPageResponse>('/orders', { params });
  return data;
}

export async function getOrder(orderId: string): Promise<OrderDetail> {
  const { data } = await api.get<OrderDetail>(`/orders/${orderId}`);
  return data;
}

export async function payOrder(orderId: string, idempotencyKey?: string): Promise<OrderDetail> {
  const { data } = await api.post<OrderDetail>(
    `/orders/${orderId}/pay`,
    {},
    {
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    },
  );
  return data;
}
