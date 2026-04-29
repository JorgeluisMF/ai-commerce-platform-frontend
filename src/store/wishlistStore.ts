import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { addToWishlist, getWishlist, removeFromWishlist } from '@/services/wishlist.service';

type WishlistState = {
  productIds: number[];
  pendingIds: number[];
  hydrated: boolean;
  setHydrated: () => void;
  sync: () => Promise<void>;
  isWishlisted: (productId: number) => boolean;
  toggle: (productId: number) => Promise<void>;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      pendingIds: [],
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      async sync() {
        const items = await getWishlist();
        set({ productIds: items.map((item) => item.id) });
      },
      isWishlisted(productId) {
        return get().productIds.includes(productId);
      },
      async toggle(productId) {
        const state = get();
        if (state.pendingIds.includes(productId)) return;
        const exists = state.productIds.includes(productId);
        const previous = state.productIds;
        set({
          productIds: exists
            ? state.productIds.filter((id) => id !== productId)
            : [...state.productIds, productId],
          pendingIds: [...state.pendingIds, productId],
        });
        try {
          const items = exists ? await removeFromWishlist(productId) : await addToWishlist(productId);
          set({ productIds: items.map((item) => item.id) });
        } catch {
          set({ productIds: previous });
          throw new Error('wishlist_toggle_failed');
        } finally {
          set({ pendingIds: get().pendingIds.filter((id) => id !== productId) });
        }
      },
    }),
    {
      name: 'ai-commerce-wishlist',
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
