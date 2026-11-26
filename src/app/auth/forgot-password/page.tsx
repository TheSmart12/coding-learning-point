'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const submittingRef = useRef(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
        cache: 'no-store'
      });

      const data: unknown = await response.json().catch(() => null);
      const responseMessage =
        data && typeof data === 'object' &&
        'message' in data &&
        typeof data.message === 'string'
          ? data.message
          : 'Unable to process your request.';

      if (!response.ok) {
        setError(responseMessage);
        return;
      }

      setSubmitted(true);
      setMessage(responseMessage === 'Unable to process your request.'
        ? 'If an account exists, reset instructions will be sent.'
        : responseMessage);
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
        <div className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/70 to-transparent" />

        <Link href="/" className="text-sm font-bold tracking-wide text-blue-300 hover:text-cyan-300">
          CODINGLEARNINGPOINT
        </Link>

        <div className="mt-9 mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-300/20 bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-3xl shadow-lg shadow-blue-950/30">
          🔐
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Forgot password?
        </h1>

        <p className="mt-3 text-sm leading-7 text-slate-300">
          No worries. Enter your registered email and we will send you a secure password reset link.
        </p>

        {submitted ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-7 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 p-5 text-sm leading-7 text-emerald-200 backdrop-blur-xl"
          >
            <div className="mb-2 text-lg font-semibold">Request received</div>
            {message}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-200">
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5 text-white shadow-inner shadow-black/10 outline-none backdrop-blur-xl transition placeholder:text-slate-500 focus:border-blue-400/60 focus:bg-blue-950/20 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-blue-950/40 transition duration-300 hover:-translate-y-0.5 hover:shadow-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="relative z-10">
                {loading ? 'Sending request...' : 'Send reset instructions'}
              </span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </button>
          </form>
        )}

        <div className="mt-8 border-t border-white/10 pt-6 text-center">
          <Link href="/auth/login" className="text-sm font-medium text-slate-300 transition hover:text-white">
            ← Back to login
          </Link>
        </div>

        <p className="mt-8 text-center text-[11px] tracking-wider text-slate-500">
          SECURE ACCOUNT RECOVERY
        </p>
      </section>
    </main>
  );
}
