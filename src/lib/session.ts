import { cookies } from 'next/headers';
import { prisma } from '@/lib/db';
import { SESSION_COOKIE_NAME, verifyJwt, isUserRole, type UserSession } from '@/lib/auth';

/** Resolve every request against the current database account state, not stale JWT claims. */
export async function getAuthenticatedSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  const tokenSession = token ? verifyJwt(token) : null;

  if (!tokenSession) return null;

  const user = await prisma.user.findUnique({
    where: { id: tokenSession.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isSuspended: true,
      sessionVersion: true
    },
  });

  if (
    !user ||
    user.isSuspended ||
    !isUserRole(user.role) ||
    user.sessionVersion !== tokenSession.sessionVersion
  ) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    sessionVersion: user.sessionVersion
  };
}



