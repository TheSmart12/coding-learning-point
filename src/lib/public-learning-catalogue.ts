import { LEARNING_COURSES } from '@/lib/career-courses';
import { STUDY_GUIDES } from '@/lib/study-guides';
import { GUIDE_LESSONS } from '@/lib/study-guide-lessons';
import { EXTRA_GUIDE_LESSONS } from '@/lib/guide-extensions';
import { GUIDE_QUIZZES } from '@/lib/guide-quizzes';

const guideTracks: Record<string, string> = {
  'html-css': 'FRONTEND', javascript: 'FRONTEND', dsa: 'FULLSTACK', react: 'FRONTEND',
  node: 'BACKEND', sql: 'DATABASE', 'system-design': 'CLOUD', devops: 'DEVOPS',
  security: 'SECURITY', ai: 'AI', python: 'DATA', testing: 'FULLSTACK',
};

export type PublicLearningResource = {
  id: string;
  href: string;
  title: string;
  description: string;
  track: string;
  level: string;
  kind: 'course' | 'guide';
  lessonCount: number;
  questionCount: number;
  keywords: string;
  jobPrep?: boolean;
};

export const PUBLIC_LEARNING_RESOURCES: PublicLearningResource[] = [
  ...LEARNING_COURSES.map(course => ({
    id: course.id,
    href: `/learning/${encodeURIComponent(course.id)}`,
    title: course.title,
    description: course.why,
    track: course.track,
    level: course.level,
    kind: 'course' as const,
    lessonCount: course.lessons.length,
    questionCount: course.quiz.length,
    keywords: course.lessons.map(lesson => lesson.title).join(' '),
    jobPrep: course.jobPrep,
  })),
  ...STUDY_GUIDES.map(guide => ({
    id: guide.id,
    href: `/study-guides/${encodeURIComponent(guide.id)}`,
    title: guide.title,
    description: guide.intro,
    track: guideTracks[guide.id] ?? 'FULLSTACK',
    level: guide.level,
    kind: 'guide' as const,
    lessonCount: (GUIDE_LESSONS[guide.id]?.length ?? 0) + (EXTRA_GUIDE_LESSONS[guide.id]?.length ?? 0),
    questionCount: GUIDE_QUIZZES[guide.id]?.length ?? 0,
    keywords: guide.steps.join(' '),
  })),
];
