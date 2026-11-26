'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import AssignmentReviewPanel from '@/components/AssignmentReviewPanel';
import { requestJson } from '@/lib/client-request';
import type { UserRole } from '@/lib/auth';

type Metrics = {
  users: number;
  courses: number;
  publishedCourses: number;
  submissions: number;
  pendingSubmissions: number;
  certificates: number;
};

type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  xp: number;
  streak: number;
  isSuspended: boolean;
};

type UserChange = Partial<Pick<User, 'role' | 'isSuspended'>>;

const metricsLabels: { key: keyof Metrics; label: string }[] = [
  { key: 'users', label: 'Users' },
  { key: 'courses', label: 'Courses' },
  { key: 'publishedCourses', label: 'Published courses' },
  { key: 'submissions', label: 'Submissions' },
  { key: 'pendingSubmissions', label: 'Awaiting review' },
  { key: 'certificates', label: 'Certificates' },
];

export default function AdminPage() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [usersError, setUsersError] = useState('');
  const [metricsError, setMetricsError] = useState('');
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const accounts = requestJson<{ users: User[] }>('/api/admin/users', 'Could not load users.', { signal })
      .then(data => { if (!signal.aborted) setUsers(data.users); })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        setUsers(null);
        setUsersError(error instanceof Error ? error.message : 'Could not load users.');
      });
    const overview = requestJson<{ metrics: Metrics }>('/api/admin/overview', 'Could not load platform metrics.', { signal })
      .then(data => { if (!signal.aborted) setMetrics(data.metrics); })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        setMetrics(null);
        setMetricsError(error instanceof Error ? error.message : 'Could not load platform metrics.');
      });
    void Promise.all([accounts, overview]).then(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);

  async function update(user: User, change: UserChange) {
    setUpdating(user.id);
    setMessage(null);
    try {
      const { user: updatedUser } = await requestJson<{ user: UserChange & { id: string } }>(
        '/api/admin/users', 'Could not update the account.', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: user.id, ...change }),
        },
      );
      setUsers(current => current?.map(item => item.id === updatedUser.id ? { ...item, ...updatedUser } : item) ?? null);
      setMessage({ text: 'Updated ' + user.name + '’s account.' });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'Could not update the account.', error: true });
    } finally {
      setUpdating(null);
    }
  }

  function refresh() {
    setLoading(true);
    setUsersError('');
    setMetricsError('');
    setMessage(null);
    setRevision(current => current + 1);
  }

  const editingDisabled = loading || updating !== null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Administration</h1>
          <p className="mt-2 text-sm text-slate-400">Manage accounts, institute access, and assignment reviews.</p>
        </div>
        <button type="button" disabled={editingDisabled} onClick={refresh} className="flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-white disabled:opacity-60">
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      </header>

      {users && <nav aria-label="Administration" className="flex flex-wrap gap-4 text-sm font-semibold text-brand-400">
        <Link href="/admin/institutes" className="hover:underline">Institute management</Link>
        <Link href="/admin/book-subscriptions" className="hover:underline">Book subscriptions</Link>
        <a href="#assignment-reviews" className="hover:underline">Assignment reviews</a>
      </nav>}

      <section aria-label="Platform metrics" aria-busy={loading}>
        {metricsError && <p role="alert" className="text-sm text-rose-400">{metricsError}</p>}
        {metrics && (
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {metricsLabels.map(({ key, label }) => (
              <div key={key} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <dt className="text-xs text-slate-400">{label}</dt>
                <dd className="mt-1 text-2xl font-bold text-white">{metrics[key].toLocaleString()}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {message && <p role={message.error ? 'alert' : 'status'} className={'rounded-xl bg-slate-900 p-3 text-sm ' + (message.error ? 'text-rose-400' : 'text-emerald-400')}>{message.text}</p>}

      <section aria-labelledby="admin-users-heading" aria-busy={loading} className="overflow-hidden rounded-2xl border border-slate-800">
        <div className="bg-slate-900 p-4">
          <h2 id="admin-users-heading" className="font-semibold text-white">User management</h2>
          {users && <p className="mt-1 text-xs text-slate-400">Showing {users.length} of the most recent accounts</p>}
        </div>
        {usersError && <p role="alert" className="p-6 text-rose-400">{usersError}</p>}
        {loading && <p role="status" className="p-6 text-slate-400">Loading users…</p>}
        {!loading && users?.length === 0 && <p className="p-6 text-slate-400">There are no registered users.</p>}
        {users && users.length > 0 && (
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="User accounts table">
            <table className="w-full text-sm">
              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th scope="col" className="p-3 text-left">User</th>
                  <th scope="col" className="p-3">XP and streak</th>
                  <th scope="col" className="p-3">Role</th>
                  <th scope="col" className="p-3">Status</th>
                  <th scope="col" className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-t border-slate-800 text-slate-200">
                    <th scope="row" className="p-3 text-left">
                      {user.name}
                      <span className="block text-xs font-normal text-slate-400">{user.email}</span>
                    </th>
                    <td className="whitespace-nowrap p-3 text-center">{user.xp} XP · {user.streak} days</td>
                    <td className="p-3 text-center">
                      <select value={user.role} aria-label={'Role for ' + user.email} disabled={editingDisabled}
                        onChange={event => void update(user, { role: event.target.value as UserRole })}
                        className="rounded-lg border border-slate-700 bg-slate-900 p-2 disabled:opacity-60">
                        <option value="STUDENT">Student</option>
                        <option value="INSTRUCTOR">Instructor</option>
                        <option value="ADMIN">Administrator</option>
                      </select>
                    </td>
                    <td className="p-3 text-center">{user.isSuspended ? 'Suspended' : 'Active'}</td>
                    <td className="p-3 text-center">
                      <button type="button" disabled={editingDisabled} onClick={() => void update(user, { isSuspended: !user.isSuspended })}
                        className="rounded-lg bg-slate-800 px-3 py-2 hover:bg-rose-900 disabled:opacity-60">
                        {updating === user.id ? 'Saving…' : user.isSuspended ? 'Reactivate' : 'Suspend'}
                        <span className="sr-only"> {user.email}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {users && <AssignmentReviewPanel />}
    </div>
  );
}
