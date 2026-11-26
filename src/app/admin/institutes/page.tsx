'use client';

import { useEffect, useState } from 'react';

type Institute = { id: string; name: string; slug: string; isActive: boolean; _count: { memberships: number; courseGrants: number } };
type Batch = { id: string; name: string; isActive: boolean; _count: { memberships: number } };
export default function InstituteManagement() {
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [selected, setSelected] = useState('');
  const [batches, setBatches] = useState<Batch[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [batchName, setBatchName] = useState('');
  const [message, setMessage] = useState('');
  async function refresh() {
    try {
      const res = await fetch('/api/admin/institutes', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Access denied');
      setInstitutes(data.institutes || []);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Request failed'); }
  }
  async function refreshBatches(id: string) {
    setSelected(id);
    if (!id) { setBatches([]); return; }
    try {
      const res = await fetch(`/api/admin/institutes/${encodeURIComponent(id)}/batches`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to load batches');
      setBatches(data.batches || []);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Request failed'); }
  }
  useEffect(() => {
    const controller = new AbortController();

    void fetch('/api/admin/institutes', {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        const data: {
          institutes?: Institute[];
          error?: string;
        } = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Access denied');
        }

        return data.institutes || [];
      })
      .then((items) => {
        if (!controller.signal.aborted) {
          setInstitutes(items);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setMessage(
            error instanceof Error
              ? error.message
              : 'Request failed'
          );
        }
      });

    return () => controller.abort();
  }, []);
  async function createInstitute(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage('');
    try {
      const res = await fetch('/api/admin/institutes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, slug }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Creation failed');
      setName(''); setSlug(''); setMessage('Institute created'); await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Request failed'); }
  }
  async function createBatch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage('');
    try {
      const res = await fetch(`/api/admin/institutes/${encodeURIComponent(selected)}/batches`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: batchName }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Creation failed');
      setBatchName(''); setMessage('Batch created'); await refreshBatches(selected);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Request failed'); }
  }
  return <main className="mx-auto max-w-5xl space-y-8 px-5 py-12">
    <header><h1 className="text-3xl font-bold">Institute management</h1><p className="mt-2 text-sm opacity-75">Admin-only institute and batch setup. Course grants and memberships are available through protected APIs.</p></header>
    {message && <p role="status" className="rounded border p-3">{message}</p>}
    <form onSubmit={createInstitute} className="space-y-3 rounded border p-5"><h2 className="text-xl font-semibold">Create institute</h2>
      <input className="w-full rounded border bg-transparent p-3" aria-label="Institute name" placeholder="Institute name" value={name} onChange={e => setName(e.target.value)} required minLength={2} maxLength={120}/>
      <input className="w-full rounded border bg-transparent p-3" aria-label="Institute slug" placeholder="institute-slug" value={slug} onChange={e => setSlug(e.target.value)} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80}/>
      <button className="rounded bg-blue-700 px-5 py-2 text-white" type="submit">Create institute</button>
    </form>
    <section className="space-y-3"><h2 className="text-xl font-semibold">Institutes</h2>{institutes.map(item => <button key={item.id} type="button" onClick={() => void refreshBatches(item.id)} className="block w-full rounded border p-4 text-left hover:bg-slate-800/20" aria-pressed={selected === item.id}>
      <strong>{item.name}</strong> · {item.slug} · {item.isActive ? 'Active' : 'Inactive'}<p className="text-sm opacity-75">{item._count.memberships} members · {item._count.courseGrants} course grants</p>
    </button>)}</section>
    {selected && <section className="space-y-4 rounded border p-5"><h2 className="text-xl font-semibold">Batches</h2><form onSubmit={createBatch} className="flex flex-wrap gap-3"><input className="min-w-48 flex-1 rounded border bg-transparent p-3" aria-label="Batch name" placeholder="New batch name" value={batchName} onChange={e => setBatchName(e.target.value)} required minLength={2} maxLength={100}/><button type="submit" className="rounded bg-blue-700 px-5 py-2 text-white">Create batch</button></form>
      {batches.map(batch => <p key={batch.id} className="rounded border p-3">{batch.name} · {batch.isActive ? 'Active' : 'Inactive'} · {batch._count.memberships} students</p>)}
    </section>}
  </main>;
}
