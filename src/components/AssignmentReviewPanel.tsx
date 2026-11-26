'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { requestJson } from '@/lib/client-request';

type Submission = {
  id: string;
  userId: string;
  lessonKey: string;
  response: string;
  status: 'PENDING' | 'GRADED';
  score: number | null;
  feedback: string | null;
  submittedAt: string;
};

export default function AssignmentReviewPanel() {
  const [items, setItems] = useState<Submission[] | null>(null);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void requestJson<{ submissions: Submission[] }>('/api/university/assignments', 'Could not load submissions.', { signal })
      .then(data => { if (!signal.aborted) setItems(data.submissions); })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        setItems(null);
        setMessage({ text: error instanceof Error ? error.message : 'Could not load submissions.', error: true });
      })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);

  function refresh() {
    setMessage(null);
    setLoading(true);
    setRevision(value => value + 1);
  }

  async function grade(id: string) {
    setBusy(id);
    setMessage(null);
    try {
      const { submission } = await requestJson<{ submission: Pick<Submission, 'id' | 'score' | 'feedback' | 'status'> }>(
        '/api/university/assignments/' + id + '/grade', 'Could not save the grade.', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score: Number(scores[id]), feedback: feedback[id] ?? '' }),
        },
      );
      setItems(current => current?.map(item => item.id === id ? { ...item, ...submission } : item) ?? null);
      setMessage({ text: 'Grade and feedback saved.' });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'Could not save the grade.', error: true });
    } finally {
      setBusy(null);
    }
  }

  const pending = items?.filter(item => item.status === 'PENDING').length ?? 0;
  const disabled = busy !== null || loading;

  return (
    <section id="assignment-reviews" aria-labelledby="assignment-review-title" aria-busy={loading} className="scroll-mt-28 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/70 px-5 py-4">
        <h2 id="assignment-review-title" className="font-bold text-white">Assignment reviews</h2>
        <button type="button" disabled={disabled} onClick={refresh} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-60">
          <RefreshCw size={15} aria-hidden="true" /> Refresh submissions
        </button>
      </header>
      <div className="space-y-4 p-5">
        {message && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'text-sm text-rose-400' : 'text-sm text-emerald-400'}>{message.text}</p>}
        {loading && <p role="status" className="text-sm text-slate-400">Loading submissions…</p>}
        {!loading && items?.length === 0 && <p className="text-sm text-slate-400">No submissions to review.</p>}
        {items && items.length > 0 && (
          <>
            <p className="text-sm text-slate-400">Showing {items.length} recent submissions · {pending} awaiting review</p>
            {items.map(item => (
              <article key={item.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <h3 className="font-semibold capitalize text-white">{item.lessonKey.replace(/[-_]/g, ' ')}</h3>
                    <p className="mt-1 text-xs text-slate-400">Student {item.userId.slice(0, 8)} · <time dateTime={item.submittedAt}>{new Date(item.submittedAt).toLocaleString()}</time></p>
                  </div>
                  <span className={item.status === 'GRADED' ? 'text-sm text-emerald-400' : 'text-sm text-amber-400'}>{item.status === 'GRADED' ? 'Graded' : 'Awaiting review'}</span>
                </div>
                <details className="text-sm text-slate-300">
                  <summary className="cursor-pointer text-brand-400">Read submission</summary>
                  <p className="mt-2 whitespace-pre-wrap break-words">{item.response}</p>
                </details>
                {item.status === 'PENDING' ? (
                  <form onSubmit={event => { event.preventDefault(); void grade(item.id); }} aria-label={'Grade submission for ' + item.lessonKey}
                    className="grid items-end gap-2 sm:grid-cols-[8rem_minmax(0,1fr)_auto]">
                    <label className="space-y-1 text-xs text-slate-300">
                      <span>Score out of 100</span>
                      <input type="number" min={0} max={100} step={1} required value={scores[item.id] ?? ''}
                        onChange={event => setScores(current => ({ ...current, [item.id]: event.target.value }))}
                        disabled={disabled} className="block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" />
                    </label>
                    <label className="space-y-1 text-xs text-slate-300">
                      <span>Feedback</span>
                      <input maxLength={5000} value={feedback[item.id] ?? ''}
                        onChange={event => setFeedback(current => ({ ...current, [item.id]: event.target.value }))}
                        disabled={disabled} className="block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" />
                    </label>
                    <button type="submit" disabled={disabled} className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">{busy === item.id ? 'Saving…' : 'Save grade'}</button>
                  </form>
                ) : (
                  <div className="space-y-1 text-sm">
                    <p className="flex items-center gap-2 text-emerald-400"><CheckCircle2 size={15} aria-hidden="true" /> Score {item.score}/100</p>
                    {item.feedback && <p className="break-words text-slate-300">{item.feedback}</p>}
                  </div>
                )}
              </article>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
