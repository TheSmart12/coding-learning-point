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
        <h1 id="books-title" className="text-3xl font-bold text-white sm:text-4xl">Books</h1>
        <p className="text-slate-300">Read original programming books chapter by chapter. Free previews are available to everyone. Subscribers can open every chapter.</p>
      </header>
      <div className="grid gap-6">
        {BOOKS.map(book => (
          <article id={book.slug} key={book.slug} className="scroll-mt-24 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7">
            <h2 className="flex gap-3 text-xl font-semibold text-white"><BookOpen className="shrink-0 text-sky-400" aria-hidden="true" />{book.title}</h2>
            <p className="mb-5 mt-2 text-slate-300">{book.description}</p>
            <ol className="divide-y divide-slate-800 border-y border-slate-800" aria-label={`Chapters in ${book.title}`}>
              {book.chapters.map(chapter => (
                <li key={chapter.slug}>
                  <Link prefetch={false} href={`/books/${book.slug}/${chapter.slug}`} className="group flex items-center justify-between gap-3 rounded p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="font-medium text-white group-hover:text-sky-300">{chapter.title}</h3>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-300">
                          {chapter.access === 'preview' ? 'Free preview' : <><LockKeyhole size={13} aria-hidden="true" />Subscriber chapter</>}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">{chapter.description}</p>
                    </div>
                    <ArrowRight size={18} aria-hidden="true" className="shrink-0 text-sky-400" />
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
