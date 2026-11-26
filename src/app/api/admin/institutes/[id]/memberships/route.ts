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
  const { userId, role, isActive } = parsed.body;
  if (typeof userId !== 'string' || !userId.trim() || userId.length > 128 || !['OWNER','INSTRUCTOR','STUDENT'].includes(String(role)) || typeof isActive !== 'boolean') return NextResponse.json({ error: 'Invalid membership.' }, { status: 400 });
  const [org, user] = await Promise.all([prisma.organization.findUnique({ where: { id }, select: { id: true } }), prisma.user.findUnique({ where: { id: userId }, select: { id: true } })]);
  if (!org || !user) return NextResponse.json({ error: 'Institute or user not found.' }, { status: 404 });
  const membership = await prisma.organizationMembership.upsert({ where: { organizationId_userId: { organizationId: id, userId } }, create: { organizationId: id, userId, role: String(role), isActive }, update: { role: String(role), isActive } });
  return NextResponse.json({ success: true, membership });
}
