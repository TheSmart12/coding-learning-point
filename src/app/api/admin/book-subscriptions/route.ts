import { NextResponse } from 'next/server';
import { hasActiveBookSubscription, parseBookAccessEnd } from '@/lib/book-subscription-policy';
import { prisma } from '@/lib/db';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';
import { getAuthenticatedSession } from '@/lib/session';

export const runtime = 'nodejs';

function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) return json({ error: 'Invalid request origin.' }, 403);

  try {
    const session = await getAuthenticatedSession();
    if (session?.role !== 'ADMIN') return json({ error: 'Administrator access required.' }, 403);

    const parsed = await readJsonObject(request);
    if (!parsed.ok) return json({ error: 'Invalid request body.' }, parsed.status);

    const { action, email, expiresOn } = parsed.body;
    if (action !== 'lookup' && action !== 'grant' && action !== 'revoke') {
      return json({ error: 'Choose a supported subscription action.' }, 400);
    }
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return json({ error: 'Enter the exact account email address.' }, 400);
    }
    const expiresAt = action === 'grant' ? parseBookAccessEnd(expiresOn) : null;
    if (action === 'grant' && !expiresAt) return json({ error: 'Choose today or a future UTC date.' }, 400);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { email: normalizedEmail }, select: { id: true, email: true, isSuspended: true } });
      if (!user) return { error: 'Account not found.', status: 404 };

      if (expiresAt) {
        if (user.isSuspended) return { error: 'Restore the account before granting subscription access.', status: 409 };
        const changes = { expiresAt, revokedAt: null, updatedById: session.id };
        await tx.bookSubscription.upsert({ where: { userId: user.id }, create: { userId: user.id, ...changes }, update: changes });
      }
      if (action === 'revoke') {
        await tx.bookSubscription.updateMany({
          where: { userId: user.id, revokedAt: null },
          data: { revokedAt: new Date(), updatedById: session.id },
        });
      }

      const subscription = await tx.bookSubscription.findUnique({
        where: { userId: user.id },
        select: { expiresAt: true, revokedAt: true },
      });
      return {
        email: user.email,
        isSuspended: user.isSuspended,
        subscription: subscription ? { ...subscription, active: !user.isSuspended && hasActiveBookSubscription(subscription) } : null,
      };
    });
    return 'error' in result ? json({ error: result.error }, result.status) : json(result);
  } catch {
    console.error('Book subscription request could not be completed.');
    return json({ error: 'Book subscriptions are temporarily unavailable. Please try again.' }, 503);
  }
}
