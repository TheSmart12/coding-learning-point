import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { getLesson } from '@/lib/university-lessons';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';

export const runtime = 'nodejs';

// JSON can encode a UTF-16 code unit as six bytes, plus object overhead.
const MAX_BODY_BYTES = 20_000 * 6 + 1024;
export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const session = await getAuthenticatedSession();
  if (!session) return NextResponse.json({ error: 'Please sign in before submitting an assignment.' }, { status: 401 });
  try {
    const parsed = await readJsonObject(request, MAX_BODY_BYTES);
    if (!parsed.ok) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: parsed.status });
    }
    const body = parsed.body;
    if (typeof body.lessonId !== 'string' || typeof body.response !== 'string') return NextResponse.json({ error: 'Invalid assignment submission.' }, { status: 400 });
    if (!getLesson(body.lessonId)) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 });
    const response = body.response.trim();
    if (response.length < 20 || response.length > 20000) return NextResponse.json({ error: 'Submission must be between 20 and 20,000 characters.' }, { status: 400 });
    const submission = await prisma.assignmentSubmission.create({ data: { userId: session.id, lessonKey: body.lessonId, response } });
    return NextResponse.json({ success: true, submission: { id: submission.id, status: submission.status, submittedAt: submission.submittedAt } }, { status: 201 });
  } catch (error) {
    console.error('Assignment submission failed:', error);
    return NextResponse.json({ error: 'Submission could not be saved. Check database setup.' }, { status: 503 });
  }
}
export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  try {
    const submissions = await prisma.assignmentSubmission.findMany({ where: session.role === 'ADMIN' ? {} : { userId: session.id }, orderBy: { submittedAt: 'desc' }, take: 100, select: { id: true, userId: true, lessonKey: true, response: true, status: true, score: true, feedback: true, submittedAt: true, gradedAt: true } });
    return NextResponse.json({ success: true, submissions });
  } catch (error) {
    console.error('Assignment list failed:', error);
    return NextResponse.json({ error: 'Could not load submissions.' }, { status: 503 });
  }
}
