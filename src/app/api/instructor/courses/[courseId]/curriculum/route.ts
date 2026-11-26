import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';

export const runtime = 'nodejs';

type RouteContext = { params: Promise<{ courseId: string }> };

async function faculty() {
  const session = await getAuthenticatedSession();
  return session && (session.role === 'INSTRUCTOR' || session.role === 'ADMIN')
    ? session
    : null;
}

function validText(value: unknown, min: number, max: number): value is string {
  return typeof value === 'string' &&
    value.trim().length >= min &&
    value.trim().length <= max;
}

function validId(value: unknown): value is string {
  return typeof value === 'string' &&
    value.trim().length > 0 &&
    value.trim().length <= 128;
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002';
}

function failure(error: unknown, operation: string) {
  if (isUniqueConstraintError(error)) {
    return NextResponse.json(
      { error: 'An item with this ordering already exists. Please retry.' },
      { status: 409 }
    );
  }

  console.error(`${operation}:`, error);
  return NextResponse.json(
    { error: 'Could not complete the curriculum operation.' },
    { status: 503 }
  );
}

export async function GET(_req: Request, context: RouteContext) {
  const session = await faculty();
  if (!session) {
    return NextResponse.json({ error: 'Instructor access required.' }, { status: 403 });
  }

  try {
    const { courseId } = await context.params;
    if (!validId(courseId)) {
      return NextResponse.json({ error: 'Invalid course ID.' }, { status: 400 });
    }

    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        ...(session.role === 'ADMIN' ? {} : { createdById: session.id }),
      },
      select: { id: true },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found or not assigned to your account.' },
        { status: 404 }
      );
    }

    const modules = await prisma.module.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            title: true,
            slug: true,
            duration: true,
            content: true,
            order: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, modules });
  } catch (error) {
    return failure(error, 'Curriculum GET failed');
  }
}

