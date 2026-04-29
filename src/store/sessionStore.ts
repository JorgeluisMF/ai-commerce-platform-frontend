import { create } from 'zustand';

import type { UserPublic } from '@/shared/types/api';

export const REFRESH_STORAGE_KEY = 'ai_commerce_refresh_token';

type SessionState = {
  accessToken: string | null;
  user: UserPublic | null;
  setAuth: (payload: {
    access_token: string;
    refresh_token?: string | null;
    user?: UserPublic | null;
  }) => void;
  setUser: (user: UserPublic | null) => void;
  clearAuth: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  accessToken: null,
  user: null,
  setAuth: (payload) => {
    if (payload.refresh_token) {
      sessionStorage.setItem(REFRESH_STORAGE_KEY, payload.refresh_token);
    }
    set({
      accessToken: payload.access_token,
      user: payload.user ?? null,
    });
  },
  setUser: (user) => set({ user }),
  clearAuth: () => {
    sessionStorage.removeItem(REFRESH_STORAGE_KEY);
    set({ accessToken: null, user: null });
  },
}));

export function getRefreshTokenFromStorage(): string | null {
  return sessionStorage.getItem(REFRESH_STORAGE_KEY);
}
