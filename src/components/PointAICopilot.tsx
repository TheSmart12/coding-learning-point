'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CircleHelp, Send, X } from 'lucide-react';
import { requestJson } from '@/lib/client-request';

type TopicAnswer = { reply: string; resource?: { href: string; label: string } };

const topics = [
  { label: 'Server Components', question: 'What are React Server Components?' },
  { label: 'Application security', question: 'How do authentication and authorization differ?' },
  { label: 'Certificates', question: 'How do I earn a certificate?' },
  { label: 'Portfolio projects', question: 'How do I choose a project?' },
];

export default function PointAICopilot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [answer, setAnswer] = useState<(TopicAnswer & { question: string }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const toggle = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    toggle.current?.focus();
  }

  async function ask(question: string) {
    setLoading(true);
    setError('');
    try {
      const nextAnswer = await requestJson<TopicAnswer>('/api/ai/chat', 'Learning help is temporarily unavailable.', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question.trim() }),
      });
      setAnswer({ ...nextAnswer, question: question.trim() });
      setInput('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Learning help is temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (input.trim() && !loading) void ask(input);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button ref={toggle} type="button" aria-label="Learning help" aria-expanded={open} aria-controls="clp-learning-help"
        onClick={() => open ? close() : setOpen(true)}
        className="clp-help-toggle flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border px-3 text-sm font-semibold shadow-lg sm:px-4">
        <CircleHelp size={18} aria-hidden="true" /> <span className="hidden sm:inline">Learning help</span>
      </button>
      <section id="clp-learning-help" aria-labelledby="clp-learning-help-title" hidden={!open}
        onKeyDown={event => { if (event.key === 'Escape') close(); }}
        className="absolute bottom-full right-0 mb-3 w-[min(25rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <h2 id="clp-learning-help-title" className="font-semibold">Learning help</h2>
          <button type="button" aria-label="Close learning help" onClick={close} className="rounded-lg p-2 hover:bg-slate-800"><X size={18} /></button>
        </div>
        <div className="max-h-[min(26rem,calc(100dvh-8rem))] space-y-4 overflow-y-auto p-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Help topics">
            {topics.map(topic => (
              <button key={topic.label} type="button" disabled={loading} onClick={() => void ask(topic.question)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-800 disabled:opacity-60">{topic.label}</button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-2">
            <label htmlFor="clp-help-question" className="block text-sm text-slate-300">Ask about one of these topics</label>
            <div className="flex gap-2">
              <input ref={inputRef} id="clp-help-question" maxLength={4000} value={input} onChange={event => setInput(event.target.value)}
                disabled={loading} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
              <button type="submit" disabled={loading || !input.trim()} aria-label="Get help with this question"
                className="rounded-lg bg-brand-400 px-3 py-2 text-slate-950 disabled:opacity-60"><Send size={16} /></button>
            </div>
          </form>
          {loading && <p role="status" className="text-sm text-slate-400">Loading answer…</p>}
          {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
          <div aria-live="polite">
            {answer && !loading && !error && <div className="space-y-2 rounded-lg bg-slate-950 p-3 text-sm">
              <p className="break-words font-semibold">{answer.question}</p>
              <p className="text-slate-300">{answer.reply}</p>
              {answer.resource && <Link href={answer.resource.href} onClick={close} className="inline-block font-semibold text-brand-400 underline">{answer.resource.label}</Link>}
            </div>}
          </div>
        </div>
      </section>
    </div>
  );
}
