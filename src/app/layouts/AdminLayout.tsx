import { useState, type CSSProperties } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';

import { FloatingAssistant } from '@/features/rag/components/FloatingAssistant';
import { logout as apiLogout } from '@/services/auth.service';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';
import { getRefreshTokenFromStorage, useSessionStore } from '@/store/sessionStore';
import { useThemeStore } from '@/store/themeStore';

const adminLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
  }`;

export function AdminLayout() {
  const user = useSessionStore((s) => s.user);
  const clearAuth = useSessionStore((s) => s.clearAuth);
  const toggleTheme = useThemeStore((s) => s.toggle);
  const { show } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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

  const sidebarWidthClass = sidebarCollapsed ? 'lg:w-20' : 'lg:w-72';
  const layoutStyle = { '--sidebar-width': sidebarCollapsed ? '5rem' : '18rem' } as CSSProperties;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {mobileMenuOpen ? (
        <button
          type="button"
          aria-label="Close admin menu"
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
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-indigo-500 dark:text-indigo-300">Admin</p>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">AI Commerce</p>
            </div>
          ) : (
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">ADM</p>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            className="hidden rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 lg:inline-flex"
            aria-label={sidebarCollapsed ? 'Expandir sidebar admin' : 'Colapsar sidebar admin'}
          >
            <ChevronDoubleIcon collapsed={sidebarCollapsed} />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 lg:hidden"
            aria-label="Close admin sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
              AD
            </div>
            {!sidebarCollapsed ? (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {user?.full_name ?? 'Administrador'}
                </p>
                <p className="truncate text-xs text-zinc-500">{user?.email}</p>
              </div>
            ) : null}
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          <NavLink to="/admin" end className={adminLinkClass} onClick={() => setMobileMenuOpen(false)}>
            <DashboardIcon />
            {!sidebarCollapsed ? 'Dashboard' : null}
          </NavLink>
          <NavLink to="/admin/products" className={adminLinkClass} onClick={() => setMobileMenuOpen(false)}>
            <BoxIcon />
            {!sidebarCollapsed ? 'Products' : null}
          </NavLink>
          <NavLink to="/admin/orders" className={adminLinkClass} onClick={() => setMobileMenuOpen(false)}>
            <OrdersIcon />
            {!sidebarCollapsed ? 'Orderes' : null}
          </NavLink>
        </nav>

        <div className="space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
          <Link to="/products" className="block" onClick={() => setMobileMenuOpen(false)}>
            <Button type="button" variant="secondary" className="w-full justify-center">
              {sidebarCollapsed ? 'Cliente' : 'Ir al panel customer'}
            </Button>
          </Link>
          <Button type="button" variant="ghost" className="w-full justify-center" onClick={() => void onLogout()}>
            {sidebarCollapsed ? 'Salir' : 'Sign out'}
          </Button>
        </div>
      </aside>

      <div
        style={layoutStyle}
        className="transition-[margin,width] duration-200 lg:ml-[var(--sidebar-width)] lg:w-[calc(100%-var(--sidebar-width))]"
      >
        <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
          <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 lg:hidden"
                aria-label="Abrir sidebar admin"
              >
                <MenuIcon />
              </button>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Admin back office</p>
            </div>
            <button
              type="button"
              onClick={() => toggleTheme()}
              className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              aria-label="Cambiar tema"
            >
              <ThemeIcon />
            </button>
          </div>
        </header>

        <main className="w-full px-4 py-6 sm:px-6 lg:px-8">
          <Card className="border-dashed p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Admin area</p>
            <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
              Manage catalog and operations without mixing the customer experience.
            </p>
          </Card>
          <div className="mt-6">
            <Outlet />
          </div>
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

function DashboardIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4h7v7H4V4zm9 0h7v4h-7V4zM4 13h4v7H4v-7zm6 3h10v4H10v-4z" />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3l8 4-8 4-8-4 8-4zm8 4v10l-8 4-8-4V7m8 4v10" />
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
