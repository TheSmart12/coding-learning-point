import { notFound } from 'next/navigation';
import LessonExperience from '@/components/university/LessonExperience';
import { getPublishedLessons } from '@/lib/university-lessons';
import { UNIVERSITY_DOMAINS } from '@/lib/university-curriculum';

export default async function UniversityLessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lessons = getPublishedLessons();
  const lessonIndex = lessons.findIndex(item => item.id === lessonId);
  const lesson = lessons[lessonIndex];
  if (!lesson) notFound();
  const domain = UNIVERSITY_DOMAINS.find((item) => item.id === lesson.domainId);
  if (!domain) notFound();
  const questions = lesson.questions.map(({ prompt, options }) => ({ prompt, options }));
  const lessonLinks = lessons.map(({ id, title }) => ({ id, title }));
  return <LessonExperience key={lesson.id} lesson={{ ...lesson, questions }} domainTitle={domain.title}
    lessonIndex={lessonIndex} lessonLinks={lessonLinks} />;
}
