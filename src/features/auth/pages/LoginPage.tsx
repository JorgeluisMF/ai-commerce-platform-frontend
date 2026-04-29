import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';

import { login, fetchMe } from '@/services/auth.service';
import { useSessionStore } from '@/store/sessionStore';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const setAuth = useSessionStore((s) => s.setAuth);
  const { show } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const tokens = await login(email, password);
      setAuth({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
      });
      const me = await fetchMe();
      setAuth({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        user: me,
      });
      show('Signed in');
      const fallbackRoute = me.role === 'admin' ? '/admin' : '/products';
      const next = params.get('next') || fallbackRoute;
      navigate(next, { replace: true });
    } catch (err) {
      show(getApiErrorMessage(err, 'Could not sign in'), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="grid min-h-[calc(100vh-8rem)] lg:grid-cols-5">
        <aside className="relative hidden bg-[var(--color-surface-secondary)] p-8 lg:col-span-2 lg:flex lg:flex-col lg:justify-between">
          <div className="text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">AI Commerce</div>
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">Manage your shopping with a premium experience.</h2>
            <p className="mt-3 text-sm text-[var(--color-text-secondary)]">Explore, save, and buy in seconds with a smooth flow.</p>
          </div>
          <p className="text-xs uppercase tracking-wide text-[var(--color-text-muted)]">Ecommerce Experience</p>
        </aside>
        <motion.section
          className="flex items-center justify-center px-4 py-10 sm:px-6 lg:col-span-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="w-full max-w-sm">
            <p className="text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">AI Commerce</p>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">Welcome back</h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Enter your details to continue</p>
            <form className="mt-6 space-y-4" onSubmit={(e) => void onSubmit(e)}>
              <Input
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rightIcon={
                  <button
                    type="button"
                    className="inline-flex h-11 w-11 items-center justify-center text-[var(--color-text-secondary)]"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                }
              />
              <div className="text-right">
                <Link to="/register" className="text-xs font-medium text-[var(--color-accent)] hover:underline">
                  Forgot your password?
                </Link>
              </div>
              <Button type="submit" size="lg" className="w-full" loading={loading}>
                Ingresar
              </Button>
            </form>
            <div className="mt-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-[var(--color-border)]" />
              <span className="text-xs uppercase tracking-wide text-[var(--color-text-muted)]">o</span>
              <span className="h-px flex-1 bg-[var(--color-border)]" />
            </div>
            <p className="mt-5 text-center text-sm text-[var(--color-text-secondary)]">
              If you do not have an account,{' '}
              <Link to="/register" className="font-medium text-[var(--color-accent)] hover:underline">
                sign up
              </Link>
            </p>
          </div>
        </motion.section>
      </div>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12 18 18.75 12 18.75 2.25 12 2.25 12Z"
      />
      <circle cx="12" cy="12" r="3" strokeWidth={1.75} />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M3 3l18 18M10.58 10.58A3 3 0 0012 15a3 3 0 002.42-4.42M9.88 5.08A10.94 10.94 0 0112 4.88c6 0 9.75 7.12 9.75 7.12a17.94 17.94 0 01-4.09 4.93M6.61 6.61A17.1 17.1 0 002.25 12S6 18.75 12 18.75c1.76 0 3.3-.58 4.63-1.39"
      />
    </svg>
  );
}
