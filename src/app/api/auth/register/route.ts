import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/db';
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  assertJwtConfiguration,
  signJwt
} from '@/lib/auth';
import { recordUserActivity } from '@/lib/activity';
import {
  checkAuthRateLimit,
  hasValidRequestOrigin,
  readJsonObject
} from '@/lib/rate-limit';

export const runtime = 'nodejs';

function authJson(body: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers);
  headers.set('Cache-Control', 'no-store, private');
  headers.set('Pragma', 'no-cache');

  return NextResponse.json(body, { ...init, headers });
}


export async function POST(request: Request) {
  try {
    if (!hasValidRequestOrigin(request)) {
      return authJson(
        { error: 'Invalid request origin.' },
        { status: 403 }
      );
    }

    assertJwtConfiguration();

    const ipLimit = await checkAuthRateLimit(
      request,
      '__ip_global__',
      30,
      15 * 60 * 1000
    );

    if (!ipLimit.allowed) {
      return authJson(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(ipLimit.retryAfter || 900)
          }
        }
      );
    }

    const parsed = await readJsonObject(request);

    if (!parsed.ok) {
      return authJson(
        {
          error: parsed.status === 413
            ? 'Request body is too large.'
            : 'Invalid JSON request.'
        },
        { status: parsed.status }
      );
    }

    const body = parsed.body;
    const email = typeof body.email === 'string'
      ? body.email.trim().toLowerCase()
      : '';

    const limit = await checkAuthRateLimit(
      request,
      email || 'invalid',
      8,
      15 * 60 * 1000,
      'identity'
    );

    if (!limit.allowed) {
      return authJson(
        { error: 'Too many attempts. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(limit.retryAfter || 900)
          }
        }
      );
    }

    const name = typeof body.name === 'string'
      ? body.name.trim()
      : '';

    const password = typeof body.password === 'string'
      ? body.password
      : '';

    if (
      name.length < 2 ||
      name.length > 80 ||
      /[\u0000-\u001f\u007f]/.test(name) ||
      email.length > 254 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      password.length < 12 ||
      password.length > 128 ||
      /[\u0000-\u001f\u007f]/.test(password)
    ) {
      return authJson(
        {
          error: 'Enter a valid name and email, and use a password of at least 12 characters.'
        },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'STUDENT'
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        sessionVersion: true
      }
    });

    try {
      await recordUserActivity(user.id);
    } catch {
      console.warn('Unable to record registration activity.');
    }

    const token = signJwt({
      id: user.id,
      name: user.name,
      email: user.email,
      role: 'STUDENT',
      sessionVersion: user.sessionVersion
    });

    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 604800
    });

    return authJson(
      { success: true, user },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return authJson(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    console.error('Registration request failed.');

    return authJson(
      { error: 'Registration service is temporarily unavailable.' },
      { status: 503 }
    );
  }
}



