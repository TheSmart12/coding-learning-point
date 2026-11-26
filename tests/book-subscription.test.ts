import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BOOKS, findBookChapter } from '../src/lib/book-catalogue';
import { hasActiveBookSubscription, parseBookAccessEnd } from '../src/lib/book-subscription-policy';

const now = new Date('2026-11-24T10:00:00.000Z');
const future = new Date('2026-11-25T00:00:00.000Z');

test('subscriber access requires a present, unrevoked subscription ending strictly in the future', () => {
  assert.equal(hasActiveBookSubscription(null, now), false);
  assert.equal(hasActiveBookSubscription({ expiresAt: now, revokedAt: null }, now), false);
  assert.equal(hasActiveBookSubscription({ expiresAt: new Date('2026-11-23T00:00:00Z'), revokedAt: null }, now), false);
  assert.equal(hasActiveBookSubscription({ expiresAt: future, revokedAt: now }, now), false);
  assert.equal(hasActiveBookSubscription({ expiresAt: future, revokedAt: null }, now), true);
});

test('an inclusive UTC end date maps to an exclusive expiry and rejects invalid or past dates', () => {
  assert.deepEqual(parseBookAccessEnd('2026-11-24', now), future);
  assert.deepEqual(parseBookAccessEnd('2028-02-29', now), new Date('2028-03-01T00:00:00Z'));
  for (const invalid of ['2026-11-23', '2027-02-29', '2026-11-31', '2026-1-24', '9999-12-31', '', null]) {
    assert.equal(parseBookAccessEnd(invalid, now), null);
  }
});

test('public book metadata distinguishes previews from subscriber chapters and excludes content', () => {
  const slug = 'reliable-backend-systems';
  assert.equal(findBookChapter(slug, 'when-a-request-times-out')?.chapter.access, 'preview');
  assert.equal(findBookChapter(slug, 'idempotency-keys')?.chapter.access, 'subscription');
  assert.equal(findBookChapter('unknown-book', 'idempotency-keys'), null);
  assert.equal(findBookChapter(slug, 'unknown-chapter'), null);
  for (const book of BOOKS) {
    for (const chapter of book.chapters) {
      assert.deepEqual(Object.keys(chapter).sort(), ['access', 'description', 'slug', 'title']);
    }
  }
});

test('both chapter transports authorize through the same server-only reader', () => {
  const read = (path: string) => readFileSync(path, 'utf8');
  const reader = read('src/lib/book-reader.ts');
  const paidBody = read('src/lib/book-chapters.ts');
  const chapterPage = read('src/app/books/[bookSlug]/[chapterSlug]/page.tsx');
  const chapterApi = read('src/app/api/books/[bookSlug]/[chapterSlug]/route.ts');
  const indexBuilder = read('scripts/build-search-index.ts');
  assert.match(reader, /import 'server-only'/);
  assert.match(paidBody, /import 'server-only'/);
  assert.match(reader, /where: \{ userId: session\.id \}/);
  assert.ok(reader.indexOf('hasActiveBookSubscription(subscription)') < reader.indexOf('const content = bodies['));
  assert.match(chapterPage, /await readBookChapter\(bookSlug, chapterSlug\)/);
  assert.match(chapterPage, /dynamic = 'force-dynamic'/);
  assert.match(chapterApi, /await readBookChapter\(bookSlug, chapterSlug\)/);
  assert.match(chapterApi, /'Cache-Control': 'private, no-store'/);
  assert.doesNotMatch(indexBuilder, /book-reader|book-chapters/);
});

test('only the current administrator session may modify book subscriptions', () => {
  const route = readFileSync('src/app/api/admin/book-subscriptions/route.ts', 'utf8');
  assert.match(route, /hasValidRequestOrigin\(request\)/);
  assert.match(route, /session = await getAuthenticatedSession\(\)/);
  assert.ok(route.indexOf("session?.role !== 'ADMIN'") < route.indexOf('prisma.$transaction'));
  assert.match(route, /updatedById: session\.id/);
});
