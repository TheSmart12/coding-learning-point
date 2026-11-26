import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAuthenticatedSession } from '@/lib/session';
import BookSubscriptionForm from './subscription-form';

export const metadata = { title: 'Book subscriptions | Coding Learning Point Admin' };

export default async function BookSubscriptionsPage() {
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') notFound();

  return (
    <section className="mx-auto max-w-2xl space-y-5 px-4 py-12 sm:px-6" aria-labelledby="subscriptions-title">
      <Link href="/admin" className="text-sm font-medium text-sky-300 underline">Back to admin dashboard</Link>
      <header className="space-y-2">
        <h1 id="subscriptions-title" className="text-3xl font-bold text-white">Book subscriptions</h1>
        <p className="text-slate-300">Look up an account by email to grant, renew, or revoke access to subscriber chapters.</p>
      </header>
      <BookSubscriptionForm />
    </section>
  );
}
