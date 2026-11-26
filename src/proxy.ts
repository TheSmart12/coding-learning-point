import { NextRequest, NextResponse } from 'next/server';

const COOKIE = 'clp_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const MAX_TOKEN_LENGTH = 4096;
const CLOCK_SKEW_SECONDS = 60;

function decodeBase64Url(value: string): Uint8Array | null {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value)) {
    return null;
  }

  try {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
    const binary = atob(padded);

    const canonical = btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');

    if (canonical !== value) return null;

    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

async function readSession(token: string): Promise<{ role: string; sessionVersion: number } | null> {
  try {
    if (
      typeof token !== 'string' ||
      token.length === 0 ||
      token.length > MAX_TOKEN_LENGTH
    ) {
      return null;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) return null;

    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;

    const decodedHeader = decodeBase64Url(header);
    const decodedPayload = decodeBase64Url(payload);
    const suppliedSignature = decodeBase64Url(signature);

    if (!decodedHeader || !decodedPayload || !suppliedSignature) {
      return null;
    }

    const metadata: unknown = JSON.parse(
      new TextDecoder().decode(decodedHeader)
    );

    if (
      !metadata ||
      typeof metadata !== 'object' ||
      !('alg' in metadata) ||
      !('typ' in metadata) ||
      metadata.alg !== 'HS256' ||
      metadata.typ !== 'JWT'
    ) {
      return null;
    }

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const signatureBytes = new Uint8Array(suppliedSignature.byteLength);
    signatureBytes.set(suppliedSignature);

    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      signatureBytes.buffer,
      new TextEncoder().encode(`${header}.${payload}`)
    );

    if (!valid) return null;

    const session: unknown = JSON.parse(
      new TextDecoder().decode(decodedPayload)
    );

    if (!session || typeof session !== 'object') return null;

    const data = session as Record<string, unknown>;
    const now = Math.floor(Date.now() / 1000);

    if (
      typeof data.id !== 'string' ||
      !data.id.trim() ||
      data.id.length > 128 ||
      typeof data.email !== 'string' ||
      !data.email.trim() ||
      data.email.length > 254 ||
      typeof data.name !== 'string' ||
      !data.name.trim() ||
      data.name.length > 120 ||
      typeof data.role !== 'string' ||
      !['STUDENT', 'INSTRUCTOR', 'ADMIN'].includes(data.role) ||
      typeof data.sessionVersion !== 'number' ||
      !Number.isSafeInteger(data.sessionVersion) ||
      data.sessionVersion < 0 ||
      typeof data.iat !== 'number' ||
      !Number.isSafeInteger(data.iat) ||
      data.iat > now + CLOCK_SKEW_SECONDS ||
      typeof data.exp !== 'number' ||
      !Number.isSafeInteger(data.exp) ||
      data.exp <= now ||
      data.exp <= data.iat ||
      data.exp - data.iat > SESSION_SECONDS
    ) {
      return null;
    }

    return {
      role: data.role,
      sessionVersion: data.sessionVersion
    };
  } catch {
    return null;
  }
}

function matchesPath(pathname: string, basePath: string): boolean {
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set(
    'Referrer-Policy',
    'strict-origin-when-cross-origin'
  );
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );
  response.headers.set('X-XSS-Protection', '0');

  const isAdminPath = matchesPath(pathname, '/admin');
  const isInstructorPath = matchesPath(pathname, '/instructor');
  const isDashboardPath = matchesPath(pathname, '/dashboard');

  if (!isAdminPath && !isInstructorPath && !isDashboardPath) {
    return response;
  }

  const token = request.cookies.get(COOKIE)?.value;
  const session = token ? await readSession(token) : null;

  const allowed = isAdminPath
    ? session?.role === 'ADMIN'
    : isInstructorPath
      ? session?.role === 'INSTRUCTOR' || session?.role === 'ADMIN'
      : Boolean(session);

  if (!allowed) {
    const login = new URL('/auth/login', request.url);
    login.searchParams.set(
      'next',
      pathname + request.nextUrl.search
    );

    return NextResponse.redirect(login);
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
