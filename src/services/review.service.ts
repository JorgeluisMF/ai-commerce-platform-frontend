import { api } from '@/services/api';
import type { Review } from '@/shared/types/api';

export async function listReviews(productId: number): Promise<Review[]> {
  const { data } = await api.get<Review[]>(`/products/${productId}/reviews`);
  return data;
}

export async function createReview(
  productId: number,
  payload: { rating: number; comment: string },
): Promise<Review> {
  const { data } = await api.post<Review>(`/products/${productId}/reviews`, payload);
  return data;
}

export async function updateReview(
  reviewId: string,
  payload: { rating?: number; comment?: string },
): Promise<Review> {
  const { data } = await api.patch<Review>(`/reviews/${reviewId}`, payload);
  return data;
}

export async function deleteReview(reviewId: string): Promise<void> {
  await api.delete(`/reviews/${reviewId}`);
}
