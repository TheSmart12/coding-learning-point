import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import type { Prisma } from '@/../generated/prisma/client';
import type { DifficultyType, TrackType } from '@/lib/types';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const TRACKS: readonly TrackType[] = [
  'FRONTEND',
  'BACKEND',
  'DATABASE',
  'DEVOPS',
  'FULLSTACK',
  'AI',
  'MOBILE',
  'CLOUD',
];

const DIFFICULTIES: readonly DifficultyType[] = [
  'BEGINNER',
  'INTERMEDIATE',
  'ADVANCED',
];

function isTrack(value: string): value is TrackType {
  return TRACKS.includes(value as TrackType);
}

function isDifficulty(value: string): value is DifficultyType {
  return DIFFICULTIES.includes(value as DifficultyType);
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002'
  );
}

async function faculty() {
  const session = await getAuthenticatedSession();

  return session &&
    (session.role === 'INSTRUCTOR' || session.role === 'ADMIN')
    ? session
    : null;
}

function bodyError(status: 400 | 413) {
  return NextResponse.json(
    {
      error:
        status === 413
          ? 'Request body too large.'
          : 'Invalid JSON request body.',
    },
    { status }
  );
}

export async function GET() {
  const session = await faculty();

  if (!session) {
    return NextResponse.json(
      { error: 'Instructor access required.' },
      { status: 403 }
    );
  }

  try {
    const courses = await prisma.course.findMany({
      where:
        session.role === 'ADMIN'
          ? {}
          : { createdById: session.id },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            modules: true,
            enrollments: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, courses });
  } catch (error) {
    console.error('Instructor course listing failed:', error);

    return NextResponse.json(
      { error: 'Could not load courses.' },
      { status: 503 }
    );
  }
}

