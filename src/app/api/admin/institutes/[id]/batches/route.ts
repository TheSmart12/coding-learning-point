import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';
export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };
export async function GET(_request: Request, { params }: Ctx) {
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const batches = await prisma.instituteBatch.findMany({ where: { organizationId: id }, orderBy: { createdAt: 'desc' }, include: { _count: { select: { memberships: true } } } });
  return NextResponse.json({ batches }, { headers: { 'Cache-Control': 'private, no-store' } });
}
export async function POST(request: Request, { params }: Ctx) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const parsed = await readJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: 'Invalid body' }, { status: parsed.status });
  const name = typeof parsed.body.name === 'string' ? parsed.body.name.trim() : '';
  if (name.length < 2 || name.length > 100) return NextResponse.json({ error: 'Invalid batch name' }, { status: 400 });
  const { id } = await params;
  const org = await prisma.organization.findUnique({ where: { id }, select: { id: true } });
  if (!org) return NextResponse.json({ error: 'Institute not found' }, { status: 404 });
  try {
    const batch = await prisma.instituteBatch.create({ data: { organizationId: id, name } });
    return NextResponse.json({ batch }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Batch name already exists or database unavailable' }, { status: 409 }); }
}
