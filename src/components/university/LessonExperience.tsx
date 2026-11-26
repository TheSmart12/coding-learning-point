'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, ClipboardList, GraduationCap, Send } from 'lucide-react';
import { MarkdownContent } from '@/components/MarkdownContent';
import { UNIVERSITY_FOUNDATIONS_PATH } from '@/lib/university-programme';
import type { UniversityLesson } from '@/lib/university-lessons';
import styles from './LessonExperience.module.css';

type QuizResult = {
  error?: string;
  correct?: number;
  total?: number;
  score?: number;
  passed?: boolean;
  correctAnswers?: boolean[];
  explanations?: string[];
};

type ReadableLesson = Omit<UniversityLesson, 'questions'> & { questions: Array<Pick<UniversityLesson['questions'][number], 'prompt' | 'options'>> };
type LessonLink = Pick<UniversityLesson, 'id' | 'title'>;

const sectionClass = 'scroll-mt-32 rounded-2xl border border-[var(--clp-line)] bg-[var(--clp-panel)] p-5 sm:p-6';
const buttonClass = 'inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-55 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300';
const sectionLinks = [
  { id: 'lesson-reading', title: 'Read the lesson' },
  { id: 'knowledge-check', title: 'Pass the knowledge check' },
  { id: 'lesson-completion', title: 'Save completion' },
  { id: 'assignment', title: 'Optional assignment' },
];

