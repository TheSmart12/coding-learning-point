'use client';

import { useState } from 'react';
import Link from 'next/link';

type CertificateResponse = {
  error?: string;
  status?: string;
  certificate?: { code?: string };
  required?: number;
  completed?: number;
  passed?: number;
};

type RequestStatus =
  | { kind: 'idle' | 'submitting' | 'sign-in' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; code: string };

export default function CertificateRequest() {
  const [status, setStatus] = useState<RequestStatus>({ kind: 'idle' });

  async function requestCertificate() {
    setStatus({ kind: 'submitting' });
    try {
      const response = await fetch('/api/certificates', { method: 'POST' });
      if (response.status === 401) {
        setStatus({ kind: 'sign-in' });
        return;
      }

      const result: CertificateResponse = await response.json();
      const code = result.certificate?.code;
      if (response.ok && code) {
        setStatus({ kind: 'ready', code });
        return;
      }
      if (result.status === 'incomplete' && typeof result.completed === 'number'
        && typeof result.passed === 'number' && typeof result.required === 'number') {
        setStatus({
          kind: 'error',
          message: `${result.completed} of ${result.required} lessons completed. ${result.passed} of ${result.required} knowledge checks passed.`,
        });
        return;
      }
      setStatus({ kind: 'error', message: result.error ?? 'Could not request the certificate. Try again.' });
    } catch {
      setStatus({ kind: 'error', message: 'Could not request the certificate. Try again.' });
    }
  }

  return (
    <div className="mt-4">
      {status.kind === 'sign-in' ? (
        <Link href="/auth/login?next=%2Funiversity%23certificate" className="inline-flex min-h-11 items-center rounded-lg border border-[var(--clp-line)] px-3 text-sm font-semibold hover:bg-[var(--clp-panel-strong)]">
          Sign in to request a certificate
        </Link>
      ) : status.kind !== 'ready' && (
        <button type="button" onClick={requestCertificate} disabled={status.kind === 'submitting'} className="min-h-11 rounded-lg border border-[var(--clp-line)] px-3 text-sm font-semibold hover:bg-[var(--clp-panel-strong)] disabled:opacity-60">
          {status.kind === 'submitting' ? 'Checking eligibility…' : 'Request certificate'}
        </button>
      )}
      <div role="status" className="text-sm text-[var(--clp-muted)]">
        {status.kind === 'error' && <p className="mt-3 leading-6">{status.message}</p>}
        {status.kind === 'sign-in' && <span className="sr-only">Sign in to request a certificate.</span>}
        {status.kind === 'ready' && (
          <div className="space-y-2">
            <p className="font-semibold text-[var(--clp-text)]">Your certificate is available.</p>
            <p>Certificate ID <code className="break-all text-[var(--clp-text)]">{status.code}</code></p>
            <Link href="/verify-certificate" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Open public verification</Link>
          </div>
        )}
      </div>
    </div>
  );
}
