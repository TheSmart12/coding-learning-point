import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';
export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };
export async function GET(_request: Request, { params }: Ctx) {
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const { id } = await params;
  const institute = await prisma.organization.findUnique({ where: { id }, include: { memberships: { select: { userId: true, role: true, isActive: true } }, courseGrants: { select: { courseId: true, isActive: true } } } });
  if (!institute) return NextResponse.json({ error: 'Institute not found.' }, { status: 404 });
  return NextResponse.json({ success: true, institute }, { headers: { 'Cache-Control': 'private, no-store' } });
}
export async function PATCH(request: Request, { params }: Ctx) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const parsed = await readJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: 'Invalid body.' }, { status: parsed.status });
  const { id } = await params;
  if (typeof parsed.body.isActive !== 'boolean') return NextResponse.json({ error: 'isActive must be boolean.' }, { status: 400 });
  try {
    const institute = await prisma.organization.update({ where: { id }, data: { isActive: parsed.body.isActive } });
    return NextResponse.json({ success: true, institute });
  } catch { return NextResponse.json({ error: 'Institute not found.' }, { status: 404 }); }
}
