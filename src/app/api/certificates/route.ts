import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { getPublishedLessons } from '@/lib/university-lessons';
import { hasValidRequestOrigin } from '@/lib/rate-limit';

export const runtime = 'nodejs';
const courseTitle = 'Coding Learning Point Engineering Programme';
const privateHeaders = { 'Cache-Control': 'private, no-store' };

export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403, headers: privateHeaders });
  const session = await getAuthenticatedSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: privateHeaders });
  try {
    const lessons = getPublishedLessons();
    if (lessons.length === 0) return NextResponse.json({ error: 'No published lessons are available.' }, { status: 409, headers: privateHeaders });
    const certificate = await prisma.$transaction(async (tx) => {
      // Serialize issuance for the same user/programme, including concurrent requests.
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${session.id}), hashtext(${courseTitle}))::text AS locked`;
      const existing = await tx.certificate.findFirst({ where: { userId: session.id, courseTitle } });
      if (existing) return { status: 'existing' as const, certificate: existing };
      const lessonKeys = lessons.map((lesson) => lesson.id);
      const completed = await tx.universityLessonProgress.findMany({
        where: { userId: session.id, lessonKey: { in: lessonKeys }, completed: true }, select: { lessonKey: true },
      });
      const passed = await tx.universityQuizAttempt.findMany({
        where: { userId: session.id, lessonKey: { in: lessonKeys }, passed: true }, select: { lessonKey: true },
      });
      const completedKeys = new Set(completed.map((item) => item.lessonKey));
      const passedKeys = new Set(passed.map((item) => item.lessonKey));
      if (lessonKeys.some((key) => !completedKeys.has(key) || !passedKeys.has(key))) {
        return { status: 'incomplete' as const, completed: completedKeys.size, passed: passedKeys.size, required: lessonKeys.length };
      }
      const issued = await tx.certificate.create({
        data: {
          code: `CLP-${randomBytes(12).toString('hex').toUpperCase()}`,
          userId: session.id,
          courseTitle,
          recipientName: session.name,
        },
      });
      return { status: 'created' as const, certificate: issued };
    });
    if (certificate.status === 'incomplete') {
      return NextResponse.json({ error: 'Complete and pass the quiz for every published lesson.', ...certificate }, { status: 403, headers: privateHeaders });
    }
    return NextResponse.json({ success: true, certificate: certificate.certificate }, {
      status: certificate.status === 'created' ? 201 : 200, headers: privateHeaders,
    });
  } catch (error) {
    console.error('Certificate issue failed:', error);
    return NextResponse.json({ error: 'Certificate could not be issued.' }, { status: 503, headers: privateHeaders });
  }
}

export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: privateHeaders });
  try {
    const certificates = await prisma.certificate.findMany({ where: { userId: session.id }, orderBy: { issuedAt: 'desc' } });
    return NextResponse.json({ success: true, certificates }, { headers: privateHeaders });
  } catch {
    return NextResponse.json({ error: 'Could not load certificates.' }, { status: 503, headers: privateHeaders });
  }
}
