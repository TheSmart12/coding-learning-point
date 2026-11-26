import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';

export const runtime = 'nodejs';

// JSON can encode a UTF-16 code unit as six bytes, plus object overhead.
const MAX_BODY_BYTES = 5_000 * 6 + 1024;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasValidRequestOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const session = await getAuthenticatedSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (session.role !== 'ADMIN') return NextResponse.json({ error: 'Administrator access required until assignment ownership is configured.' }, { status: 403 });

  try {
    const parsed = await readJsonObject(request, MAX_BODY_BYTES);
    if (!parsed.ok) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: parsed.status });
    }
    const body = parsed.body;
    const score = body.score;
    const feedback = typeof body.feedback === 'string' ? body.feedback.trim() : '';
    if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 100) return NextResponse.json({ error: 'Score must be a whole number from 0 to 100.' }, { status: 400 });
    if (feedback.length > 5000) return NextResponse.json({ error: 'Feedback cannot exceed 5,000 characters.' }, { status: 400 });
    const existing = await prisma.assignmentSubmission.findUnique({ where: { id: (await params).id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
    const submission = await prisma.assignmentSubmission.update({
      where: { id: (await params).id },
      data: { score, feedback, status: 'GRADED', gradedAt: new Date(), gradedById: session.id },
      select: { id: true, score: true, feedback: true, status: true, gradedAt: true },
    });
    return NextResponse.json({ success: true, submission });
  } catch (error) {
    console.error('Assignment grading failed:', error);
    return NextResponse.json({ error: 'Could not save grading.' }, { status: 503 });
  }
}
