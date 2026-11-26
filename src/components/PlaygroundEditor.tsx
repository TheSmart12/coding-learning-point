'use client';

import { useState } from 'react';
import { Play, Copy, Check, Terminal } from 'lucide-react';
import { PLAYGROUND_CHALLENGES } from '@/lib/data';

function buildPreviewDocument(html: string, css: string, js: string) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>${css}</style>
      </head>
      <body>
        ${html}
        <script>
          try {
            ${js}
          } catch (err) {
            console.error(err);
          }
        </script>
      </body>
    </html>
  `;
}
export default function PlaygroundEditor() {
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [html, setHtml] = useState(PLAYGROUND_CHALLENGES[0].html);
  const [css, setCss] = useState(PLAYGROUND_CHALLENGES[0].css);
  const [js, setJs] = useState(PLAYGROUND_CHALLENGES[0].js);
  const [srcDoc, setSrcDoc] = useState(() => buildPreviewDocument(PLAYGROUND_CHALLENGES[0].html, PLAYGROUND_CHALLENGES[0].css, PLAYGROUND_CHALLENGES[0].js));
  const [copied, setCopied] = useState(false);

  const runCode = () => {
    setSrcDoc(buildPreviewDocument(html, css, js));
  };

  const loadChallenge = (ch: typeof PLAYGROUND_CHALLENGES[0]) => {
    setHtml(ch.html);
    setCss(ch.css);
    setJs(ch.js);
    setSrcDoc(buildPreviewDocument(ch.html, ch.css, ch.js));
  };

  const copyCode = () => {
    const text = `/* HTML */\n${html}\n\n/* CSS */\n${css}\n\n/* JS */\n${js}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Top Toolbar */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-brand-500" />
          <span className="font-bold text-sm text-white">Coding Learning Point In-Browser Web Sandbox</span>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono hidden sm:inline">HTML5 • CSS3 • ES6</span>
        </div>

        {/* Challenge Dropdown */}
        <div className="flex items-center gap-2">
          <select
            onChange={(e) => {
              const ch = PLAYGROUND_CHALLENGES.find((c) => c.id === e.target.value);
              if (ch) loadChallenge(ch);
            }}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
          >
            {PLAYGROUND_CHALLENGES.map((ch) => (
              <option key={ch.id} value={ch.id}>{ch.title}</option>
            ))}
          </select>

          <button
            onClick={copyCode}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 border border-slate-700"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-brand-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={runCode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-slate-950 font-bold text-xs shadow-md shadow-brand-500/20"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950" />
            <span>Run Code</span>
          </button>
        </div>
      </div>

      {/* Editor & Preview Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 h-[550px]">
        {/* Left: Code Editor Tabs */}
        <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/60">
          <div className="flex items-center bg-slate-950/80 px-2 border-b border-slate-800">
            <button
              onClick={() => setActiveTab('html')}
              className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
                activeTab === 'html'
                  ? 'border-brand-500 text-brand-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              index.html
            </button>
            <button
              onClick={() => setActiveTab('css')}
              className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
                activeTab === 'css'
                  ? 'border-cyan-500 text-cyan-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              style.css
            </button>
            <button
              onClick={() => setActiveTab('js')}
              className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
                activeTab === 'js'
                  ? 'border-amber-500 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              script.js
            </button>
          </div>

          <div className="flex-1 p-2">
            {activeTab === 'html' && (
              <textarea
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                className="w-full h-full bg-slate-950/70 text-slate-100 font-mono text-xs p-4 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-brand-500 leading-relaxed"
                spellCheck={false}
              />
            )}
            {activeTab === 'css' && (
              <textarea
                value={css}
                onChange={(e) => setCss(e.target.value)}
                className="w-full h-full bg-slate-950/70 text-cyan-100 font-mono text-xs p-4 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-cyan-500 leading-relaxed"
                spellCheck={false}
              />
            )}
            {activeTab === 'js' && (
              <textarea
                value={js}
                onChange={(e) => setJs(e.target.value)}
                className="w-full h-full bg-slate-950/70 text-amber-100 font-mono text-xs p-4 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-amber-500 leading-relaxed"
                spellCheck={false}
              />
            )}
          </div>
        </div>

        {/* Right: Live Sandbox iframe Preview */}
        <div className="flex flex-col bg-white">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span className="font-mono">Live Output Viewport</span>
            <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold">LIVE DOM</span>
          </div>
          <iframe
            srcDoc={srcDoc}
            title="Sandbox Output"
            sandbox="allow-scripts"
            className="w-full flex-1 border-none"
          />
        </div>
      </div>
    </div>
  );
}

