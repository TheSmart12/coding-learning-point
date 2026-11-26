import { NextResponse } from 'next/server';
import { readBookChapter } from '@/lib/book-reader';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store' };
type Context = { params: Promise<{ bookSlug: string; chapterSlug: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { bookSlug, chapterSlug } = await params;
  try {
    const result = await readBookChapter(bookSlug, chapterSlug);
    switch (result.status) {
      case 'not-found':
        return NextResponse.json({ error: 'Chapter not found.' }, { status: 404, headers });
      case 'sign-in':
        return NextResponse.json({ error: 'Please sign in.' }, { status: 401, headers });
      case 'subscription-required':
        return NextResponse.json({ error: 'An active books subscription is required.' }, { status: 403, headers });
      case 'ready':
        return NextResponse.json({ content: result.content }, { headers });
    }
  } catch {
    console.error('Book chapter request could not be completed.');
    return NextResponse.json({ error: 'Chapter temporarily unavailable.' }, { status: 503, headers });
  }
}
