import { TUTORIAL_GROUPS } from '@/lib/tutorial-topics';
import { PYTHON_LEARNING_PATH } from '@/lib/python-learning-path';
import { UNIVERSITY_FOUNDATIONS_PATH } from '@/lib/university-programme';
import LearnCatalogue, { type LearnCard, type LearnView } from './learn-catalogue';

export default function LearnDirectory({ view }: { view: LearnView }) {
  const topics = TUTORIAL_GROUPS.map(({ id, label }) => ({ id, label }));
  const tutorials: LearnCard[] = TUTORIAL_GROUPS.flatMap(topic => topic.resources.map(resource => ({
    id: resource.id,
    title: resource.title,
    description: resource.description,
    href: resource.href,
    level: resource.level,
    keywords: resource.keywords,
    topic: topic.id,
    label: resource.kind === 'guide' ? 'Study guide' : 'Tutorial series',
    details: [
      `${resource.lessonCount} ${resource.lessonCount === 1 ? 'lesson' : 'lessons'}`,
      ...(resource.questionCount ? [`${resource.questionCount} practice questions`] : []),
    ],
  })));

  const suggestedTutorials = [PYTHON_LEARNING_PATH.steps[0].id, 'javascript-foundations', 'sql-foundations', 'dsa-javascript'];
  const orderedTutorials = [
    ...suggestedTutorials.flatMap(id => tutorials.filter(card => card.id === id)),
    ...tutorials.filter(card => !suggestedTutorials.includes(card.id)),
  ];

  const paths: LearnCard[] = [
    {
      id: PYTHON_LEARNING_PATH.id,
      href: PYTHON_LEARNING_PATH.href,
      title: PYTHON_LEARNING_PATH.title,
      description: PYTHON_LEARNING_PATH.description,
      topic: 'programming',
      label: 'Learning path',
      level: 'Beginner',
      details: [`${PYTHON_LEARNING_PATH.steps.length} tutorial series`, 'Self-paced'],
    },
    {
      id: UNIVERSITY_FOUNDATIONS_PATH.id,
      href: UNIVERSITY_FOUNDATIONS_PATH.href,
      title: UNIVERSITY_FOUNDATIONS_PATH.title,
      description: UNIVERSITY_FOUNDATIONS_PATH.description,
      level: UNIVERSITY_FOUNDATIONS_PATH.level,
      topic: 'core-cs',
      label: 'Learning path',
      details: [`${UNIVERSITY_FOUNDATIONS_PATH.assessedLessonIds.length} assessed lessons`, 'Foundations certificate'],
    },
  ];

  return <LearnCatalogue view={view} tutorials={view === 'tutorials' ? tutorials : orderedTutorials} paths={paths} topics={topics} />;
}
