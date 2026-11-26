'use client';

import { useState, type FormEvent } from 'react';

type Account = {
  email: string;
  isSuspended: boolean;
  subscription: { expiresAt: string; revokedAt: string | null; active: boolean } | null;
};

const field = 'w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-white';
const button = 'rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800 disabled:opacity-50';
const formatUtcDate = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' });

export default function BookSubscriptionForm() {
  const [email, setEmail] = useState('');
  const [expiresOn, setExpiresOn] = useState('');
  const [account, setAccount] = useState<Account | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function submit(action: 'lookup' | 'grant' | 'revoke') {
    setPending(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/admin/book-subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, email, expiresOn }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'The request could not be completed.');
        return;
      }
      setAccount(data);
      if (action === 'grant') setMessage('Subscription saved.');
      if (action === 'revoke') setMessage('Subscription revoked.');
    } catch {
      setError('Book subscriptions are temporarily unavailable. Please try again.');
    } finally {
      setPending(false);
    }
  }

  function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit('lookup');
  }

  return (
    <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-5" aria-busy={pending}>
      <form className="space-y-3" onSubmit={lookup}>
        <label className="block text-sm font-medium text-slate-200" htmlFor="subscription-email">Account email</label>
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <input id="subscription-email" type="email" maxLength={254} required disabled={pending} value={email} className={field} onChange={event => {
            setEmail(event.target.value);
            setAccount(null);
            setExpiresOn('');
            setError('');
            setMessage('');
          }} />
          <button type="submit" className={`${button} shrink-0`} disabled={pending}>Look up account</button>
        </div>
      </form>
      {account && (
        <form className="space-y-3 border-t border-slate-800 pt-4" onSubmit={event => { event.preventDefault(); void submit('grant'); }}>
          <h2 className="font-semibold text-white">{account.email}</h2>
          {account.isSuspended && <p className="text-sm text-amber-200">Account suspended. Access is blocked.</p>}
          <p className="text-sm text-slate-300">
            {account.subscription?.revokedAt ? 'Subscription revoked.' : account.subscription ? (
              <>{account.subscription.active ? 'Active until' : 'Subscription end'} {formatUtcDate.format(new Date(account.subscription.expiresAt))} UTC.</>
            ) : 'No subscription on record.'}
          </p>
          <label className="block text-sm font-medium text-slate-200" htmlFor="subscription-expiry">Access through (UTC date)</label>
          <input id="subscription-expiry" type="date" min={new Date().toISOString().slice(0, 10)} max="9999-12-30" required disabled={pending || account.isSuspended} value={expiresOn} onChange={event => setExpiresOn(event.target.value)} className={field} />
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={button} disabled={pending || account.isSuspended}>Save subscription</button>
            {account.subscription && !account.subscription.revokedAt && (
              <button type="button" className={button} disabled={pending} onClick={() => void submit('revoke')}>Revoke access</button>
            )}
          </div>
        </form>
      )}
      {pending && <p role="status" className="text-sm text-slate-300">Working…</p>}
      {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
      {message && <p role="status" className="text-sm text-emerald-200">{message}</p>}
    </div>
  );
}
