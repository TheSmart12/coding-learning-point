'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Terminal, ArrowRight, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';

function getDefaultDestination(role: UserRole): string {
  if (role === 'ADMIN') return '/admin';
  if (role === 'INSTRUCTOR') return '/instructor';
  return '/dashboard';
}

function getSafeDestination(candidate: string | null, role: UserRole): string {
  const fallback = getDefaultDestination(role);

  if (!candidate || !candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) {
    return fallback;
  }

  try {
    const url = new URL(candidate, window.location.origin);

    if (url.origin !== window.location.origin) return fallback;

    const path = url.pathname;

    const isDashboard = path === '/dashboard' || path.startsWith('/dashboard/');
    const isInstructor = path === '/instructor' || path.startsWith('/instructor/');
    const isAdmin = path === '/admin' || path.startsWith('/admin/');
    const isBookChapter = /^\/books\/[a-z0-9-]+\/[a-z0-9-]+$/.test(path);
    const isUniversityPath = path === '/university' || /^\/university\/learn\/[a-z0-9-]+$/.test(path);

    const allowed =
      isDashboard || isBookChapter || isUniversityPath ||
      (role === 'INSTRUCTOR' && isInstructor) ||
      (role === 'ADMIN' && (isInstructor || isAdmin));

    if (!allowed) return fallback;

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setNotification(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Unable to sign in.');
      }

      const role = data.user?.role as UserRole;

      if (!['ADMIN', 'INSTRUCTOR', 'STUDENT'].includes(role)) {
        throw new Error('Your account has an unsupported role.');
      }

      const requestedPath = new URLSearchParams(window.location.search).get('next');
      const destination = getSafeDestination(requestedPath, role);

      router.replace(destination);
      router.refresh();
    } catch (error) {
      setNotification(
        error instanceof Error ? error.message : 'Unable to sign in.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="clp-auth-login min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="clp-auth-card clp-glass w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-500 to-cyan-500 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-brand-500/20">
            <Terminal className="w-6 h-6 text-slate-950 font-bold" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Coding Learning Point
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Secure sign-in to your learning workspace
          </p>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-800 w-full"></div>
          <span className="bg-slate-900 px-3 text-[10px] uppercase font-mono tracking-wider text-slate-500">
            Or email login
          </span>
        </div>

        {notification && (
          <div
            role="alert"
            className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 font-mono"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="text-xs font-semibold text-slate-300"
              >
                Password
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-[11px] text-brand-400 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              maxLength={200}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 font-mono"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-brand-500 to-cyan-500 hover:from-brand-600 hover:to-cyan-600 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-brand-500/20 transition flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-800 text-center text-xs text-slate-400 flex items-center justify-between">
          <span>New to Coding Learning Point?</span>
          <Link
            href="/auth/register"
            className="text-brand-400 hover:underline font-semibold"
          >
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
