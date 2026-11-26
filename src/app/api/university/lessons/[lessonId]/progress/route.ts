import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { getLesson } from '@/lib/university-lessons';
import { recordUserActivity } from '@/lib/activity';
import { hasValidRequestOrigin } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export async function POST(request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  if (!hasValidRequestOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const session = await getAuthenticatedSession();
  if (!session) return NextResponse.json({ error: 'Please sign in to save progress.' }, { status: 401 });
  if (!getLesson((await params).lessonId)) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 });
  try {
    const key = { userId: session.id, lessonKey: (await params).lessonId };
    const result = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${session.id}), hashtext(${`lesson:${key.lessonKey}`}))::text AS locked`;
      const passed = await tx.universityQuizAttempt.findFirst({ where: { userId: session.id, lessonKey: key.lessonKey, passed: true }, select: { id: true } });
      if (!passed) return null;
      const previous = await tx.universityLessonProgress.findUnique({ where: { userId_lessonKey: key } });
      const progress = await tx.universityLessonProgress.upsert({
        where: { userId_lessonKey: key },
        create: { ...key, completed: true, completedAt: new Date() },
        update: { completed: true, completedAt: previous?.completedAt ?? new Date() },
      });
      const xpAwarded = previous?.completed ? 0 : 20;
      if (xpAwarded) await tx.user.update({ where: { id: session.id }, data: { xp: { increment: xpAwarded } } });
      return { progress, xpAwarded };
    });
    if (!result) return NextResponse.json({ error: 'Pass the lesson quiz before marking it complete.' }, { status: 403 });
    await recordUserActivity(session.id);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('University progress save failed:', error);
    return NextResponse.json({ error: 'Progress could not be saved. Check database setup.' }, { status: 503 });
  }
}

