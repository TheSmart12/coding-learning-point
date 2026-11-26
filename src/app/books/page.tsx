import Link from 'next/link';
import { ArrowRight, BookOpen, LockKeyhole } from 'lucide-react';
import { BOOKS } from '@/lib/book-catalogue';

export const metadata = {
  title: 'Books | Coding Learning Point',
  description: 'Read original programming books with free previews and subscriber chapters.',
};

export default function BooksPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6" aria-labelledby="books-title">
      <header className="mb-9 max-w-2xl space-y-3">
        <h1 id="books-title" className="text-3xl font-bold sm:text-4xl">Books</h1>
        <p className="text-[var(--clp-muted)]">Read original programming books chapter by chapter. Free previews are available to everyone. Subscribers can open every chapter.</p>
      </header>
      <div className="grid gap-6">
        {BOOKS.map(book => (
          <article id={book.slug} key={book.slug} className="clp-glass-surface scroll-mt-24 rounded-2xl border p-5 sm:p-7">
            <h2 className="flex gap-3 text-xl font-semibold"><BookOpen className="shrink-0 text-[var(--clp-accent)]" aria-hidden="true" />{book.title}</h2>
            <p className="mb-5 mt-2 text-[var(--clp-muted)]">{book.description}</p>
            <ol className="divide-y divide-[var(--clp-line)] border-y border-[var(--clp-line)]" aria-label={`Chapters in ${book.title}`}>
              {book.chapters.map(chapter => (
                <li key={chapter.slug}>
                  <Link prefetch={false} href={`/books/${book.slug}/${chapter.slug}`} className="clp-glass-link group flex items-center justify-between gap-3 rounded-lg p-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="font-medium group-hover:text-[var(--clp-accent)]">{chapter.title}</h3>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--clp-muted)]">
                          {chapter.access === 'preview' ? 'Free preview' : <><LockKeyhole size={13} aria-hidden="true" />Subscriber chapter</>}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--clp-muted)]">{chapter.description}</p>
                    </div>
                    <ArrowRight size={18} aria-hidden="true" className="shrink-0 text-[var(--clp-accent)]" />
                  </Link>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </section>
  );
}
