import 'server-only';

import { RETRIES_CHAPTER } from '@/lib/book-chapters';
import { findBookChapter } from '@/lib/book-catalogue';
import { hasActiveBookSubscription } from '@/lib/book-subscription-policy';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';

const TIMEOUT_CHAPTER = [
  '## Where did the request stop?',
  'Your client sends an order and waits two seconds. When its deadline passes, it knows only that no response arrived on time. The server might never have seen the request, might have rolled back the write, or might have committed the order before the response was lost.',
  '## Draw the timeline',
  '1. The browser sends a request to reserve a workshop seat.\n2. The server inserts the reservation and commits.\n3. The connection drops before the browser receives a response.\n4. The browser reaches its deadline and displays a timeout.',
  'The order of steps matters. At step three the reservation already exists. A second request that inserts another row creates a second reservation unless the server has a way to recognise that both requests describe the same operation.',
  '## Exercise',
  'Draw the same sequence with the connection dropping before the server receives the request, then after the server commits. In both cases the browser reports a timeout. What could the browser learn by issuing a read for a previously agreed reservation reference?',
  '## Expected reasoning',
  'A lookup can distinguish an existing reservation from a request with no recorded result. If the first operation may still be in flight, an empty lookup leaves uncertainty. The write must remain safe when the client retries, even when a second request arrives while the first is running.',
].join('\n\n');

const bodies: Readonly<Record<string, string>> = {
  'reliable-backend-systems/when-a-request-times-out': TIMEOUT_CHAPTER,
  'reliable-backend-systems/idempotency-keys': RETRIES_CHAPTER,
};

/** All transports must authorize through this function before reading a chapter body. */
export async function readBookChapter(bookSlug: string, chapterSlug: string) {
  const entry = findBookChapter(bookSlug, chapterSlug);
  if (!entry) return { status: 'not-found' as const };

  if (entry.chapter.access === 'subscription') {
    const session = await getAuthenticatedSession();
    if (!session) return { status: 'sign-in' as const };

    const subscription = await prisma.bookSubscription.findUnique({
      where: { userId: session.id },
      select: { expiresAt: true, revokedAt: true },
    });
    if (!hasActiveBookSubscription(subscription)) return { status: 'subscription-required' as const };
  }

  const content = bodies[`${bookSlug}/${chapterSlug}`];
  if (!content) return { status: 'not-found' as const };
  return { status: 'ready' as const, content };
}
