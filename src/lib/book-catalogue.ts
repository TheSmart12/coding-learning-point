type BookChapter = {
  slug: string;
  title: string;
  description: string;
  access: 'preview' | 'subscription';
};

type Book = {
  slug: string;
  title: string;
  description: string;
  chapters: readonly BookChapter[];
};

// Catalogue metadata is public. Chapter bodies are loaded separately on the server.
export const BOOKS: readonly Book[] = [{
  slug: 'reliable-backend-systems',
  title: 'Reliable Backend Systems',
  description: 'Design backend operations that remain correct when networks fail, clients retry, and requests arrive together.',
  chapters: [
    {
      slug: 'when-a-request-times-out',
      title: 'When a request times out',
      description: 'Trace a write from the client to the database and distinguish a failed response from a failed operation.',
      access: 'preview',
    },
    {
      slug: 'idempotency-keys',
      title: 'Make retries safe with idempotency keys',
      description: 'Use a stable operation identifier to handle retries without duplicating writes.',
      access: 'subscription',
    },
  ],
}];

export function findBookChapter(bookSlug: string, chapterSlug: string) {
  const book = BOOKS.find(item => item.slug === bookSlug);
  const chapter = book?.chapters.find(item => item.slug === chapterSlug);
  return book && chapter ? { book, chapter } : null;
}
