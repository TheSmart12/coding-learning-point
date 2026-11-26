import React from 'react';
import PlaygroundEditor from '@/components/PlaygroundEditor';
import { Terminal, Lightbulb } from 'lucide-react';

export default function PlaygroundPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Terminal className="w-4 h-4" /> Live Execution Sandbox
          </div>
          <h1 className="text-3xl font-extrabold text-white">In-Browser Code Playground</h1>
          <p className="text-slate-400 text-sm mt-1">
            Build, test, and preview HTML5, CSS3, and modern JavaScript code in real-time. Zero local server installation required.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl flex items-center gap-3 text-xs text-slate-300">
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Select any sample challenge from the dropdown to load template code!</span>
        </div>
      </div>

      <PlaygroundEditor />
    </div>
  );
}

