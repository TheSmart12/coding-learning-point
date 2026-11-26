import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import {
  checkAuthRateLimit,
  hasValidRequestOrigin,
  readJsonObject
} from '@/lib/rate-limit';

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


const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,100}$/;

function isValidPassword(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length >= PASSWORD_MIN_LENGTH &&
    value.length <= PASSWORD_MAX_LENGTH &&
    !/[\u0000-\u001f\u007f]/.test(value)
  );
}

export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) {
    return jsonResponse(
      { message: 'Invalid request origin.' },
      { status: 403 }
    );
  }

  const bodyResult = await readJsonObject(request);

  if (!bodyResult.ok) {
    return jsonResponse(
      { message: 'Invalid request body.' },
      { status: bodyResult.status }
    );
  }

  const token = bodyResult.body.token;
  const password = bodyResult.body.password;

  if (
    typeof token !== 'string' ||
    !TOKEN_PATTERN.test(token) ||
    !isValidPassword(password)
  ) {
    return jsonResponse(
      { message: 'Invalid or expired reset link, or password does not meet the requirements.' },
      { status: 400 }
    );
  }

  try {
    const rateLimit = await checkAuthRateLimit(
      request,
      'password-reset-complete',
      10
    );

    if (!rateLimit.allowed) {
      return jsonResponse(
        { message: 'Too many attempts. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfter ?? 60) }
        }
      );
    }

    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    // Reject invalid tokens before performing expensive password hashing.
    const candidate = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: {
        expiresAt: true,
        usedAt: true,
        user: {
          select: {
            isSuspended: true
          }
        }
      }
    });

    const validationTime = new Date();

    if (
      !candidate ||
      candidate.usedAt ||
      candidate.expiresAt <= validationTime ||
      candidate.user.isSuspended
    ) {
      return jsonResponse(
        { message: 'Invalid or expired reset link. Please request a new one.' },
        { status: 400 }
      );
    }

    const newPasswordHash = await hashPassword(password);
    const now = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const resetRecord = await tx.passwordResetToken.findUnique({
        where: { tokenHash },
        select: {
          id: true,
          userId: true,
          expiresAt: true,
          usedAt: true,
          user: {
            select: {
              id: true,
              isSuspended: true
            }
          }
        }
      });

      if (
        !resetRecord ||
        resetRecord.usedAt ||
        resetRecord.expiresAt <= now ||
        resetRecord.user.isSuspended
      ) {
        return false;
      }

      const consumed = await tx.passwordResetToken.updateMany({
        where: {
          id: resetRecord.id,
          tokenHash,
          usedAt: null,
          expiresAt: { gt: now }
        },
        data: { usedAt: now }
      });

      if (consumed.count !== 1) {
        return false;
      }

      const updatedUser = await tx.user.updateMany({
        where: {
          id: resetRecord.userId,
          isSuspended: false
        },
        data: {
          password: newPasswordHash,
          sessionVersion: { increment: 1 }
        }
      });

      if (updatedUser.count !== 1) {
        throw new Error('Password reset account is no longer eligible.');
      }

      await tx.passwordResetToken.deleteMany({
        where: {
          userId: resetRecord.userId,
          id: { not: resetRecord.id }
        }
      });

      return true;
    });

    if (!updated) {
      return jsonResponse(
        { message: 'Invalid or expired reset link. Please request a new one.' },
        { status: 400 }
      );
    }

    return jsonResponse({
      message: 'Password reset successful. Please sign in with your new password.'
    });
  } catch {
    console.error('Password reset could not be completed.');

    return jsonResponse(
      { message: 'Unable to reset password right now. Please try again.' },
      { status: 503 }
    );
  }
}

