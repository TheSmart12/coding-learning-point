import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkAuthRateLimit } from '@/lib/rate-limit';
export const runtime = 'nodejs';
const headers = { 'Cache-Control': 'no-store' };
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.trim();
  if (!/^[A-Za-z0-9-]{1,100}$/.test(code)) {
    return NextResponse.json({ success: false, verified: false, error: 'Invalid certificate ID.' }, { status: 400, headers });
  }
  try {
    const limit = await checkAuthRateLimit(request, 'certificate-verification', 15, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ success: false, verified: false, error: 'Too many verification requests.' }, {
        status: 429,
        headers: { ...headers, 'Retry-After': String(limit.retryAfter ?? 60) },
      });
    }
    const certificate = await prisma.certificate.findUnique({ where: { code } });
    if (!certificate) return NextResponse.json({ success: false, verified: false, error: 'Certificate not found.' }, { status: 404, headers });
    return NextResponse.json({ success: true, verified: true, certificate: {
      code: certificate.code, recipientName: certificate.recipientName, courseTitle: certificate.courseTitle,
      issuedAt: certificate.issuedAt, issuer: 'Coding Learning Point',
    } }, { headers });
  } catch {
    return NextResponse.json({ success: false, verified: false, error: 'Verification service unavailable.' }, { status: 503, headers });
  }
}
