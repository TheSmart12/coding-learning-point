import { prisma } from '@/lib/db';

export type AccessPolicy = 'PUBLIC_FREE' | 'INSTITUTE_PREMIUM' | 'INDIVIDUAL_PAID';
export function isAccessPolicy(value: unknown): value is AccessPolicy {
  return value === 'PUBLIC_FREE' || value === 'INSTITUTE_PREMIUM' || value === 'INDIVIDUAL_PAID';
}

/** A self-service enrollment never confers premium authorization. */
export async function canAccessCourse(course: { id: string; accessPolicy: string }, userId?: string): Promise<boolean> {
  if (course.accessPolicy === 'PUBLIC_FREE') return true;
  if (!userId || !isAccessPolicy(course.accessPolicy)) return false;
  const direct = await prisma.courseEntitlement.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
    select: { isActive: true, expiresAt: true },
  });
  if (direct?.isActive && (!direct.expiresAt || direct.expiresAt > new Date())) return true;
  if (course.accessPolicy !== 'INSTITUTE_PREMIUM') return false;
  const membership = await prisma.organizationMembership.findFirst({
    where: { userId, isActive: true, organization: { isActive: true, courseGrants: { some: { courseId: course.id, isActive: true } } } },
    select: { id: true },
  });
  return !!membership;
}

/** Always remove paid content on the server, including starter code and video URLs. */
export function redactCourseLessons<T extends { modules: Array<{ lessons: Array<{ isFreePreview: boolean; content: string; starterCode: string | null; videoUrl: string | null }> }> }>(course: T, allowed: boolean): T {
  if (allowed) return course;
  return {
    ...course,
    modules: course.modules.map(module => ({
      ...module,
      lessons: module.lessons.map(lesson => lesson.isFreePreview ? lesson : {
        ...lesson, content: '', starterCode: null, videoUrl: null,
      }),
    })),
  } as T;
}
