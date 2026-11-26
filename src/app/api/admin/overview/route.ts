import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
export const runtime = 'nodejs';
export async function GET() {
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  try {
    const [users, courses, publishedCourses, submissions, pendingSubmissions, certificates] = await Promise.all([
      prisma.user.count(), prisma.course.count(), prisma.course.count({ where: { isPublished: true } }),
      prisma.assignmentSubmission.count(), prisma.assignmentSubmission.count({ where: { status: 'PENDING' } }), prisma.certificate.count(),
    ]);
    return NextResponse.json({ success: true, metrics: { users, courses, publishedCourses, submissions, pendingSubmissions, certificates } });
  } catch (error) {
    console.error('Admin overview failed:', error);
    return NextResponse.json({ error: 'Could not load platform metrics.' }, { status: 503 });
  }
}
