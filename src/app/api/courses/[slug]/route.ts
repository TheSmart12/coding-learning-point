import { NextResponse } from 'next/server';
import { COURSES } from '@/lib/data';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin } from '@/lib/rate-limit';
import { canAccessCourse, redactCourseLessons } from '@/lib/course-access';

export const runtime = 'nodejs';
type Context = { params: Promise<{ slug: string }> };
const modules = { orderBy: { order: 'asc' as const }, include: { lessons: { orderBy: { order: 'asc' as const } } } };

export async function GET(_request: Request, { params }: Context) {
  const { slug } = await params;
  if (!slug || slug.length > 140) return NextResponse.json({ error: 'Invalid course.' }, { status: 400 });
  try {
    const course = await prisma.course.findUnique({ where: { slug }, include: { modules } });
    if (!course) {
      // A GET must not create database records. Legacy catalogue entries remain read-only
      // until explicitly imported by an administrator-controlled migration.
      const legacy = COURSES.find(c => c.slug === slug);
      if (!legacy) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
      return NextResponse.json({
        success: true, course: { ...legacy, accessPolicy: 'PUBLIC_FREE', isPublished: true },
        accessGranted: true, enrolled: false, completedLessonIds: [], databaseCourse: false,
      }, { headers: { 'Cache-Control': 'private, no-store' } });
    }
    if (!course || !course.isPublished) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    const session = await getAuthenticatedSession();
    const allowed = await canAccessCourse(course, session?.id);
    const enrollment = session ? await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: session.id, courseId: course.id } } }) : null;
    const progress = session && allowed ? await prisma.lessonProgress.findMany({
      where: { userId: session.id, lesson: { module: { courseId: course.id } }, completed: true },
      select: { lessonId: true },
    }) : [];
    return NextResponse.json({
      success: true, course: redactCourseLessons(course, allowed),
      accessGranted: allowed, enrolled: !!enrollment,
      completedLessonIds: progress.map(p => p.lessonId), databaseCourse: true,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Course detail failed:', error);
    return NextResponse.json({ error: 'Could not load course.' }, { status: 503 });
  }
}

export async function POST(request: Request, { params }: Context) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const { slug } = await params;
  const session = await getAuthenticatedSession();
  if (!session) return NextResponse.json({ error: 'Please log in to enroll.' }, { status: 401 });
  try {
    const course = await prisma.course.findUnique({ where: { slug }, select: { id: true, isPublished: true, accessPolicy: true } });
    if (!course?.isPublished) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    if (!(await canAccessCourse(course, session.id))) return NextResponse.json({ error: 'Premium course access requires an active entitlement.' }, { status: 403 });
    await prisma.enrollment.upsert({ where: { userId_courseId: { userId: session.id, courseId: course.id } }, create: { userId: session.id, courseId: course.id }, update: {} });
    return NextResponse.json({ success: true, enrolled: true });
  } catch (error) {
    console.error('Course enrollment failed:', error);
    return NextResponse.json({ error: 'Enrollment unavailable.' }, { status: 503 });
  }
}
