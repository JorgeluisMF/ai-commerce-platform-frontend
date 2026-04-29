import { useEffect, type ReactNode } from 'react';

import { useThemeStore } from '@/store/themeStore';

export function ThemeSync({ children }: { children: ReactNode }) {
  const mode = useThemeStore((s) => s.mode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);

  return children;
}
