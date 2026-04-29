import { api } from '@/services/api';
import type { CartResponse } from '@/shared/types/api';

export async function getCart(): Promise<CartResponse> {
  const { data } = await api.get<CartResponse>('/cart');
  return data;
}

export async function addCartItem(product_id: number, quantity: number): Promise<CartResponse> {
  const { data } = await api.post<CartResponse>('/cart/items', { product_id, quantity });
  return data;
}

export async function updateCartItem(
  cart_item_id: string,
  quantity: number,
): Promise<CartResponse> {
  const { data } = await api.patch<CartResponse>(`/cart/items/${cart_item_id}`, { quantity });
  return data;
}

export async function removeCartItem(cart_item_id: string): Promise<CartResponse> {
  const { data } = await api.delete<CartResponse>(`/cart/items/${cart_item_id}`);
  return data;
}