export async function POST(req: Request, context: RouteContext) {
  if (!hasValidRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await faculty();
  if (!session) {
    return NextResponse.json({ error: 'Instructor access required.' }, { status: 403 });
  }

  try {
    const { courseId } = await context.params;
    if (!validId(courseId)) {
      return NextResponse.json({ error: 'Invalid course ID.' }, { status: 400 });
    }

    const parsed = await readJsonObject(req, 160 * 1024);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: parsed.status === 413 ? 'Request body too large.' : 'Invalid JSON request body.' },
        { status: parsed.status }
      );
    }

    const body = parsed.body;
    if (body.kind !== 'module' && body.kind !== 'lesson') {
      return NextResponse.json({ error: 'kind must be module or lesson.' }, { status: 400 });
    }

    if (!validText(body.title, 1, 140)) {
      return NextResponse.json(
        { error: 'Title must contain 1 to 140 characters.' },
        { status: 400 }
      );
    }

    if (body.kind === 'lesson') {
      if (!validId(body.moduleId)) {
        return NextResponse.json({ error: 'A valid module ID is required.' }, { status: 400 });
      }
      if (!validText(body.content, 1, 30000)) {
        return NextResponse.json(
          { error: 'Lesson content must contain 1 to 30000 characters.' },
          { status: 400 }
        );
      }
      if (body.duration !== undefined && !validText(body.duration, 1, 40)) {
        return NextResponse.json(
          { error: 'Duration must contain 1 to 40 characters.' },
          { status: 400 }
        );
      }
    }

    const kind = body.kind as 'module' | 'lesson';
    const title = (body.title as string).trim();
    const moduleId = kind === 'lesson' ? (body.moduleId as string) : '';
    const content = kind === 'lesson' ? (body.content as string).trim() : '';
    const duration = kind === 'lesson' && typeof body.duration === 'string'
      ? body.duration.trim()
      : '15 min';
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        ...(session.role === 'ADMIN' ? {} : { createdById: session.id }),
      },
      select: { id: true },
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Serialize all curriculum ordering changes for this course.
      await tx.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtext(${course.id}), hashtext('clp-course-content'))::text AS locked
      `;

      const stillOwned = await tx.course.findFirst({
        where: {
          id: course.id,
          ...(session.role === 'ADMIN' ? {} : { createdById: session.id }),
        },
        select: { id: true },
      });

      if (!stillOwned) {
        throw new Error('COURSE_ACCESS_REVOKED');
      }

      if (kind === 'module') {
        const order = await tx.module.count({ where: { courseId: course.id } }) + 1;
        const moduleRecord = await tx.module.create({
          data: { courseId: course.id, title: title, order },
        });
        return { kind: 'module' as const, record: moduleRecord };
      }

      const moduleRecord = await tx.module.findFirst({
        where: { id: moduleId, courseId: course.id },
        select: { id: true },
      });

      if (!moduleRecord) {
        throw new Error('MODULE_NOT_IN_COURSE');
      }

      const order = await tx.lesson.count({
        where: { moduleId: moduleRecord.id },
      }) + 1;

      const baseSlug = title.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 100) || 'lesson';

      const lesson = await tx.lesson.create({
        data: {
          moduleId: moduleRecord.id,
          title: title,
          slug: `${baseSlug}-${order}`,
          duration: duration,
          content: content,
          order,
        },
      });

      return { kind: 'lesson' as const, record: lesson };
    });

    return NextResponse.json(
      result.kind === 'module'
        ? { success: true, module: result.record }
        : { success: true, lesson: result.record },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'COURSE_ACCESS_REVOKED') {
      return NextResponse.json({ error: 'Course access is no longer available.' }, { status: 404 });
    }
    if (error instanceof Error && error.message === 'MODULE_NOT_IN_COURSE') {
      return NextResponse.json({ error: 'Module does not belong to this course.' }, { status: 400 });
    }
    return failure(error, 'Curriculum POST failed');
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  if (!hasValidRequestOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = await faculty();
  if (!session) {
    return NextResponse.json({ error: 'Instructor access required.' }, { status: 403 });
  }

  try {
    const { courseId } = await context.params;
    if (!validId(courseId)) {
      return NextResponse.json({ error: 'Invalid course ID.' }, { status: 400 });
    }

    const parsed = await readJsonObject(req, 160 * 1024);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: parsed.status === 413 ? 'Request body too large.' : 'Invalid JSON request body.' },
        { status: parsed.status }
      );
    }

    const body = parsed.body;
    if (!validId(body.id) || (body.kind !== 'module' && body.kind !== 'lesson')) {
      return NextResponse.json({ error: 'Valid item ID and kind are required.' }, { status: 400 });
    }

    const itemId = body.id as string;
    const kind = body.kind as 'module' | 'lesson';

    const data: { title?: string; content?: string; duration?: string } = {};

    if (kind === 'module') {
      if (!validText(body.title, 1, 140)) {
        return NextResponse.json(
          { error: 'Module title must contain 1 to 140 characters.' },
          { status: 400 }
        );
      }
      data.title = body.title.trim();
    } else {
      if (Object.hasOwn(body, 'title')) {
        if (!validText(body.title, 1, 140)) {
          return NextResponse.json({ error: 'Lesson title must contain 1 to 140 characters.' }, { status: 400 });
        }
        data.title = body.title.trim();
      }

      if (Object.hasOwn(body, 'content')) {
        if (!validText(body.content, 1, 30000)) {
          return NextResponse.json({ error: 'Lesson content must contain 1 to 30000 characters.' }, { status: 400 });
        }
        data.content = body.content.trim();
      }

      if (Object.hasOwn(body, 'duration')) {
        if (!validText(body.duration, 1, 40)) {
          return NextResponse.json({ error: 'Duration must contain 1 to 40 characters.' }, { status: 400 });
        }
        data.duration = body.duration.trim();
      }

      if (!Object.keys(data).length) {
        return NextResponse.json({ error: 'No lesson changes supplied.' }, { status: 400 });
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // Lock the course row so ownership cannot change during this update.
      const lockedCourses = session.role === 'ADMIN'
        ? await tx.$queryRaw<Array<{ id: string }>>`
            SELECT "id" FROM "Course" WHERE "id" = ${courseId} FOR UPDATE
          `
        : await tx.$queryRaw<Array<{ id: string }>>`
            SELECT "id" FROM "Course"
            WHERE "id" = ${courseId} AND "createdById" = ${session.id}
            FOR UPDATE
          `;

      if (lockedCourses.length !== 1) {
        return { kind: 'course-not-found' as const };
      }

      if (kind === 'module') {
        const item = await tx.module.findFirst({
          where: { id: itemId, courseId },
          select: { id: true },
        });

        if (!item) {
          return { kind: 'item-not-found' as const };
        }

        const updated = await tx.module.update({
          where: { id: item.id },
          data: { title: data.title! },
        });

        return { kind: 'module' as const, item: updated };
      }

      const item = await tx.lesson.findFirst({
        where: { id: itemId, module: { courseId } },
        select: { id: true },
      });

      if (!item) {
        return { kind: 'item-not-found' as const };
      }

      const updated = await tx.lesson.update({
        where: { id: item.id },
        data,
      });

      return { kind: 'lesson' as const, item: updated };
    });

    if (result.kind === 'course-not-found') {
      return NextResponse.json(
        { error: 'Course not found or not assigned to your account.' },
        { status: 404 }
      );
    }

    if (result.kind === 'item-not-found') {
      return NextResponse.json({ error: 'Module or lesson not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      [result.kind]: result.item,
    });
  } catch (error) {
    return failure(error, 'Curriculum PATCH failed');
  }
}
