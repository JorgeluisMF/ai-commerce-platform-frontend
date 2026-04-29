import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';

import { fetchMe, login, register } from '@/services/auth.service';
import { useSessionStore } from '@/store/sessionStore';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { useToast } from '@/shared/ui/Toast';
import { getApiErrorMessage } from '@/shared/utils/errors';

export function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useSessionStore((s) => s.setAuth);
  const { show } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordScore =
    Number(password.length >= 8) +
    Number(/[A-Z]/.test(password)) +
    Number(/[0-9]/.test(password)) +
    Number(/[^A-Za-z0-9]/.test(password));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      show('Password must be at least 8 characters.', 'error');
      return;
    }
    if (fullName.trim().length < 2) {
      show('Please enter your full name.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      show('Passwords do not match.', 'error');
      return;
    }
    setLoading(true);
    try {
      await register(email, password, fullName.trim());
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
      show('Account created');
      navigate('/products', { replace: true });
    } catch (err) {
      show(getApiErrorMessage(err, 'Could not register'), 'error');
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
            <h2 className="text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">Create your account and start shopping.</h2>
            <p className="mt-3 text-sm text-[var(--color-text-secondary)]">Save favorites, track orders, and complete checkout in fewer steps.</p>
          </div>
          <p className="text-xs uppercase tracking-wide text-[var(--color-text-muted)]">Customer Onboarding</p>
        </aside>
        <motion.section
          className="flex items-center justify-center px-4 py-10 sm:px-6 lg:col-span-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="w-full max-w-sm">
            <p className="text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">AI Commerce</p>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">Create your account</h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Complete your details to get started</p>
            <form className="mt-6 space-y-4" onSubmit={(e) => void onSubmit(e)}>
              <Input
                id="fullName"
                label="Full name"
                autoComplete="name"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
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
                label="Password (min. 8)"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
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
              <div className="grid grid-cols-4 gap-1.5" aria-label="Password strength">
                {Array.from({ length: 4 }).map((_, index) => (
                  <span
                    key={index}
                    className={`h-1.5 rounded-full ${
                      index < passwordScore
                        ? passwordScore <= 1
                          ? 'bg-red-500'
                          : passwordScore <= 2
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        : 'bg-[var(--color-surface-tertiary)]'
                    }`}
                  />
                ))}
              </div>
              <Input
                id="confirm-password"
                label="Confirm password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={confirmPassword && confirmPassword !== password ? 'Passwords do not match.' : undefined}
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
              <Button type="submit" size="lg" className="w-full" loading={loading}>
                Sign up
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-[var(--color-text-secondary)]">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-[var(--color-accent)] hover:underline">
                Sign in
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
