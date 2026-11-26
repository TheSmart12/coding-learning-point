import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MarkdownContent } from '@/components/MarkdownContent';
import { findBookChapter } from '@/lib/book-catalogue';
import { readBookChapter } from '@/lib/book-reader';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ bookSlug: string; chapterSlug: string }> };

export async function generateMetadata({ params }: Props) {
  const { bookSlug, chapterSlug } = await params;
  const entry = findBookChapter(bookSlug, chapterSlug);
  return entry ? { title: `${entry.chapter.title} | ${entry.book.title}`, description: entry.chapter.description } : {};
}

export default async function BookChapterPage({ params }: Props) {
  const { bookSlug, chapterSlug } = await params;
  const entry = findBookChapter(bookSlug, chapterSlug);
  if (!entry) notFound();

  const result = await readBookChapter(bookSlug, chapterSlug).catch(() => {
    console.error('Book chapter could not be loaded.');
    return { status: 'unavailable' as const };
  });
  if (result.status === 'not-found') notFound();

  const { book, chapter } = entry;
  const position = book.chapters.indexOf(chapter);
  const previous = book.chapters[position - 1];
  const next = book.chapters[position + 1];
  const loginPath = `/auth/login?next=${encodeURIComponent(`/books/${bookSlug}/${chapterSlug}`)}`;

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6" aria-labelledby="chapter-title">
      <Link href="/books" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-sky-300"><ArrowLeft size={16} aria-hidden="true" />All books</Link>
      <header className="mb-7 space-y-2">
        <p className="text-sm text-slate-300">{book.title} · Chapter {position + 1} of {book.chapters.length}</p>
        <h1 id="chapter-title" className="text-3xl font-bold text-white sm:text-4xl">{chapter.title}</h1>
        <p className="text-slate-300">{chapter.description}</p>
      </header>
      {result.status === 'ready' ? (
        <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7 [&_.prose>*+*]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:font-semibold [&_li]:leading-7">
          <MarkdownContent content={result.content} />
        </article>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7" aria-labelledby="chapter-status">
          <h2 id="chapter-status" className="text-lg font-semibold text-white">
            {result.status === 'unavailable' ? 'Chapter temporarily unavailable' : 'Subscriber chapter'}
          </h2>
          {result.status === 'sign-in' && <p className="mt-2 text-slate-300"><Link href={loginPath} className="text-sky-300 underline">Sign in</Link> to check your subscription.</p>}
          {result.status === 'subscription-required' && <p className="mt-2 text-slate-300">This account needs an active books subscription. Contact your Coding Learning Point administrator for access.</p>}
          {result.status === 'unavailable' && <p className="mt-2 text-slate-300">Please try opening the chapter again in a moment.</p>}
        </section>
      )}
      <nav aria-label="Book chapters" className="mt-8 grid gap-4 text-sm sm:grid-cols-2">
        {previous && <Link prefetch={false} href={`/books/${bookSlug}/${previous.slug}`} className="inline-flex items-center gap-2 text-sky-300"><ArrowLeft size={16} className="shrink-0" aria-hidden="true" />{previous.title}</Link>}
        {next && <Link prefetch={false} href={`/books/${bookSlug}/${next.slug}`} className="inline-flex items-center gap-2 text-sky-300 sm:col-start-2 sm:justify-self-end">{next.title}<ArrowRight size={16} className="shrink-0" aria-hidden="true" /></Link>}
      </nav>
    </section>
  );
}
