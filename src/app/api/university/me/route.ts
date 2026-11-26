import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
export const runtime = 'nodejs';
export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  try {
    const [profile, completedLessons, quizAttempts, submissions, pendingSubmissions, gradedSubmissions, recentAttempts] = await Promise.all([
      prisma.user.findUnique({ where: { id: session.id }, select: { name: true, xp: true, streak: true } }),
      prisma.universityLessonProgress.count({ where: { userId: session.id, completed: true } }),
      prisma.universityQuizAttempt.count({ where: { userId: session.id } }),
      prisma.assignmentSubmission.count({ where: { userId: session.id } }),
      prisma.assignmentSubmission.count({ where: { userId: session.id, status: 'PENDING' } }),
      prisma.assignmentSubmission.count({ where: { userId: session.id, status: 'GRADED' } }),
      prisma.universityQuizAttempt.findMany({ where: { userId: session.id }, orderBy: { createdAt: 'desc' }, take: 5, select: { lessonKey: true, score: true, total: true, passed: true, createdAt: true } }),
    ]);
    return NextResponse.json({ success: true, profile: profile ?? { name: session.name, xp: 0, streak: 0 }, summary: { completedLessons, quizAttempts, submissions, pendingSubmissions, gradedSubmissions }, recentAttempts }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('University student summary failed:', error);
    return NextResponse.json({ error: 'Could not load student summary.' }, { status: 503 });
  }
}
