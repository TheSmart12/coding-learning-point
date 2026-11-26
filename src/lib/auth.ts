import crypto from 'node:crypto';

export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';

export function isUserRole(value: string): value is UserRole {
  return value === 'STUDENT' ||
    value === 'INSTRUCTOR' ||
    value === 'ADMIN';
}

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  sessionVersion: number;
}

export const SESSION_COOKIE_NAME = 'clp_session';

const SESSION_SECONDS = 60 * 60 * 24 * 7;
const MAX_TOKEN_LENGTH = 4096;
const CLOCK_SKEW_SECONDS = 60;

function getSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      'JWT_SECRET must be configured with at least 32 characters.'
    );
  }

  return secret;
}

/** Validate JWT configuration before performing account mutations. */
export function assertJwtConfiguration(): void {
  getSecret();
}

function decodeBase64Url(value: string): Buffer | null {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value)) {
    return null;
  }

  try {
    const decoded = Buffer.from(value, 'base64url');

    if (decoded.toString('base64url') !== value) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

function derivePasswordHash(
  password: string,
  salt: string,
  iterations: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2(
      password,
      salt,
      iterations,
      64,
      'sha512',
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(derivedKey);
      }
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('Password must be a non-empty string.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await derivePasswordHash(password, salt, 310000);

  return `pbkdf2$310000$${salt}$${hash.toString('hex')}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  try {
    if (
      typeof password !== 'string' ||
      typeof storedHash !== 'string' ||
      storedHash.length > 512
    ) {
      return false;
    }

    const parts = storedHash.split('$');

    if (
      parts[0] !== 'pbkdf2' ||
      (parts.length !== 3 && parts.length !== 4)
    ) {
      return false;
    }

    const legacy = parts.length === 3;
    const iterations = legacy ? 100000 : Number(parts[1]);
    const salt = legacy ? parts[1] : parts[2];
    const stored = legacy ? parts[2] : parts[3];

    if (
      !Number.isSafeInteger(iterations) ||
      iterations < 100000 ||
      iterations > 1000000 ||
      !/^[a-f0-9]{32}$/i.test(salt) ||
      !/^[a-f0-9]{128}$/i.test(stored)
    ) {
      return false;
    }

    const actual = await derivePasswordHash(password, salt, iterations);
    const expected = Buffer.from(stored, 'hex');

    return (
      expected.length === actual.length &&
      crypto.timingSafeEqual(actual, expected)
    );
  } catch {
    return false;
  }
}
export function signJwt(
  payload: UserSession,
  expiresInSeconds = SESSION_SECONDS
): string {
  if (
    !payload ||
    typeof payload.id !== 'string' ||
    !payload.id.trim() ||
    payload.id.length > 128 ||
    typeof payload.email !== 'string' ||
    !payload.email.trim() ||
    payload.email.length > 254 ||
    typeof payload.name !== 'string' ||
    !payload.name.trim() ||
    payload.name.length > 120 ||
    !isUserRole(payload.role) ||
    !Number.isSafeInteger(payload.sessionVersion) ||
    payload.sessionVersion < 0
  ) {
    throw new TypeError('Invalid JWT session payload.');
  }

  if (
    !Number.isSafeInteger(expiresInSeconds) ||
    expiresInSeconds < 1 ||
    expiresInSeconds > SESSION_SECONDS
  ) {
    throw new RangeError('Invalid JWT expiration duration.');
  }

  const now = Math.floor(Date.now() / 1000);

  const encode = (value: object): string =>
    Buffer.from(JSON.stringify(value)).toString('base64url');

  const header = encode({
    alg: 'HS256',
    typ: 'JWT'
  });

  const body = encode({
    ...payload,
    iat: now,
    exp: now + expiresInSeconds
  });

  const signature = crypto
    .createHmac('sha256', getSecret())
    .update(`${header}.${body}`)
    .digest('base64url');

  return `${header}.${body}.${signature}`;
}

export function verifyJwt(token: string): UserSession | null {
  try {
    if (
      typeof token !== 'string' ||
      token.length === 0 ||
      token.length > MAX_TOKEN_LENGTH
    ) {
      return null;
    }

    const parts = token.split('.');

    if (parts.length !== 3) {
      return null;
    }

    const [header, body, signature] = parts;

    const decodedHeader = decodeBase64Url(header);
    const decodedBody = decodeBase64Url(body);
    const suppliedSignature = decodeBase64Url(signature);

    if (!decodedHeader || !decodedBody || !suppliedSignature) {
      return null;
    }

    const parsedHeader: unknown = JSON.parse(
      decodedHeader.toString('utf8')
    );

    if (
      !parsedHeader ||
      typeof parsedHeader !== 'object' ||
      !('alg' in parsedHeader) ||
      !('typ' in parsedHeader) ||
      parsedHeader.alg !== 'HS256' ||
      parsedHeader.typ !== 'JWT'
    ) {
      return null;
    }

    const expectedSignature = crypto
      .createHmac('sha256', getSecret())
      .update(`${header}.${body}`)
      .digest();

    if (
      suppliedSignature.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(
        suppliedSignature,
        expectedSignature
      )
    ) {
      return null;
    }

    const session: unknown = JSON.parse(
      decodedBody.toString('utf8')
    );

    if (!session || typeof session !== 'object') {
      return null;
    }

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
      !isUserRole(data.role) ||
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
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role,
      sessionVersion: data.sessionVersion
    };
  } catch {
    return null;
  }
}

