import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAuthenticatedSession } from '@/lib/session';
import { hasValidRequestOrigin, readJsonObject } from '@/lib/rate-limit';
export const runtime = 'nodejs';

export async function GET() {
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const institutes = await prisma.organization.findMany({ orderBy: { createdAt: 'desc' }, include: { _count: { select: { memberships: true, courseGrants: true } } } });
  return NextResponse.json({ success: true, institutes }, { headers: { 'Cache-Control': 'private, no-store' } });
}
export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const session = await getAuthenticatedSession();
  if (session?.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const parsed = await readJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: 'Invalid body.' }, { status: parsed.status });
  const name = typeof parsed.body.name === 'string' ? parsed.body.name.trim() : '';
  const slug = typeof parsed.body.slug === 'string' ? parsed.body.slug.trim() : '';
  if (name.length < 2 || name.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return NextResponse.json({ error: 'Invalid institute name or slug.' }, { status: 400 });
  try {
    const institute = await prisma.organization.create({ data: { name, slug } });
    return NextResponse.json({ success: true, institute }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Could not create institute (slug may exist).' }, { status: 409 }); }
}
