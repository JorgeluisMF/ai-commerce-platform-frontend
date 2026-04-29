import { motion } from 'framer-motion';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { FloatingAssistant } from '@/features/rag/components/FloatingAssistant';
import { logout as apiLogout } from '@/services/auth.service';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { Button } from '@/shared/ui/Button';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';
import { getRefreshTokenFromStorage, useSessionStore } from '@/store/sessionStore';
import { useThemeStore } from '@/store/themeStore';
import { useWishlistStore } from '@/store/wishlistStore';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
  }`;

export function RootLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const access = useSessionStore((s) => s.accessToken);
  const user = useSessionStore((s) => s.user);
  const clearAuth = useSessionStore((s) => s.clearAuth);
  const toggleTheme = useThemeStore((s) => s.toggle);
  const { show } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounced(searchTerm.trim(), 350);
  const isAdmin = user?.role === 'admin';
  const isAuthModalRoute = location.pathname === '/login' || location.pathname === '/register';
  const wishlistHydrated = useWishlistStore((s) => s.hydrated);
  const syncWishlist = useWishlistStore((s) => s.sync);

  useEffect(() => {
    if (location.pathname !== '/products') return;
    const params = new URLSearchParams(location.search);
    setSearchTerm(params.get('search') ?? '');
  }, [location.pathname, location.search]);

  const initials = useMemo(() => {
    const source = user?.full_name?.trim() || user?.email || 'Invitado';
    const parts = source.split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }, [user?.email, user?.full_name]);

  async function onLogout() {
    const refresh = getRefreshTokenFromStorage();
    try {
      await apiLogout(refresh);
    } catch (e) {
      show(getApiErrorMessage(e, 'Could not sign out.'), 'error');
    } finally {
      clearAuth();
    }
  }

  useEffect(() => {
    if (location.pathname !== '/products') return;
    const params = new URLSearchParams();
    if (debouncedSearchTerm) params.set('search', debouncedSearchTerm);
    const nextPath = `/products${params.toString() ? `?${params.toString()}` : ''}`;
    const currentPath = `${location.pathname}${location.search}`;
    if (nextPath === currentPath) return;
    navigate(nextPath, { replace: true });
  }, [debouncedSearchTerm, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (access && wishlistHydrated) {
      void syncWishlist();
    }
  }, [access, wishlistHydrated, syncWishlist]);

  const sidebarWidthClass = sidebarCollapsed ? 'lg:w-20' : 'lg:w-72';
  const layoutStyle = { '--sidebar-width': sidebarCollapsed ? '5rem' : '18rem' } as CSSProperties;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {mobileMenuOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 -translate-x-full flex-col border-r border-zinc-200 bg-white transition-transform duration-200 dark:border-zinc-800 dark:bg-zinc-950 lg:translate-x-0 ${sidebarWidthClass} ${
          mobileMenuOpen ? 'translate-x-0' : ''
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
          {!sidebarCollapsed ? (
            <Link to="/products" className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-white">
              AI Commerce
            </Link>
          ) : (
            <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-white">AI</span>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            className="hidden rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 lg:inline-flex"
            aria-label={sidebarCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
          >
            <ChevronDoubleIcon collapsed={sidebarCollapsed} />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
              {initials}
            </div>
            {!sidebarCollapsed ? (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                  {access ? user?.full_name ?? 'My account' : 'Welcome'}
                </p>
                <p className="truncate text-xs text-zinc-500">{access ? user?.email : 'Sign in for faster checkout'}</p>
              </div>
            ) : null}
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          <NavLink to="/products" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
            <StoreIcon />
            {!sidebarCollapsed ? 'Catalog' : null}
          </NavLink>
          {access ? (
            <>
              <NavLink to="/cart" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                <CartIcon />
                {!sidebarCollapsed ? 'Cart' : null}
              </NavLink>
              <NavLink to="/orders" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                <OrdersIcon />
                {!sidebarCollapsed ? 'Orders' : null}
              </NavLink>
              <NavLink to="/wishlist" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                <HeartIcon />
                {!sidebarCollapsed ? 'Wishlist' : null}
              </NavLink>
            </>
          ) : null}
          {isAdmin ? (
            <NavLink to="/admin" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
              <AdminShieldIcon />
              {!sidebarCollapsed ? 'Administration' : null}
            </NavLink>
          ) : null}
        </nav>

        <div className="space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
          {access ? (
            <Button type="button" variant="ghost" className="w-full justify-center" onClick={() => void onLogout()}>
              {sidebarCollapsed ? 'Salir' : 'Sign out'}
            </Button>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block">
                <Button type="button" variant="secondary" className="w-full justify-center">
                  {sidebarCollapsed ? 'Entrar' : 'Sign in'}
                </Button>
              </Link>
            </>
          )}
        </div>
      </aside>

      <div
        style={layoutStyle}
        className="transition-[margin,width] duration-200 lg:ml-[var(--sidebar-width)] lg:w-[calc(100%-var(--sidebar-width))]"
      >
        <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
          <div className="flex h-16 w-full items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 lg:hidden"
              aria-label="Abrir sidebar"
            >
              <MenuIcon />
            </button>
            <div className="flex flex-1 items-center gap-2">
              <label htmlFor="global-search" className="sr-only">
                Search products
              </label>
              <input
                id="global-search"
                type="search"
                placeholder="Search products, brands, or categories"
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none ring-indigo-500 placeholder:text-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleTheme()}
                className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                aria-label="Cambiar tema"
              >
                <ThemeIcon />
              </button>
              <Link to={access ? '/cart' : '/login'}>
                <Button type="button" variant="ghost" className="!px-2 text-sm">
                  <CartIcon />
                  <span className="hidden sm:inline">Cart</span>
                </Button>
              </Link>
              <Link to={access ? '/wishlist' : '/login'}>
                <Button type="button" variant="ghost" className="!px-2 text-sm">
                  <HeartIcon />
                  <span className="hidden sm:inline">Wishlist</span>
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="w-full px-4 py-8 sm:px-6 lg:px-8">
          {isAuthModalRoute ? (
            <Outlet />
          ) : (
            /*
              Do not wrap <Outlet /> in AnimatePresence mode="wait": it races with React Router
              and can leave a blank screen until full reload. Fade-in only on pathname change.
            */
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Outlet />
            </motion.div>
          )}
        </main>
      </div>

      <FloatingAssistant />
    </div>
  );
}

function MenuIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function ChevronDoubleIcon({ collapsed }: { collapsed: boolean }) {
  return collapsed ? (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function StoreIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 8h16l-1 11H5L4 8zm3-3h10l1 3H6l1-3z"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3 3h2l.4 2m0 0L7 13h10l2-8H5.4zM7 13l-1 5h13M9 20a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z"
      />
    </svg>
  );
}

function OrdersIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h11M9 12h11M9 17h11M5 7h.01M5 12h.01M5 17h.01" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 20s-7-4.35-9-8.5C1.3 7.8 3.7 4 7.5 4c2.1 0 3.3 1.1 4.5 2.6C13.2 5.1 14.4 4 16.5 4 20.3 4 22.7 7.8 21 11.5 19 15.65 12 20 12 20z"
      />
    </svg>
  );
}

function ThemeIcon() {
  const mode = useThemeStore((s) => s.mode);
  return mode === 'dark' ? (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
      />
    </svg>
  );
}

function AdminShieldIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 3l7 3v6c0 5-3.5 7.5-7 9-3.5-1.5-7-4-7-9V6l7-3zm0 5v8m-3-4h6"
      />
    </svg>
  );
}
