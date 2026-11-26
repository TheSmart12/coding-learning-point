import { NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/session';

export const runtime = 'nodejs';

const headers = { 'Cache-Control': 'private, no-store' };

export async function GET() {
  try {
    const session = await getAuthenticatedSession();
    return NextResponse.json({ role: session?.role ?? null }, { headers });
  } catch {
    return NextResponse.json({ error: 'Session status is temporarily unavailable.' }, { status: 503, headers });
  }
}
