import { NextResponse } from 'next/server';
import { COURSES } from '@/lib/data';
import { prisma } from '@/lib/db';
import type { CourseSummary } from '@/lib/types';
export const runtime = 'nodejs';
export async function GET() {
  try {
    // Include unpublished slugs in the exclusion set. Otherwise an unpublished
    // database course could reappear publicly through the legacy fallback.
    const all = await prisma.course.findMany({
      select: { slug: true, isPublished: true, id: true, title: true, description: true,
        track: true, difficulty: true, duration: true, accessPolicy: true,
        _count: { select: { modules: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const existingSlugs = new Set(all.map(c => c.slug));
    const published: CourseSummary[] = all.filter(course => course.isPublished)
      .map(({ id, slug, title, description, track, difficulty, duration, accessPolicy, _count }) => ({
        id, slug, title, description, track, difficulty, duration, accessPolicy, modulesCount: _count.modules,
      }));
    const legacy: CourseSummary[] = COURSES.filter(course => !existingSlugs.has(course.slug))
      .map(({ id, slug, title, description, track, difficulty, duration, modulesCount, modules }) => ({
        id, slug, title, description, track, difficulty, duration, modulesCount: modulesCount ?? modules?.length ?? 0,
      }));
    return NextResponse.json({ success: true, courses: [...published, ...legacy] },
      { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Course catalogue failed:', error);
    // Fail closed rather than showing stale legacy courses which may have been unpublished.
    return NextResponse.json({ success: false, error: 'Course catalogue temporarily unavailable.' }, { status: 503 });
  }
}
export async function POST() { return NextResponse.json({ success: false, error: 'Course creation is available only to authorized instructors.' }, { status: 405 }); }
