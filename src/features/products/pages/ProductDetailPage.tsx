import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';

import { getProduct } from '@/services/product.service';
import { addCartItem } from '@/services/cart.service';
import { createReview, deleteReview, listReviews, updateReview } from '@/services/review.service';
import { useSessionStore } from '@/store/sessionStore';
import { EmptyState } from '@/shared/components/EmptyState';
import { ImageCarousel } from '@/shared/components/ImageCarousel';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Loader } from '@/shared/ui/Loader';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';
import { useWishlistStore } from '@/store/wishlistStore';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const pid = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const access = useSessionStore((s) => s.accessToken);
  const user = useSessionStore((s) => s.user);
  const { show } = useToast();
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const pendingWishlistIds = useWishlistStore((s) => s.pendingIds);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(pid));
  const [draftRating, setDraftRating] = useState(5);
  const [draftComment, setDraftComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['product', pid],
    queryFn: () => getProduct(pid),
    enabled: Number.isFinite(pid),
  });
  const reviewsQuery = useQuery({
    queryKey: ['reviews', pid],
    queryFn: () => listReviews(pid),
    enabled: Number.isFinite(pid),
  });
  const reviewMutation = useMutation({
    mutationFn: async () => {
      const comment = draftComment.trim();
      if (!comment) throw new Error('comment_required');
      if (editingReviewId) {
        return updateReview(editingReviewId, { rating: draftRating, comment });
      }
      return createReview(pid, { rating: draftRating, comment });
    },
    onSuccess: async () => {
      setDraftComment('');
      setDraftRating(5);
      setEditingReviewId(null);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['reviews', pid] }),
        qc.invalidateQueries({ queryKey: ['product', pid] }),
      ]);
      show('Review guardada');
    },
    onError: (e) => show(getApiErrorMessage(e, 'Could not save the review'), 'error'),
  });
  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) => deleteReview(reviewId),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['reviews', pid] }),
        qc.invalidateQueries({ queryKey: ['product', pid] }),
      ]);
      show('Review eliminada');
    },
    onError: (e) => show(getApiErrorMessage(e, 'Could not delete the review'), 'error'),
  });

  async function handleAdd() {
    if (!access) {
      navigate(`/login?next=/products/${pid}`);
      return;
    }
    try {
      await addCartItem(pid, 1);
      await qc.invalidateQueries({ queryKey: ['cart'] });
      show('Added to cart');
    } catch (e) {
      show(getApiErrorMessage(e, 'Could not add item'), 'error');
    }
  }

  async function handleToggleWishlist() {
    try {
      await toggleWishlist(pid);
      await qc.invalidateQueries({ queryKey: ['wishlist'] });
    } catch (e) {
      show(getApiErrorMessage(e, 'Could not update favorites'), 'error');
    }
  }

  if (!Number.isFinite(pid)) {
    return <EmptyState title="Invalid product" />;
  }

  if (query.isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <EmptyState
        title="Could not load product"
        description={getApiErrorMessage(query.error)}
        action={
          <Link to="/products">
            <Button type="button">Back to catalog</Button>
          </Link>
        }
      />
    );
  }

  const p = query.data;
  const images = p.images.length ? p.images : [];

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <ImageCarousel images={images} alt={p.name} />
      </motion.div>

      <div>
        <Card className="p-8">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{p.sku}</p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-900 dark:text-white">{p.name}</h1>
          <p className="mt-4 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">{p.price}</p>
          {p.description ? (
            <p className="mt-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{p.description}</p>
          ) : null}
          <p className="mt-4 text-sm text-zinc-500">Available stock: {p.stock}</p>
          <div className="mt-2 text-sm text-zinc-500">
            Rating {p.average_rating.toFixed(1)} ({p.reviews_count} reviews)
          </div>
          <div className="mt-8 flex w-full items-center gap-3 sm:w-auto">
            <Button type="button" className="flex-1 sm:w-auto" size="lg" onClick={() => void handleAdd()}>
              Add to cart
            </Button>
            <Button
              type="button"
              className="h-12 w-12 shrink-0 p-0 text-xl"
              size="lg"
              variant={isWishlisted ? 'secondary' : 'ghost'}
              disabled={!access || pendingWishlistIds.includes(pid)}
              onClick={() => void handleToggleWishlist()}
              aria-label={isWishlisted ? 'Remove from favorites' : 'Add to favorites'}
            >
              <span aria-hidden="true">{isWishlisted ? '♥' : '♡'}</span>
            </Button>
          </div>
        </Card>
        <Card className="mt-6 p-6">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Reviews</h2>
          {access ? (
            <div className="mt-4 space-y-3">
              <StarInput rating={draftRating} onChange={setDraftRating} />
              <textarea
                className="min-h-24 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                placeholder="Share your experience..."
                value={draftComment}
                onChange={(e) => setDraftComment(e.target.value)}
              />
              <div className="flex gap-2">
                <Button type="button" disabled={reviewMutation.isPending} onClick={() => reviewMutation.mutate()}>
                  {editingReviewId ? 'Update review' : 'Publicar review'}
                </Button>
                {editingReviewId ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setEditingReviewId(null);
                      setDraftComment('');
                      setDraftRating(5);
                    }}
                  >
                    Cancel
                  </Button>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">Sign in to write a review.</p>
          )}
          <div className="mt-6 space-y-4">
            {(reviewsQuery.data ?? []).map((item) => (
              <div key={item.id} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <StarsDisplay rating={item.rating} />
                  <span className="text-xs text-zinc-500">{new Date(item.created_at).toLocaleDateString()}</span>
                </div>
                <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">{item.comment}</p>
                {item.user_id === user?.id ? (
                  <div className="mt-3 flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setEditingReviewId(item.id);
                        setDraftRating(item.rating);
                        setDraftComment(item.comment);
                      }}
                    >
                      Editar
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => deleteMutation.mutate(item.id)}>
                      Remove
                    </Button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StarInput({ rating, onChange }: { rating: number; onChange: (rating: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className="text-xl"
          onClick={() => onChange(star)}
          aria-label={`Set rating to ${star}`}
        >
          {star <= rating ? '★' : '☆'}
        </button>
      ))}
    </div>
  );
}

function StarsDisplay({ rating }: { rating: number }) {
  return <div className="text-amber-500">{'★'.repeat(rating)}{'☆'.repeat(Math.max(0, 5 - rating))}</div>;
}
