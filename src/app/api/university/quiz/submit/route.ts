import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { getLesson } from '@/lib/university-lessons';
import { recordUserActivity } from '@/lib/activity';
import { checkAuthRateLimit, hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const session = await getAuthenticatedSession();
    if (!session) return NextResponse.json({ error: 'Please sign in to save quiz attempts.' }, { status: 401 });
    const limit = await checkAuthRateLimit(request, `university-quiz:${session.id}`, 20, 60 * 1000, 'identity');
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Too many quiz attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfter || 60) } });
    }
    const parsed = await readJsonObject(request);
    if (!parsed.ok) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: parsed.status });
    }
    const body = parsed.body;
    if (typeof body.lessonId !== 'string' || !body.answers || typeof body.answers !== 'object' || Array.isArray(body.answers)) return NextResponse.json({ error: 'Invalid quiz submission.' }, { status: 400 });
    const lesson = getLesson(body.lessonId);
    if (!lesson) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 });
    const rawAnswers = body.answers as Record<string, unknown>;
    const answers: Record<string, number> = {};
    for (let i = 0; i < lesson.questions.length; i++) {
      const value = rawAnswers[String(i)];
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value >= lesson.questions[i].options.length) return NextResponse.json({ error: 'Answer every question with a valid option.' }, { status: 400 });
      answers[String(i)] = value;
    }
    const correctAnswers = lesson.questions.map((question, index) => answers[index] === question.answer);
    const correct = correctAnswers.filter(Boolean).length;
    const score = Math.round((correct / lesson.questions.length) * 100);
    const passed = score >= 70;
    const result = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${session.id}), hashtext(${`quiz:${lesson.id}`}))::text AS locked`;
      const previouslyPassed = passed ? await tx.universityQuizAttempt.findFirst({ where: { userId: session.id, lessonKey: lesson.id, passed: true }, select: { id: true } }) : null;
      const attempt = await tx.universityQuizAttempt.create({ data: { userId: session.id, lessonKey: lesson.id, score, total: lesson.questions.length, passed, answers: JSON.stringify(answers) } });
      const xpAwarded = passed && !previouslyPassed ? 10 : 0;
      if (xpAwarded) await tx.user.update({ where: { id: session.id }, data: { xp: { increment: xpAwarded } } });
      return { attempt, xpAwarded };
    });
    await recordUserActivity(session.id);
    const { attempt, xpAwarded } = result;
    return NextResponse.json({ success: true, attemptId: attempt.id, score, correct, total: lesson.questions.length, passed, passingScore: 70, xpAwarded, correctAnswers, explanations: lesson.questions.map(q => q.explanation) },
      { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('University quiz attempt failed:', error);
    return NextResponse.json({ error: 'Quiz attempt could not be saved. Check database setup.' }, { status: 503 });
  }
}
