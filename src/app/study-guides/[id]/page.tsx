import Link from 'next/link';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { STUDY_GUIDES } from '@/lib/study-guides';
import { GUIDE_LESSONS } from '@/lib/study-guide-lessons';
import { EXTRA_GUIDE_LESSONS } from '@/lib/guide-extensions';
import { GUIDE_QUIZZES } from '@/lib/guide-quizzes';
import GuideQuiz from '@/components/GuideQuiz';
import TutorialReader from '@/components/TutorialReader';
import { TUTORIAL_GROUPS } from '@/lib/tutorial-topics';

export function generateStaticParams() { return STUDY_GUIDES.map(guide => ({ id: guide.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guide = STUDY_GUIDES.find(item => item.id === id);
  return { title: guide ? `${guide.title} | CodingLearningPoint` : 'Guide not found' };
}
export default async function GuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guide = STUDY_GUIDES.find(item => item.id === id);
  if (!guide) notFound();
  const lessons = [...(GUIDE_LESSONS[id] || []), ...(EXTRA_GUIDE_LESSONS[id] || [])];
  const questions = GUIDE_QUIZZES[id] || [];
  const chapters = lessons.map((lesson, index) => ({ id: `lesson-${index + 1}`, title: lesson.heading, hasExample: !!lesson.code?.trim() }));
  const quizId = questions.length > 0 ? 'self-check' : undefined;
  const topic = TUTORIAL_GROUPS.find(group => group.resources.some(resource => resource.kind === 'guide' && resource.id === id));
  const related = topic?.resources.filter(resource => resource.kind === 'course' && (id !== 'python' || resource.id.startsWith('python-'))).slice(0, 4) ?? [];

  return (
    <TutorialReader title={guide.title} level={guide.level} description={guide.intro} chapters={chapters} quizId={quizId} related={related}
      overview={<>
        <h2>What you will learn</h2>
        <ul>{guide.steps.map(step => <li key={step}>{step}</li>)}</ul>
        {id === 'dsa' && <p className="mt-3"><Link href="/learning/dsa-javascript" className="underline">Open the JavaScript DSA tutorials</Link></p>}
      </>}>
      {lessons.map((lesson, index) => <section key={chapters[index].id} id={chapters[index].id} className="clp-guide-card tutorial-lesson">
        <h2>{index + 1}. {lesson.heading}</h2>
        {lesson.explanation.split('\n\n').map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
        {chapters[index].hasExample && <>
          <h3 id={`${chapters[index].id}-example`}>Worked example</h3>
          <pre className="clp-lesson-code"><code>{lesson.code}</code></pre>
        </>}
        <h3 id={`${chapters[index].id}-practice`}>Practice</h3>
        <div className="clp-lesson-checkpoint"><CheckCircle2 size={19} aria-hidden="true" /><p>{lesson.checkpoint}</p></div>
      </section>)}
      {quizId && <section id={quizId}><GuideQuiz title={guide.title} questions={questions} /></section>}
      <section id="continue-studying" className="clp-guide-card tutorial-end">
        <h2>Build something</h2>
        <p>{guide.practice}</p>
        <a href={guide.furtherReading} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2">Read the supplementary reference <ArrowUpRight size={16} aria-hidden="true" /></a>
      </section>
    </TutorialReader>
  );
}
