import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';

import { listProducts } from '@/services/product.service';
import { addCartItem } from '@/services/cart.service';
import { EmptyState } from '@/shared/components/EmptyState';
import { Skeleton } from '@/shared/components/Skeleton';
import { resolveMediaUrl } from '@/shared/utils/media';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';
import { useSessionStore } from '@/store/sessionStore';
import { useWishlistStore } from '@/store/wishlistStore';

const PAGE_SIZE = 12;

export function CatalogPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const access = useSessionStore((s) => s.accessToken);
  const { show } = useToast();
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const pendingWishlistIds = useWishlistStore((s) => s.pendingIds);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted);
  const [page, setPage] = useState(1);
  const search = useMemo(() => searchParams.get('search')?.trim() ?? '', [searchParams]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const listQuery = useQuery({
    queryKey: ['products', page, PAGE_SIZE, search],
    queryFn: () =>
      listProducts({
        page,
        page_size: PAGE_SIZE,
        is_active: true,
        ...(search ? { search } : {}),
      }),
  });

  const items = listQuery.data?.items ?? [];
  const loading = listQuery.isPending;
  const errorMsg = listQuery.error;
  const totalPages = listQuery.data?.pages ?? 1;

  async function handleAdd(productId: number) {
    if (!access) {
      navigate(`/login?next=/products`);
      return;
    }
    try {
      await addCartItem(productId, 1);
      await queryClient.invalidateQueries({ queryKey: ['cart'] });
      show('Added to cart');
    } catch (e) {
      show(getApiErrorMessage(e, 'Could not add item'), 'error');
    }
  }

  async function handleToggleWishlist(productId: number) {
    try {
      await toggleWishlist(productId);
      await queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    } catch (e) {
      show(getApiErrorMessage(e, 'Could not update favorites'), 'error');
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">Catalog</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {search ? `Results for "${search}"` : 'Search by text or browse page by page.'}
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="aspect-square w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title={search ? 'No results for your search' : 'No products available'}
          description="Try another query or come back later."
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product) => (
              <motion.div
                key={product.id}
                layout
                whileHover={{ y: -2 }}
                transition={{ duration: 0.15 }}
              >
                <Card className="flex h-full flex-col overflow-hidden">
                  <Link to={`/products/${product.id}`} className="relative block aspect-square bg-zinc-100 dark:bg-zinc-800">
                    {product.images[0] ? (
                      <img
                        src={resolveMediaUrl(product.images[0])}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-zinc-400">No image</div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <Link to={`/products/${product.id}`}>
                      <h2 className="font-medium text-zinc-900 dark:text-white">{product.name}</h2>
                    </Link>
                    <p className="mt-1 text-xs text-zinc-500">
                      {product.average_rating.toFixed(1)} ★ ({product.reviews_count})
                    </p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                      {product.price}
                    </p>
                    <div className="mt-auto flex items-center gap-2 pt-3">
                      <Button
                        type="button"
                        className="flex-1"
                        variant="secondary"
                        onClick={() => void handleAdd(product.id)}
                      >
                        Add to cart
                      </Button>
                      <Button
                        type="button"
                        variant={isWishlisted(product.id) ? 'secondary' : 'ghost'}
                        size="md"
                        className="h-10 w-10 shrink-0 p-0 text-lg"
                        disabled={!access || pendingWishlistIds.includes(product.id)}
                        onClick={() => void handleToggleWishlist(product.id)}
                        aria-label={isWishlisted(product.id) ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <span aria-hidden="true">{isWishlisted(product.id) ? '♥' : '♡'}</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 pt-4">
            <Button
              type="button"
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="text-sm text-zinc-500">
              Page {page} of {totalPages || 1}
            </span>
            <Button
              type="button"
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}

      {errorMsg && !loading ? (
        <p className="text-sm text-red-600 dark:text-red-400">{getApiErrorMessage(errorMsg)}</p>
      ) : null}
    </div>
  );
}
