import { useEffect, useState, type ReactNode } from 'react';

import { fetchMe } from '@/services/auth.service';
import { bareApi } from '@/services/api';
import {
  getRefreshTokenFromStorage,
  useSessionStore,
} from '@/store/sessionStore';
import type { TokenResponse } from '@/shared/types/api';
import { Loader } from '@/shared/ui/Loader';

export function AuthBootstrap({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const refresh = getRefreshTokenFromStorage();
      if (!refresh) {
        setReady(true);
        return;
      }

      try {
        const { data } = await bareApi.post<TokenResponse>('/auth/refresh', {
          refresh_token: refresh,
        });
        if (cancelled) return;
        useSessionStore.getState().setAuth({
          access_token: data.access_token,
          refresh_token: data.refresh_token ?? refresh,
        });
        const me = await fetchMe();
        if (cancelled) return;
        useSessionStore.getState().setAuth({
          access_token: data.access_token,
          refresh_token: data.refresh_token ?? refresh,
          user: me,
        });
      } catch {
        if (!cancelled) useSessionStore.getState().clearAuth();
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <Loader />
      </div>
    );
  }

  return children;
}
