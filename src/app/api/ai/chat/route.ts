import { NextResponse } from 'next/server';
import {
  checkAuthRateLimit,
  hasValidRequestOrigin,
  readJsonObject
} from '@/lib/rate-limit';

export const runtime = 'nodejs';

const MAX_MESSAGE_LENGTH = 4000;

export async function POST(req: Request) {
  try {
    if (!hasValidRequestOrigin(req)) {
      return NextResponse.json(
        { success: false, error: 'Invalid request origin.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const limit = await checkAuthRateLimit(
      req,
      'pointai-chat',
      20,
      60 * 1000
    );

    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Cache-Control': 'no-store',
            'Retry-After': String(limit.retryAfter || 60)
          }
        }
      );
    }

    const parsed = await readJsonObject(req, MAX_MESSAGE_LENGTH * 6 + 256);

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, error: 'Invalid request body.' },
        { status: parsed.status, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const message = parsed.body.message;

    if (
      typeof message !== 'string' ||
      message.trim().length < 1 ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      return NextResponse.json(
        { success: false, error: 'Message must contain 1-4000 characters.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const lower = message.trim().toLowerCase();

    let reply = 'Topic help covers React Server Components, application security, certificates, and portfolio projects. Use global search for other topics.';
    let resource: { href: string; label: string } | undefined;
    if (/\brsc\b|server components?/.test(lower)) {
      reply = 'Server Components run on the server in the Next.js App Router. Use a Client Component for browser APIs, local state, or event handlers. The React study guide shows where to draw that boundary.';
      resource = { href: '/study-guides/react', label: 'React and Next.js study guide' };
    } else if (/\b(certificates?|certs?)\b/.test(lower)) {
      reply = 'To request a University certificate, complete every published lesson in the programme and pass each lesson quiz. Practice quizzes provide practice results.';
      resource = { href: '/university', label: 'University track' };
    } else if (/\b(projects?|portfolio)\b/.test(lower)) {
      reply = 'Start with a beginner project in the portfolio catalogue. Read the architecture overview, check the required tools, and work through the milestones in order.';
      resource = { href: '/projects', label: 'Portfolio projects' };
    } else if (/\b(jwt|auth|authentication|authorization|sessions?|security)\b/.test(lower)) {
      reply = 'Authentication confirms who is signed in. Authorization checks what that account may do. The application security guide covers both checks and how to test them.';
      resource = { href: '/study-guides/security', label: 'Application security study guide' };
    }

    return NextResponse.json({ success: true, reply, resource }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ success: false, error: 'Learning help is temporarily unavailable.' }, { status: 503 });
  }
}

