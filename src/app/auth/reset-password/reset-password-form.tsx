'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,100}$/;

export default function ResetPasswordForm() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const submittingRef = useRef(false);
  const tokenReadRef = useRef(false);
  const displayedError =
    error ||
    (token !== null && !TOKEN_PATTERN.test(token)
      ? 'Reset link is missing or invalid. Please request a new link.'
      : '');

  useEffect(() => {
    if (tokenReadRef.current) return;
    tokenReadRef.current = true;

    const fragment = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : '';

    const candidate = new URLSearchParams(fragment).get('token') ?? '';

    // Remove the sensitive fragment from browser history immediately.
    window.history.replaceState(window.history.state, '', window.location.pathname);

    setToken(candidate);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!token || !TOKEN_PATTERN.test(token)) {
      setError('Reset link is missing or invalid. Request a new link.');
      return;
    }

    if (password.length < 12 || password.length > 128) {
      setError('Password must contain between 12 and 128 characters.');
      return;
    }

    if (/[\u0000-\u001f\u007f]/.test(password)) {
      setError('Password contains unsupported characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
        cache: 'no-store'
      });

      const data: unknown = await response.json().catch(() => null);
      const responseMessage =
        data && typeof data === 'object' &&
        'message' in data &&
        typeof data.message === 'string'
          ? data.message
          : 'Unable to reset password. Request a new link.';

      if (!response.ok) {
        setError(responseMessage);
        return;
      }

      setSuccess(true);
      setToken('');

      window.setTimeout(() => {
        router.replace('/auth/login');
      }, 1800);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050816] px-4 py-12 text-white">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[28rem] w-[28rem] rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[110px]" />

      <section className="relative z-10 w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.07] p-8 shadow-[0_25px_100px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:p-10">
        <div className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/70 to-transparent" />

        <Link href="/" className="text-sm font-bold tracking-wide text-blue-300 hover:text-cyan-300">
          CODINGLEARNINGPOINT
        </Link>

        <div className="mt-9 mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/20 bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-3xl shadow-lg shadow-violet-950/30">
          ðŸ”‘
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Create new password
        </h1>

        <p className="mt-3 mb-7 text-sm leading-7 text-slate-300">
          Create a strong password to secure your CodingLearningPoint account.
        </p>

        {success ? (
          <div role="status" aria-live="polite" className="rounded-2xl border border-emerald-300/20 bg-emerald-400/10 p-5 text-sm leading-7 text-emerald-200 backdrop-blur-xl">
            Password reset successful. Redirecting you to login...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-200">
                New password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                disabled={loading || success}
                minLength={12}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 12 characters"
                className="w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5 text-white shadow-inner outline-none backdrop-blur-xl transition placeholder:text-slate-500 focus:border-blue-400/60 focus:bg-blue-950/20 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-slate-200">
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                disabled={loading || success}
                minLength={12}
                maxLength={128}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter password again"
                className="w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5 text-white shadow-inner outline-none backdrop-blur-xl transition placeholder:text-slate-500 focus:border-violet-400/60 focus:bg-violet-950/20 focus:ring-4 focus:ring-violet-500/10"
              />
            </div>

            {displayedError && (
              <p role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">
                {displayedError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !token || !TOKEN_PATTERN.test(token) || success}
              className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-blue-950/40 transition duration-300 hover:-translate-y-0.5 hover:shadow-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="relative z-10">
                {loading ? 'Updating password...' : 'Reset password'}
              </span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </button>
          </form>
        )}

        <div className="mt-8 border-t border-white/10 pt-6 text-center">
          <Link href="/auth/login" className="text-sm font-medium text-slate-300 transition hover:text-white">
            â† Back to login
          </Link>
        </div>

        <p className="mt-8 text-center text-[11px] tracking-wider text-slate-500">
          ENCRYPTED PASSWORD RECOVERY
        </p>
      </section>
    </main>
  );
}