export async function POST(req: Request) {
  if (!hasValidRequestOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403 }
    );
  }

  const session = await faculty();

  if (!session) {
    return NextResponse.json(
      { error: 'Instructor access required.' },
      { status: 403 }
    );
  }

  try {
    const parsed = await readJsonObject(req);

    if (!parsed.ok) {
      return bodyError(parsed.status);
    }

    const body = parsed.body;

    const title =
      typeof body.title === 'string' ? body.title.trim() : '';

    const description =
      typeof body.description === 'string'
        ? body.description.trim()
        : '';

    const track =
      typeof body.track === 'string'
        ? body.track.trim().toUpperCase()
        : '';

    const duration =
      body.duration === undefined
        ? 'Self-paced'
        : typeof body.duration === 'string'
          ? body.duration.trim() || 'Self-paced'
          : '';

    const difficulty =
      body.difficulty === undefined
        ? 'BEGINNER'
        : typeof body.difficulty === 'string'
          ? body.difficulty.trim().toUpperCase()
          : '';

    if (
      !title ||
      title.length > 140 ||
      !description ||
      description.length > 5000 ||
      !isTrack(track) ||
      !duration ||
      duration.length > 80 ||
      !isDifficulty(difficulty)
    ) {
      return NextResponse.json(
        {
          error:
            'Invalid course data. Check title (1-140), description (1-5000), track, difficulty and duration (1-80).',
        },
        { status: 400 }
      );
    }

    const base =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 90) || 'course';

    // Retry unique-slug collisions caused by concurrent course creation.
    for (let attempt = 0; attempt < 5; attempt++) {
      const slug =
        attempt === 0
          ? base
          : `${base}-${randomUUID().slice(0, 8)}`;

      try {
        const course = await prisma.course.create({
          data: {
            title,
            slug,
            description,
            track,
            duration,
            difficulty,
            isPublished: false,
            createdById: session.id,
          },
        });

        return NextResponse.json(
          { success: true, course },
          { status: 201 }
        );
      } catch (error) {
        if (isUniqueConstraintError(error)) {
          continue;
        }

        throw error;
      }
    }

    return NextResponse.json(
      { error: 'Could not allocate a unique course URL. Please retry.' },
      { status: 409 }
    );
  } catch (error) {
    console.error('Course creation failed:', error);

    return NextResponse.json(
      { error: 'Could not create course.' },
      { status: 503 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!hasValidRequestOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403 }
    );
  }

  const session = await faculty();

  if (!session) {
    return NextResponse.json(
      { error: 'Instructor access required.' },
      { status: 403 }
    );
  }

  try {
    const parsed = await readJsonObject(req);

    if (!parsed.ok) {
      return bodyError(parsed.status);
    }

    const body = parsed.body;
    const id =
      typeof body.id === 'string' ? body.id.trim() : '';

    if (!id || id.length > 128) {
      return NextResponse.json(
        { error: 'A valid course id is required.' },
        { status: 400 }
      );
    }

    const owned = await prisma.course.findFirst({
      where: {
        id,
        ...(session.role === 'ADMIN'
          ? {}
          : { createdById: session.id }),
      },
      select: { id: true },
    });

    if (!owned) {
      return NextResponse.json(
        { error: 'Course not found or not assigned to your account.' },
        { status: 404 }
      );
    }

    const data: Prisma.CourseUpdateInput = {};

    if (body.title !== undefined) {
      if (
        typeof body.title !== 'string' ||
        !body.title.trim() ||
        body.title.trim().length > 140
      ) {
        return NextResponse.json(
          { error: 'Course title must contain 1-140 characters.' },
          { status: 400 }
        );
      }

      data.title = body.title.trim();
    }

    if (body.description !== undefined) {
      if (
        typeof body.description !== 'string' ||
        !body.description.trim() ||
        body.description.trim().length > 5000
      ) {
        return NextResponse.json(
          { error: 'Description must contain 1-5000 characters.' },
          { status: 400 }
        );
      }

      data.description = body.description.trim();
    }

    if (body.isPublished !== undefined) {
      if (typeof body.isPublished !== 'boolean') {
        return NextResponse.json(
          { error: 'isPublished must be a boolean.' },
          { status: 400 }
        );
      }

      data.isPublished = body.isPublished;
    }

    if (!Object.keys(data).length) {
      return NextResponse.json(
        { error: 'No valid changes supplied.' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      // Use the same lock as curriculum creation.
      await tx.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtext(${id}), hashtext('clp-course-content'))::text AS locked
      `;

      // Recheck ownership after acquiring the lock.
      const stillOwned = await tx.course.findFirst({
        where: {
          id,
          ...(session.role === 'ADMIN'
            ? {}
            : { createdById: session.id }),
        },
        select: { id: true },
      });

      if (!stillOwned) {
        return { kind: 'not-found' as const };
      }

      // Validate curriculum inside the same serialized transaction.
      if (data.isPublished === true) {
        const curriculum = await tx.module.findMany({
          where: { courseId: id },
          select: {
            _count: {
              select: { lessons: true },
            },
          },
        });

        if (
          curriculum.length === 0 ||
          !curriculum.some((module) => module._count.lessons > 0)
        ) {
          return { kind: 'incomplete' as const };
        }
      }

      const course = await tx.course.update({
        where: { id },
        data,
      });

      return { kind: 'updated' as const, course };
    });

    if (result.kind === 'not-found') {
      return NextResponse.json(
        { error: 'Course not found or not assigned to your account.' },
        { status: 404 }
      );
    }

    if (result.kind === 'incomplete') {
      return NextResponse.json(
        {
          error:
            'Add at least one module and one lesson before publishing.',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      course: result.course,
    });
  } catch (error) {
    console.error('Course update failed:', error);

    return NextResponse.json(
      { error: 'Could not update course.' },
      { status: 503 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!hasValidRequestOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403 }
    );
  }

  const session = await faculty();

  if (!session) {
    return NextResponse.json(
      { error: 'Instructor access required.' },
      { status: 403 }
    );
  }

  try {
    const parsed = await readJsonObject(req);

    if (!parsed.ok) {
      return bodyError(parsed.status);
    }

    const id =
      typeof parsed.body.id === 'string'
        ? parsed.body.id.trim()
        : '';

    if (!id || id.length > 128) {
      return NextResponse.json(
        { error: 'A valid course id is required.' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      // Use the same lock as course publishing and curriculum creation.
      await tx.$queryRaw`
        SELECT pg_advisory_xact_lock(
          hashtext(${id}),
          hashtext('clp-course-content')
        )::text AS locked
      `;

      const owned = await tx.course.findFirst({
        where: {
          id,
          ...(session.role === 'ADMIN'
            ? {}
            : { createdById: session.id }),
        },
        select: { id: true },
      });

      if (!owned) {
        return { kind: 'not-found' as const };
      }

      await tx.course.update({
        where: { id: owned.id },
        data: { isPublished: false },
      });

      return { kind: 'unpublished' as const };
    });

    if (result.kind === 'not-found') {
      return NextResponse.json(
        { error: 'Course not found or not assigned to your account.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Course unpublished. Existing records preserved.',
    });
  } catch (error) {
    console.error('Course unpublish failed:', error);

    return NextResponse.json(
      { error: 'Could not unpublish course.' },
      { status: 503 }
    );
  }
}
