import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/db';
import {
  SESSION_COOKIE_NAME,
  assertJwtConfiguration,
  signJwt,
  verifyPassword,
  isUserRole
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
    const password = typeof body.password === 'string'
      ? body.password
      : '';

    const limit = await checkAuthRateLimit(
      request,
      email || 'invalid',
      20,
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

    if (
      email.length > 254 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      !password ||
      password.length > 200
    ) {
      return authJson(
        { error: 'Invalid email or password.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    const passwordValid = await verifyPassword(
      password,
      user?.password ?? 'pbkdf2$310000$9f2c4a6b8d0e1f3a5c7b9d2e4f6a8c0b$c208592ac613f1456c882cd3da91d94b223cc38aeccc2895f0aa38c2570d5520797d369262035249ebb13ce1b41e1c0050b45063b2734c276ca7315879ef6468'
    );

    if (!user || !passwordValid) {
      return authJson(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (user.isSuspended) {
      return authJson(
        { error: 'This account is suspended. Contact an administrator.' },
        { status: 403 }
      );
    }

    if (!isUserRole(user.role)) {
      return authJson(
        { error: 'This account has an unsupported role.' },
        { status: 403 }
      );
    }

    try {
      await recordUserActivity(user.id);
    } catch {
      console.warn('Unable to record login activity.');
    }

    const token = signJwt({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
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

    return authJson({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch {
    console.error('Login request failed.');

    return authJson(
      { error: 'Authentication service is temporarily unavailable.' },
      { status: 503 }
    );
  }
}



