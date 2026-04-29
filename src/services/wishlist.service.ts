import { api } from '@/services/api';
import type { Product } from '@/shared/types/api';

export async function getWishlist(): Promise<Product[]> {
  const { data } = await api.get<Product[]>('/wishlist');
  return data;
}

export async function addToWishlist(productId: number): Promise<Product[]> {
  const { data } = await api.post<Product[]>(`/wishlist/${productId}`);
  return data;
}

export async function removeFromWishlist(productId: number): Promise<Product[]> {
  const { data } = await api.delete<Product[]>(`/wishlist/${productId}`);
  return data;
}