export default function LessonExperience({ lesson, domainTitle, lessonIndex, lessonLinks }: {
  lesson: ReadableLesson;
  domainTitle: string;
  lessonIndex: number;
  lessonLinks: LessonLink[];
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizBusy, setQuizBusy] = useState(false);
  const [assignment, setAssignment] = useState('');
  const [assignmentState, setAssignmentState] = useState('');
  const [assignmentBusy, setAssignmentBusy] = useState(false);
  const [progressState, setProgressState] = useState('');
  const [progressBusy, setProgressBusy] = useState(false);
  const previous = lessonLinks[lessonIndex - 1];
  const next = lessonLinks[lessonIndex + 1];
  const signInHref = `/auth/login?next=${encodeURIComponent(`/university/learn/${lesson.id}#knowledge-check`)}`;

  async function submitQuiz() {
    setQuizBusy(true);
    setQuizResult(null);
    try {
      const response = await fetch('/api/university/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId: lesson.id, answers }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Quiz submission failed.');
      setQuizResult(data);
    } catch (error) {
      setQuizResult({ error: error instanceof Error ? error.message : 'Quiz submission failed.' });
    } finally {
      setQuizBusy(false);
    }
  }

  async function completeLesson() {
    setProgressBusy(true);
    setProgressState('');
    try {
      const response = await fetch(`/api/university/lessons/${encodeURIComponent(lesson.id)}/progress`, { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save progress.');
      setProgressState('Completed and saved to your account.');
    } catch (error) {
      setProgressState(error instanceof Error ? error.message : 'Could not save progress.');
    } finally {
      setProgressBusy(false);
    }
  }

  async function submitAssignment() {
    setAssignmentBusy(true);
    setAssignmentState('');
    try {
      const response = await fetch('/api/university/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId: lesson.id, response: assignment }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Assignment submission failed.');
      setAssignmentState(`Assignment ${data.submission.id} submitted for review.`);
      setAssignment('');
    } catch (error) {
      setAssignmentState(error instanceof Error ? error.message : 'Assignment submission failed.');
    } finally {
      setAssignmentBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 text-[var(--clp-text)] sm:px-6 sm:pt-12 lg:px-8">
      <Link href="/university#published-lessons" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[var(--clp-muted)] hover:text-[var(--clp-text)]">
        <ArrowLeft aria-hidden="true" className="size-4" /> {UNIVERSITY_FOUNDATIONS_PATH.title}
      </Link>
      <header className="mb-8 mt-3">
        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">{domainTitle}</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[var(--clp-muted)]">
          <li>Lesson {lessonIndex + 1} of {lessonLinks.length}</li>
          <li>{lesson.level}</li>
          <li>{lesson.duration}</li>
        </ul>
      </header>

      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start">
        <aside className="grid gap-4 sm:grid-cols-2 lg:sticky lg:top-32 lg:grid-cols-1">
          <nav aria-label="Path lessons" className="rounded-xl border border-[var(--clp-line)] bg-[var(--clp-panel)] p-3">
            <p className="px-2 pb-2 text-sm font-semibold">Path lessons</p>
            <ol className="space-y-1">
              {lessonLinks.map(item => (
                <li key={item.id}>
                  <Link href={`/university/learn/${item.id}`} aria-current={lesson.id === item.id ? 'page' : undefined}
                    className="flex min-h-10 items-center rounded-lg px-2 py-2 text-sm text-[var(--clp-muted)] hover:bg-[var(--clp-panel-strong)] aria-[current=page]:bg-emerald-500/10 aria-[current=page]:font-semibold aria-[current=page]:text-emerald-800 dark:aria-[current=page]:text-emerald-300">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <nav aria-label="Lesson sections" className="rounded-xl border border-[var(--clp-line)] bg-[var(--clp-panel)] p-3">
            <p className="px-2 pb-2 text-sm font-semibold">On this page</p>
            <ul className="space-y-1">
              {sectionLinks.map(section => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="flex min-h-10 items-center rounded-lg px-2 py-2 text-sm text-[var(--clp-muted)] hover:bg-[var(--clp-panel-strong)] hover:text-[var(--clp-text)]">
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">
          <section aria-labelledby="objectives-title" className={sectionClass}>
            <h2 id="objectives-title" className="flex items-center gap-2 text-lg font-semibold">
              <BookOpenCheck aria-hidden="true" className="size-5 text-emerald-700 dark:text-emerald-300" /> Learning objectives
            </h2>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-[var(--clp-muted)]">
              {lesson.objectives.map(objective => (
                <li key={objective} className="flex gap-2">
                  <CheckCircle2 aria-hidden="true" className="mt-1 size-4 shrink-0 text-emerald-700 dark:text-emerald-300" /> {objective}
                </li>
              ))}
            </ul>
          </section>

          <article id="lesson-reading" aria-label="Lesson reading" className={`${sectionClass} ${styles.reading}`}>
            <MarkdownContent content={lesson.content} />
          </article>

          <section id="knowledge-check" aria-labelledby="knowledge-check-title" className={sectionClass}>
            <h2 id="knowledge-check-title" className="flex items-center gap-2 text-lg font-semibold">
              <GraduationCap aria-hidden="true" className="size-5 text-emerald-700 dark:text-emerald-300" /> Knowledge check
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--clp-muted)]">
              <Link href={signInHref} className="font-medium underline underline-offset-2">Sign in</Link> to record a score. A passing attempt lets you mark the lesson complete.
            </p>
            <div className="mt-5 space-y-6">
              {lesson.questions.map((question, index) => (
                <fieldset key={question.prompt} disabled={quizBusy}>
                  <legend className="text-sm font-semibold">{index + 1}. {question.prompt}</legend>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {question.options.map((option, optionIndex) => (
                      <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[var(--clp-line)] p-3 text-sm has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-500/10">
                        <input type="radio" name={`q-${index}`} checked={answers[index] === optionIndex} onChange={() => {
                          setAnswers(current => ({ ...current, [index]: optionIndex }));
                          setQuizResult(null);
                        }} className="accent-emerald-600" />
                        {option}
                      </label>
                    ))}
                  </div>
                  {quizResult && !quizResult.error && (
                    <p className="mt-2 text-sm leading-6 text-[var(--clp-muted)]">
                      <strong>{quizResult.correctAnswers?.[index] ? 'Correct. ' : 'Review. '}</strong>{quizResult.explanations?.[index]}
                    </p>
                  )}
                </fieldset>
              ))}
            </div>
            <button type="button" onClick={submitQuiz} disabled={quizBusy || Object.keys(answers).length !== lesson.questions.length} className={`mt-5 ${buttonClass}`}>
              {quizBusy ? 'Saving attempt…' : 'Submit quiz attempt'}
            </button>
            {quizResult && (
              <p role="status" className="mt-4 rounded-xl bg-[var(--clp-panel-strong)] p-3 text-sm leading-6">
                {quizResult.error || <>Score <strong>{quizResult.correct}/{quizResult.total} ({quizResult.score}%)</strong>. {quizResult.passed ? 'Passed. Save lesson completion below.' : 'Review the explanations and try again.'}</>}
              </p>
            )}
          </section>

          <section id="lesson-completion" aria-labelledby="completion-title" className={sectionClass}>
            <h2 id="completion-title" className="text-lg font-semibold">Lesson completion</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--clp-muted)]">Pass the knowledge check, then save completion to your student record.</p>
            <button type="button" onClick={completeLesson} disabled={progressBusy} className={`mt-4 ${buttonClass}`}>
              {progressBusy ? 'Saving…' : 'Mark lesson complete'}
            </button>
            {progressState && <p role="status" className="mt-3 text-sm text-[var(--clp-muted)]">{progressState}</p>}
          </section>

          <section id="assignment" aria-labelledby="assignment-title" className={sectionClass}>
            <h2 id="assignment-title" className="flex items-center gap-2 text-lg font-semibold">
              <ClipboardList aria-hidden="true" className="size-5 text-emerald-700 dark:text-emerald-300" /> Optional assignment
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--clp-muted)]">{lesson.exercise}</p>
            <div className="mt-4 rounded-xl bg-[var(--clp-panel-strong)] p-4">
              <h3 className="text-sm font-semibold">What to submit</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--clp-muted)]">{lesson.submission}</p>
            </div>
            <h3 className="mt-5 text-sm font-semibold">Assessment rubric · {lesson.rubric.reduce((total, item) => total + item.points, 0)} points</h3>
            <ul className="mt-2 divide-y divide-[var(--clp-line)] text-sm text-[var(--clp-muted)]">
              {lesson.rubric.map(item => (
                <li key={item.criterion} className="flex justify-between gap-4 py-2">
                  <span>{item.criterion}</span><strong className="text-[var(--clp-text)]">{item.points}</strong>
                </li>
              ))}
            </ul>
            <label htmlFor="assignment-response" className="mt-5 block text-sm font-semibold">Your assignment response</label>
            <textarea id="assignment-response" value={assignment} onChange={event => setAssignment(event.target.value)}
              rows={6} maxLength={20000} placeholder="Write your solution, approach and test cases"
              className="mt-2 w-full rounded-lg border border-[var(--clp-line)] bg-[var(--clp-panel-strong)] p-3 text-sm placeholder:text-[var(--clp-muted)]" />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--clp-muted)]">{assignment.length}/20,000 characters · Minimum 20</span>
              <button type="button" onClick={submitAssignment} disabled={assignmentBusy || assignment.trim().length < 20} className={buttonClass}>
                <Send aria-hidden="true" className="size-4" /> {assignmentBusy ? 'Submitting…' : 'Submit assignment'}
              </button>
            </div>
            {assignmentState && <p role="status" className="mt-3 break-words text-sm text-[var(--clp-muted)]">{assignmentState}</p>}
          </section>

          <nav aria-label="Continue on learning path" className="flex flex-wrap justify-between gap-3">
            {previous && (
              <Link href={`/university/learn/${previous.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--clp-line)] px-3 py-2 text-sm font-semibold hover:bg-[var(--clp-panel)]">
                <ArrowLeft aria-hidden="true" className="size-4" /> Previous lesson
              </Link>
            )}
            {next ? (
              <Link href={`/university/learn/${next.id}`} className={`ml-auto ${buttonClass}`}>
                Next lesson <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            ) : (
              <Link href="/university#certificate" className={`ml-auto ${buttonClass}`}>
                View certificate requirements <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
