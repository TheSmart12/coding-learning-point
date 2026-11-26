import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';
export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };
export async function PUT(request: Request, { params }: Ctx) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const parsed = await readJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: 'Invalid body.' }, { status: parsed.status });
  const { id } = await params;
  const { courseId, isActive } = parsed.body;
  if (typeof courseId !== 'string' || courseId.length > 128 || typeof isActive !== 'boolean') return NextResponse.json({ error: 'Invalid course grant.' }, { status: 400 });
  const [org, course] = await Promise.all([prisma.organization.findUnique({ where: { id }, select: { id: true } }), prisma.course.findUnique({ where: { id: courseId }, select: { id: true, accessPolicy: true } })]);
  if (!org || !course) return NextResponse.json({ error: 'Institute or course not found.' }, { status: 404 });
  if (course.accessPolicy !== 'INSTITUTE_PREMIUM') return NextResponse.json({ error: 'Course must have INSTITUTE_PREMIUM policy.' }, { status: 409 });
  const grant = await prisma.organizationCourseGrant.upsert({ where: { organizationId_courseId: { organizationId: id, courseId } }, create: { organizationId: id, courseId, isActive }, update: { isActive } });
  return NextResponse.json({ success: true, grant });
}
