import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';
import { isAccessPolicy } from '@/lib/course-access';
export const runtime = 'nodejs';
export async function PATCH(request: Request) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const parsed = await readJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: 'Invalid body.' }, { status: parsed.status });
  const { courseId, accessPolicy, lessonId, isFreePreview } = parsed.body;
  if (typeof courseId !== 'string' || courseId.length > 128) return NextResponse.json({ error: 'Invalid course id.' }, { status: 400 });
  if (lessonId !== undefined) {
    if (typeof lessonId !== 'string' || typeof isFreePreview !== 'boolean') return NextResponse.json({ error: 'Invalid lesson preview.' }, { status: 400 });
    const result = await prisma.lesson.updateMany({ where: { id: lessonId, module: { courseId } }, data: { isFreePreview } });
    return NextResponse.json({ success: result.count === 1 }, { status: result.count ? 200 : 404 });
  }
  if (!isAccessPolicy(accessPolicy)) return NextResponse.json({ error: 'Invalid access policy.' }, { status: 400 });
  const result = await prisma.course.updateMany({ where: { id: courseId }, data: { accessPolicy } });
  return NextResponse.json({ success: result.count === 1 }, { status: result.count ? 200 : 404 });
}
