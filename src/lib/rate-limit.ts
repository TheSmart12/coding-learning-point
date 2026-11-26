import { createHash } from 'node:crypto';
import { prisma } from '@/lib/db';

export type JsonBodyResult =
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; status: 400 | 413 };

const MAX_AUTH_BODY_BYTES = 16 * 1024;

let cleanupCounter = 0;

/** Atomically enforce a database-backed authentication rate limit. */
export async function checkAuthRateLimit(
  request: Request,
  identity: string,
  limit = 8,
  windowMs = 15 * 60 * 1000,
  scope: 'ip-identity' | 'identity' = 'ip-identity'
): Promise<{ allowed: boolean; remaining: number; retryAfter?: number }> {
  if (!Number.isSafeInteger(limit) || limit < 1) {
    throw new RangeError('Rate limit must be a positive safe integer.');
  }

  if (!Number.isSafeInteger(windowMs) || windowMs < 1000) {
    throw new RangeError('Rate-limit window must be at least 1000 milliseconds.');
  }

  // These headers are trustworthy only when the deployment proxy
  // strips client-supplied values and writes its own values.
  const forwarded = request.headers
    .get('x-forwarded-for')
    ?.split(',')[0]
    ?.trim();

  const ip = (
    request.headers.get('x-real-ip')?.trim() ||
    forwarded ||
    'unknown'
  ).slice(0, 128);

  const normalizedIdentity =
    identity.trim().toLowerCase().slice(0, 254) || 'invalid';

  const rateLimitIdentity = scope === 'identity'
    ? `identity|${normalizedIdentity}`
    : `${ip.toLowerCase()}|${normalizedIdentity}`;

  const key = createHash('sha256')
    .update(rateLimitIdentity)
    .digest('hex');

  const now = new Date();
  const cutoff = new Date(now.getTime() - windowMs);

  const rows = await prisma.$queryRaw<
    Array<{ attempts: number; windowStart: Date }>
  >`
    INSERT INTO "AuthRateLimit" (
      "id", "attempts", "windowStart", "updatedAt"
    )
    VALUES (${key}, 1, ${now}, ${now})
    ON CONFLICT ("id")
    DO UPDATE SET
      "attempts" = CASE
        WHEN "AuthRateLimit"."windowStart" < ${cutoff}
        THEN 1
        ELSE "AuthRateLimit"."attempts" + 1
      END,
      "windowStart" = CASE
        WHEN "AuthRateLimit"."windowStart" < ${cutoff}
        THEN ${now}
        ELSE "AuthRateLimit"."windowStart"
      END,
      "updatedAt" = ${now}
    RETURNING "attempts", "windowStart"
  `;

  const row = rows[0];

  if (!row) {
    throw new Error('Rate limiter did not return an updated counter.');
  }

  cleanupCounter += 1;

  if (cleanupCounter >= 100) {
    cleanupCounter = 0;

    try {
      const cleanupCutoff = new Date(
        now.getTime() - 24 * 60 * 60 * 1000
      );

      await prisma.$executeRaw`
        DELETE FROM "AuthRateLimit"
        WHERE "windowStart" < ${cleanupCutoff}
      `;
    } catch {
      console.warn('Authentication rate-limit cleanup failed.');
    }
  }

  if (row.attempts > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.max(
        1,
        Math.ceil(
          (row.windowStart.getTime() + windowMs - now.getTime()) / 1000
        )
      )
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - row.attempts)
  };
}

/** Require an exact same-origin browser request. */
export function hasValidRequestOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');

  if (!origin) return false;

  try {
    const parsedOrigin = new URL(origin);
    // Next.js may report the listener URL behind a reverse proxy.
    const publicUrl = new URL(process.env.APP_URL || request.url);
    if (publicUrl.protocol !== 'http:' && publicUrl.protocol !== 'https:') return false;
    if (publicUrl.username || publicUrl.password) return false;

    return (
      parsedOrigin.origin === origin &&
      parsedOrigin.origin === publicUrl.origin
    );
  } catch {
    return false;
  }
}

/** Read a bounded JSON object without accepting oversized request bodies. */
export async function readJsonObject(
  request: Request,
  maxBytes = MAX_AUTH_BODY_BYTES
): Promise<JsonBodyResult> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > 192 * 1024) {
    throw new RangeError('JSON body limit must be between 1 byte and 192 KB.');
  }

  const contentType = request.headers
    .get('content-type')
    ?.split(';')[0]
    ?.trim()
    .toLowerCase();

  if (contentType !== 'application/json') {
    return { ok: false, status: 400 };
  }

  const contentLength = request.headers.get('content-length');

  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      return { ok: false, status: 400 };
    }

    if (Number(contentLength) > maxBytes) {
      return { ok: false, status: 413 };
    }
  }

  if (!request.body) {
    return { ok: false, status: 400 };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413 };
      }

      chunks.push(value);
    }

    const bytes = new Uint8Array(totalBytes);
    let offset = 0;

    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const parsed: unknown = JSON.parse(
      new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    );

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      Object.getPrototypeOf(parsed) !== Object.prototype
    ) {
      return { ok: false, status: 400 };
    }

    return {
      ok: true,
      body: parsed as Record<string, unknown>
    };
  } catch {
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }
}

