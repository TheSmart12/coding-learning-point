import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LEARNING_COURSES } from '@/lib/career-courses';
import GuideQuiz from '@/components/GuideQuiz';
import TutorialReader from '@/components/TutorialReader';

export function generateStaticParams() {
  return LEARNING_COURSES.map(course => ({ slug: course.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = LEARNING_COURSES.find(item => item.id === slug);
  return { title: course ? `${course.title} | CodingLearningPoint` : 'Course not found' };
}

export default async function LearningPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = LEARNING_COURSES.find(item => item.id === slug);
  if (!course) notFound();
  const nextTutorials = LEARNING_COURSES.filter(item => item.prerequisite?.href === `/learning/${slug}`);
  const related = (slug.startsWith('python-')
    ? LEARNING_COURSES.filter(item => item.id.startsWith('python-') && item.id !== slug)
    : nextTutorials).map(item => ({
      href: `/learning/${item.id}`,
      title: item.title,
      chapters: item.lessons.map((lesson, index) => ({ id: `module-${index + 1}`, title: lesson.title })),
    }));
  const chapters = course.lessons.map((lesson, index) => ({ id: `module-${index + 1}`, title: lesson.title, hasExample: !!lesson.example.trim() }));
  const quizId = course.quiz.length > 0 ? 'quiz' : undefined;

  return <TutorialReader title={course.title} description={course.why} level={course.level} chapters={chapters} quizId={quizId} related={related}
    overview={<>
      {course.prerequisite && <p className="mt-3">Prerequisite <Link href={course.prerequisite.href} className="underline">{course.prerequisite.label}</Link></p>}
      {course.outcomes && <section aria-label="Learning outcomes">
        <h2>What you will learn</h2>
        <ul>{course.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
      </section>}
    </>}>
    <div className="clp-learning-lessons">
      {course.lessons.map((lesson, index) => <section className="clp-guide-card tutorial-lesson" id={chapters[index].id} key={chapters[index].id}>
        <h2>{index + 1}. {lesson.title}</h2>
        {lesson.concept.split('\n\n').map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
        {chapters[index].hasExample && <>
          <h3 id={`${chapters[index].id}-example`}>Worked example</h3>
          <pre className="clp-lesson-code"><code>{lesson.example}</code></pre>
        </>}
        {lesson.expectedOutput && <>
          <h3>Expected output</h3>
          <pre className="clp-lesson-code"><code>{lesson.expectedOutput}</code></pre>
        </>}
        <h3>Trace the execution</h3>
        {lesson.walkthrough.split('\n\n').map((step, stepIndex) => <p key={stepIndex}>{step}</p>)}
        {lesson.lab && <p><Link href={`/dry-run?algorithm=${lesson.lab}`} className="clp-inline-link">Try the related interactive dry run →</Link></p>}
        {lesson.complexity && <>
          <h3>Time and space complexity</h3>
          <ul>
            <li><strong>Time.</strong> {lesson.complexity.time}</li>
            <li><strong>Auxiliary space.</strong> {lesson.complexity.space}</li>
          </ul>
        </>}
        {lesson.pitfalls && <><h3>Common mistakes</h3><ul>{lesson.pitfalls.map(pitfall => <li key={pitfall}>{pitfall}</li>)}</ul></>}
        <h3 id={`${chapters[index].id}-practice`}>Practice</h3>
        <p>{lesson.exercise}</p>
        <details className="clp-lesson-checkpoint">
          <summary>Show hint</summary>
          <p>{lesson.solutionHint}</p>
        </details>
        {lesson.solution && <details className="clp-lesson-checkpoint">
          <summary>Show worked solution</summary>
          <pre className="clp-lesson-code"><code>{lesson.solution}</code></pre>
        </details>}
        <nav aria-label={`Navigation after lesson ${index + 1}`} className="mt-5 flex flex-wrap gap-4">
          {index > 0 && <a href={`#module-${index}`}>← Previous lesson</a>}
          <a href={index + 1 < course.lessons.length ? `#module-${index + 2}` : `#${quizId ?? 'continue-studying'}`}>
            {index + 1 < course.lessons.length ? 'Next lesson →' : quizId ? 'Take self-check →' : 'Continue studying →'}
          </a>
        </nav>
      </section>)}
    </div>
    {quizId && <section id={quizId}><GuideQuiz title={course.title} questions={course.quiz} /></section>}
    <section id="continue-studying" className="clp-guide-card tutorial-end">
      <h2>Continue studying</h2>
      {nextTutorials.length > 0 && <ul className="mb-3 space-y-2">
        {nextTutorials.map(tutorial => <li key={tutorial.id}><Link href={`/learning/${tutorial.id}`}>{tutorial.title}</Link></li>)}
      </ul>}
      <a href={course.source} target="_blank" rel="noopener noreferrer">Read the supplementary reference ↗</a>
      <p><Link href="/tutorials">Explore all topics →</Link></p>
    </section>
  </TutorialReader>;
}
