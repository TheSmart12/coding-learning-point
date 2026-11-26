import React from 'react';
import Link from 'next/link';
import { Terminal } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/80 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
                <Terminal className="w-4 h-4 text-slate-950 font-bold" />
              </div>
              <span className="font-extrabold text-lg text-white">CodingLearningPoint</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Study full-stack development, practice in the code playground, and build projects for your portfolio.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Learn</h2>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/courses" className="hover:text-brand-500 transition">Courses</Link></li>
              <li><Link href="/learn/paths" className="hover:text-brand-500 transition">Learning paths</Link></li>
              <li><Link href="/roadmaps" className="hover:text-brand-500 transition">Career roadmaps</Link></li>
              <li><Link href="/tutorials" className="hover:text-brand-500 transition">Tutorials</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Resources</h2>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/playground" className="hover:text-brand-500 transition">Code Playground</Link></li>
              <li><Link href="/projects" className="hover:text-brand-500 transition">Portfolio projects</Link></li>
              <li><Link href="/books" className="hover:text-brand-500 transition">Books</Link></li>
              <li><Link href="/quizzes" className="hover:text-brand-500 transition">Practice quizzes</Link></li>
              <li><Link href="/verify-certificate" className="hover:text-brand-500 transition">Verify a certificate</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Coding Learning Point. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
