import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';

import { getWishlist } from '@/services/wishlist.service';
import { EmptyState } from '@/shared/components/EmptyState';
import { Skeleton } from '@/shared/components/Skeleton';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { resolveMediaUrl } from '@/shared/utils/media';
import { getApiErrorMessage } from '@/shared/utils/errors';
import { useSessionStore } from '@/store/sessionStore';
import { useWishlistStore } from '@/store/wishlistStore';

export function WishlistPage() {
  const navigate = useNavigate();
  const access = useSessionStore((s) => s.accessToken);
  const hydrated = useWishlistStore((s) => s.hydrated);
  const sync = useWishlistStore((s) => s.sync);
  const toggle = useWishlistStore((s) => s.toggle);
  const pendingIds = useWishlistStore((s) => s.pendingIds);
  async function handleRemove(productId: number) {
    await toggle(productId);
    await query.refetch();
  }

  useEffect(() => {
    if (access && hydrated) {
      void sync();
    }
  }, [access, hydrated, sync]);

  const query = useQuery({
    queryKey: ['wishlist'],
    queryFn: getWishlist,
    enabled: Boolean(access),
  });

  if (!access) {
    return (
      <EmptyState
        title="Sign in to view your wishlist"
        action={
          <Link to="/login?next=/wishlist">
            <Button type="button">Sign in</Button>
          </Link>
        }
      />
    );
  }

  if (query.isPending) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="overflow-hidden p-4">
            <Skeleton className="aspect-square w-full" />
          </Card>
        ))}
      </div>
    );
  }

  if (query.isError) {
    return <EmptyState title="Could not load wishlist" description={getApiErrorMessage(query.error)} />;
  }

  const items = query.data ?? [];
  if (items.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        description="Save products with the heart button to review them later."
        action={
          <Link to="/products">
            <Button type="button">Explore catalog</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">My wishlist</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((product) => (
          <Card key={product.id} className="overflow-hidden">
            <button
              type="button"
              className="block w-full text-left"
              onClick={() => navigate(`/products/${product.id}`)}
            >
              {product.images[0] ? (
                <img src={resolveMediaUrl(product.images[0])} alt={product.name} className="aspect-square w-full object-cover" />
              ) : (
                <div className="flex aspect-square items-center justify-center text-xs text-zinc-400">No image</div>
              )}
            </button>
            <div className="space-y-2 p-4">
              <h2 className="font-medium text-zinc-900 dark:text-zinc-100">{product.name}</h2>
              <p className="text-sm text-zinc-500">{product.price}</p>
              <Button
                type="button"
                variant="ghost"
                disabled={pendingIds.includes(product.id)}
                onClick={() => void handleRemove(product.id)}
              >
                Remove from wishlist
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
