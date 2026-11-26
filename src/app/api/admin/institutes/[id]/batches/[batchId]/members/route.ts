import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';
export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string; batchId: string }> };
export async function PUT(request: Request, { params }: Ctx) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const parsed = await readJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: 'Invalid body' }, { status: parsed.status });
  const userId = parsed.body.userId;
  const isActive = parsed.body.isActive;
  if (typeof userId !== 'string' || !userId.trim() || userId.length > 128 || typeof isActive !== 'boolean') return NextResponse.json({ error: 'Invalid member' }, { status: 400 });
  const { id, batchId } = await params;
  const batch = await prisma.instituteBatch.findFirst({ where: { id: batchId, organizationId: id, isActive: true, organization: { isActive: true } }, select: { id: true } });
  if (!batch) return NextResponse.json({ error: 'Batch not found or inactive' }, { status: 404 });
  const membership = await prisma.organizationMembership.findUnique({ where: { organizationId_userId: { organizationId: id, userId } }, select: { id: true, isActive: true, role: true } });
  if (!membership?.isActive || membership.role !== 'STUDENT') return NextResponse.json({ error: 'Active institute student membership required' }, { status: 403 });
  const record = await prisma.instituteBatchMembership.upsert({
    where: { batchId_organizationMembershipId: { batchId, organizationMembershipId: membership.id } },
    create: { batchId, organizationMembershipId: membership.id, isActive }, update: { isActive },
  });
  return NextResponse.json({ success: true, membership: record });
}
