import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';
import { canAccessCourse } from '@/lib/course-access';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  const session = await getAuthenticatedSession(); if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const { searchParams } = new URL(request.url); const courseId = searchParams.get('courseId'); if (!courseId) return NextResponse.json({ error: 'courseId is required.' }, { status: 400 });
  const course = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true, accessPolicy: true, isPublished: true } });
  if (!course?.isPublished || !(await canAccessCourse(course, session.id))) return NextResponse.json({ error: 'Course access denied.' }, { status: 403 });
  const rows = await prisma.lessonProgress.findMany({ where: { userId: session.id, lesson: { module: { courseId } } }, select: { lessonId: true, completed: true } });
  return NextResponse.json({ success: true, progress: rows });
}
export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const session = await getAuthenticatedSession();
    if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    const parsed = await readJsonObject(request);
    if (!parsed.ok) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: parsed.status });
    }
    const body = parsed.body;
    if (typeof body.lessonId !== 'string' || typeof body.completed !== 'boolean') return NextResponse.json({ error: 'Invalid progress payload.' }, { status: 400 });
    const completed = body.completed;
    if (!completed) return NextResponse.json({ error: 'Completed lessons cannot be reset through this endpoint.' }, { status: 400 });
    const lesson = await prisma.lesson.findUnique({ where: { id: body.lessonId }, select: { id: true, isFreePreview: true, module: { select: { course: { select: { id: true, accessPolicy: true, isPublished: true } } } } } });
    if (!lesson?.module.course.isPublished) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 });
    if (!(await canAccessCourse(lesson.module.course, session.id)) && !lesson.isFreePreview) return NextResponse.json({ error: 'Premium lesson access denied.' }, { status: 403 });
    const enrollment = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: session.id, courseId: lesson.module.course.id } } });
    if (!enrollment && session.role !== 'ADMIN' && session.role !== 'INSTRUCTOR') return NextResponse.json({ error: 'Enroll in this course before recording progress.' }, { status: 403 });
    const progress = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${session.id}), hashtext(${lesson.id}))::text AS locked`;
      const key = { userId: session.id, lessonId: lesson.id };
      const existing = await tx.lessonProgress.findUnique({
        where: { userId_lessonId: key },
        select: { completed: true },
      });
      const saved = await tx.lessonProgress.upsert({
        where: { userId_lessonId: key },
        create: { ...key, completed },
        update: { completed },
      });
      if (!existing?.completed) {
        await tx.user.update({ where: { id: session.id }, data: { xp: { increment: 20 } } });
      }
      return saved;
    });
    return NextResponse.json({ success: true, progress });
  } catch (error) { console.error('Progress update failed:', error); return NextResponse.json({ error: 'Could not record progress.' }, { status: 503 }); }
}
