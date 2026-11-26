'use client';

import React, { useState } from 'react';
import { ShieldCheck, Search, CheckCircle2 } from 'lucide-react';
import CertificateCard from '@/components/CertificateCard';

type VerifiedCertificate = {
  code: string;
  recipientName: string;
  courseTitle: string;
  issuedAt: string;
  issuer: string;
};

export default function VerifyCertificatePage() {
  const [code, setCode] = useState('');
  const [certificate, setCertificate] = useState<VerifiedCertificate | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const requestedCode = code.trim();
    setCertificate(null);
    setError('');
    if (!requestedCode || requestedCode.length > 100) {
      setError('Enter a valid certificate ID.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`/api/certificates/${encodeURIComponent(requestedCode)}`, {
        cache: 'no-store',
      });
      if (response.status === 429) {
        setError('Too many verification attempts. Wait a minute before trying again.');
        return;
      }
      const result: { verified?: boolean; certificate?: VerifiedCertificate } = await response.json();
      if (!response.ok || !result.verified || !result.certificate) {
        setError(response.status === 404 ? 'No certificate found for this ID.' : 'Verification unavailable. Please try again.');
        return;
      }
      setCertificate(result.certificate);
    } catch {
      setError('Could not connect to the verification service.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 text-brand-400 text-xs font-bold uppercase tracking-wider mb-2">
          <ShieldCheck className="w-4 h-4" /> Database-backed verification
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Public Certificate Verification</h1>
        <p className="text-slate-400 text-sm mt-2">Enter a Coding Learning Point credential ID to check its official issuance record.</p>
        <form onSubmit={handleVerify} className="mt-8 flex gap-2 max-w-md mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input type="text" value={code} maxLength={100} onChange={(e) => { setCode(e.target.value); setCertificate(null); setError(''); }}
              placeholder="Enter certificate ID" aria-label="Certificate ID" required
              className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white uppercase font-mono tracking-wider focus:outline-none focus:border-brand-500" />
          </div>
          <button type="submit" disabled={loading} className="px-5 py-2.5 bg-brand-500 text-slate-950 font-bold text-xs rounded-xl hover:bg-brand-600 transition disabled:opacity-50">
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>
        {error && <p role="alert" className="text-rose-300 text-sm mt-4">{error}</p>}
      </div>
      {certificate && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center justify-center gap-2 max-w-md mx-auto">
            <CheckCircle2 className="w-4 h-4" /> Official certificate record found
          </div>
          <CertificateCard code={certificate.code} recipientName={certificate.recipientName}
            courseTitle={certificate.courseTitle} issuedAt={new Date(certificate.issuedAt).toLocaleDateString()} />
        </div>
      )}
    </div>
  );
}
