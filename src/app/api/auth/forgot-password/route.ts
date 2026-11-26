import { createHash, randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import {
  checkAuthRateLimit,
  hasValidRequestOrigin,
  readJsonObject
} from '@/lib/rate-limit';
import { sendPasswordResetEmail } from '@/lib/password-reset-email';

export const runtime = 'nodejs';

function jsonResponse(
  body: unknown,
  init?: Parameters<typeof NextResponse.json>[1]
) {
  const response = NextResponse.json(body, init);

  response.headers.set('Cache-Control', 'no-store, private');
  response.headers.set('Pragma', 'no-cache');

  return response;
}


const GENERIC_RESPONSE = {
  message: 'If an account exists for that email, password reset instructions will be sent.'
};

const TOKEN_LIFETIME_MS = 30 * 60 * 1000;

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const email = value.trim().toLowerCase();

  if (
    email.length < 3 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return null;
  }

  return email;
}

export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) {
    return jsonResponse(
      { message: 'Invalid request origin.' },
      { status: 403 }
    );
  }

  try {
    // Apply the IP-wide limit before parsing or validating the email.
    const globalLimit = await checkAuthRateLimit(
      request,
      'password-reset-global',
      30
    );

    if (!globalLimit.allowed) {
      return jsonResponse(
        { message: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(globalLimit.retryAfter ?? 60) }
        }
      );
    }

    const bodyResult = await readJsonObject(request);

    if (!bodyResult.ok) {
      return jsonResponse(
        { message: 'Invalid request body.' },
        { status: bodyResult.status }
      );
    }

    const email = normalizeEmail(bodyResult.body.email);

    if (!email) {
      return jsonResponse(GENERIC_RESPONSE);
    }

    const identityLimit = await checkAuthRateLimit(
      request,
      `password-reset:${email}`,
      5,
      15 * 60 * 1000,
      'identity'
    );

    if (!identityLimit.allowed) {
      return jsonResponse(GENERIC_RESPONSE);
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        isSuspended: true
      }
    });

    if (!user || user.isSuspended) {
      return jsonResponse(GENERIC_RESPONSE);
    }

    const token = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    const expiresAt = new Date(Date.now() + TOKEN_LIFETIME_MS);

    const resetToken = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT pg_advisory_xact_lock(
          hashtextextended(${user.id}, 0)
        )::text AS locked
      `;
      await tx.passwordResetToken.deleteMany({
        where: { userId: user.id }
      });

      return tx.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt },
        select: { id: true }
      });
    });

    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        token
      });
    } catch {
      await prisma.passwordResetToken.deleteMany({
        where: { id: resetToken.id, usedAt: null }
      });

      console.error('Password reset email delivery failed.');
    }

    return jsonResponse(GENERIC_RESPONSE);
  } catch {
    console.error('Password reset request could not be processed.');

    return jsonResponse(
      { message: 'Unable to process the request right now.' },
      { status: 503 }
    );
  }
}
