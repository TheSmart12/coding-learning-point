import React from 'react';
import { Award, ShieldCheck, Calendar } from 'lucide-react';

interface CertProps {
  code: string;
  recipientName: string;
  courseTitle: string;
  issuedAt: string;
}

export default function CertificateCard({ code, recipientName, courseTitle, issuedAt }: CertProps) {
  return (
    <div className="relative p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-2 border-brand-500/40 shadow-2xl text-center max-w-2xl mx-auto overflow-hidden">
      {/* Decorative Gold Ribbon Accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-center gap-2 mb-4">
        <Award className="w-12 h-12 text-brand-400" />
      </div>

      <span className="text-xs uppercase tracking-widest text-brand-400 font-bold">
        Coding Learning Point
      </span>
      <h2 className="text-2xl font-extrabold text-white mt-1 mb-6">
        Certificate of Programme Completion
      </h2>

      <p className="text-xs text-slate-400 uppercase tracking-wider">This officially certifies that</p>
      <h3 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-cyan-400 my-2">
        {recipientName}
      </h3>

      <p className="text-sm text-slate-300 max-w-lg mx-auto mb-6">
        Has completed the published programme lessons and passed their associated knowledge assessments for:
      </p>

      <div className="inline-block px-4 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-brand-300 font-semibold text-sm mb-6">
        {courseTitle}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 pt-6 border-t border-slate-800/80 gap-3">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-slate-500" />
          <span>Issued: {issuedAt}</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-brand-400 bg-brand-500/10 px-3 py-1 rounded-md border border-brand-500/20">
          <ShieldCheck className="w-4 h-4" />
          <span>ID: {code}</span>
        </div>
      </div>
    </div>
  );
}

