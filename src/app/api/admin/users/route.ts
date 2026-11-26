import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isUserRole } from '@/lib/auth';
import { getAuthenticatedSession } from '@/lib/session';
import type { Prisma } from '../../../../../generated/prisma/client';
import {
  hasValidRequestOrigin,
  readJsonObject
} from '@/lib/rate-limit';

export const runtime = 'nodejs';

async function adminSession() {
  const session = await getAuthenticatedSession();
  return session?.role === 'ADMIN' ? session : null;
}

export async function GET() {
  const session = await adminSession();

  if (!session) {
    return NextResponse.json(
      { error: 'Administrator access required.' },
      { status: 403 }
    );
  }

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        xp: true,
        streak: true,
        isSuspended: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });

    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.error('Admin user list failed:', error);

    return NextResponse.json(
      { error: 'Could not load users.' },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!hasValidRequestOrigin(request)) {
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const session = await adminSession();

  if (!session) {
    return NextResponse.json(
      { error: 'Administrator access required.' },
      { status: 403 }
    );
  }

  try {
    const parsed = await readJsonObject(request);

    if (!parsed.ok) {
      return NextResponse.json(
        { error: 'Invalid or oversized request body.' },
        { status: parsed.status }
      );
    }

    const payload = parsed.body;
    const id = typeof payload.id === 'string' ? payload.id : '';

    if (!id) {
      return NextResponse.json(
        { error: 'User id is required.' },
        { status: 400 }
      );
    }

    if (
      id === session.id &&
      (
        (payload.role !== undefined && payload.role !== 'ADMIN') ||
        payload.isSuspended === true
      )
    ) {
      return NextResponse.json(
        { error: 'You cannot remove or suspend your own administrator account.' },
        { status: 400 }
      );
    }

    const data: Prisma.UserUpdateInput = {};

    if (payload.role !== undefined) {
      if (
        typeof payload.role !== 'string' ||
        !isUserRole(payload.role)
      ) {
        return NextResponse.json(
          { error: 'Invalid role.' },
          { status: 400 }
        );
      }

      data.role = payload.role;
    }

    if (payload.isSuspended !== undefined) {
      if (typeof payload.isSuspended !== 'boolean') {
        return NextResponse.json(
          { error: 'Invalid account status.' },
          { status: 400 }
        );
      }

      data.isSuspended = payload.isSuspended;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: 'No supported changes supplied.' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const existingUser = await tx.user.findUnique({
          where: { id },
          select: {
            id: true,
            role: true,
            isSuspended: true,
          },
        });

        if (!existingUser) {
          return { status: 'NOT_FOUND' as const };
        }

        const remainsActiveAdmin =
          (data.role ?? existingUser.role) === 'ADMIN' &&
          (data.isSuspended ?? existingUser.isSuspended) === false;

        const isCurrentlyActiveAdmin =
          existingUser.role === 'ADMIN' &&
          !existingUser.isSuspended;

        if (isCurrentlyActiveAdmin && !remainsActiveAdmin) {
          const activeAdminCount = await tx.user.count({
            where: {
              role: 'ADMIN',
              isSuspended: false,
            },
          });

          if (activeAdminCount <= 1) {
            return { status: 'LAST_ADMIN' as const };
          }
        }

        const sessionChanged =
          (data.role !== undefined && data.role !== existingUser.role) ||
          (data.isSuspended !== undefined &&
            data.isSuspended !== existingUser.isSuspended);

        const updateData: Prisma.UserUpdateInput = {
          ...data,
          ...(sessionChanged
            ? { sessionVersion: { increment: 1 } }
            : {})
        };

        const user = await tx.user.update({
          where: { id },
          data: updateData,
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isSuspended: true,
          },
        });

        return { status: 'UPDATED' as const, user };
      },
      { isolationLevel: 'Serializable' }
    );

    if (result.status === 'NOT_FOUND') {
      return NextResponse.json(
        { error: 'User account not found.' },
        { status: 404 }
      );
    }

    if (result.status === 'LAST_ADMIN') {
      return NextResponse.json(
        { error: 'The last active administrator cannot be demoted or suspended.' },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      user: result.user,
    });
  } catch (error) {
    console.error('Admin user update failed:', error);

    return NextResponse.json(
      { error: 'Could not update user. Please try again.' },
      { status: 503 }
    );
  }
}

