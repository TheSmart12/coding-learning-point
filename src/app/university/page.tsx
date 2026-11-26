import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Award, BookOpen, Clock3 } from 'lucide-react';
import CertificateRequest from './certificate-request';
import UniversityCurriculum from './university-curriculum';
import { PUBLIC_LEARNING_RESOURCES } from '@/lib/public-learning-catalogue';
import { getPublishedLessons } from '@/lib/university-lessons';
import { UNIVERSITY_FOUNDATIONS_PATH } from '@/lib/university-programme';

export const metadata: Metadata = {
  title: UNIVERSITY_FOUNDATIONS_PATH.title,
  description: UNIVERSITY_FOUNDATIONS_PATH.description,
};

export default function UniversityPage() {
  const lessons = getPublishedLessons();
  const firstLesson = lessons[0];
  const practice = UNIVERSITY_FOUNDATIONS_PATH.courseIds.flatMap(id => {
    const resource = PUBLIC_LEARNING_RESOURCES.find(item => item.kind === 'course' && item.id === id);
    return resource ? [resource] : [];
  });
  const publishedDomainIds = lessons.map(lesson => lesson.domainId);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 text-[var(--clp-text)] sm:px-6 sm:pt-12 lg:px-8">
      <Link href="/learn/paths" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[var(--clp-muted)] hover:text-[var(--clp-text)]">
        <ArrowLeft aria-hidden="true" className="size-4" /> Learning paths
      </Link>

      <header className="mb-10 max-w-3xl pt-4">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{UNIVERSITY_FOUNDATIONS_PATH.title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--clp-muted)] sm:text-lg">{UNIVERSITY_FOUNDATIONS_PATH.description}</p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--clp-muted)]">
          <li>{UNIVERSITY_FOUNDATIONS_PATH.level}</li>
          <li>{lessons.length} published {lessons.length === 1 ? 'lesson' : 'lessons'}</li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          {firstLesson && (
            <Link href={`/university/learn/${firstLesson.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300">
              Start first lesson <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
          <Link href="#roadmap" className="inline-flex min-h-11 items-center rounded-lg border border-[var(--clp-line)] px-4 py-2 text-sm font-semibold hover:bg-[var(--clp-panel)]">
            View programme roadmap
          </Link>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <section id="published-lessons" aria-labelledby="published-lessons-title" className="scroll-mt-28 rounded-2xl border border-[var(--clp-line)] bg-[var(--clp-panel)] p-5 sm:p-6">
          <h2 id="published-lessons-title" className="flex items-center gap-2 text-xl font-semibold">
            <BookOpen aria-hidden="true" className="size-5 text-emerald-700 dark:text-emerald-300" /> Required lessons
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--clp-muted)]">
            Read each lesson, pass its knowledge check and save your completion when signed in.
          </p>
          {lessons.length ? (
            <ol className="mt-4 divide-y divide-[var(--clp-line)]">
              {lessons.map((lesson, index) => (
                <li key={lesson.id}>
                  <Link href={`/university/learn/${lesson.id}`} className="group flex min-h-16 items-center gap-3 rounded-lg px-2 py-3 text-sm hover:bg-[var(--clp-panel-strong)] sm:gap-4">
                    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg border border-[var(--clp-line)] text-sm font-medium text-[var(--clp-muted)]">{index + 1}</span>
                    <span className="flex-1 font-semibold group-hover:underline">{lesson.title}</span>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-[var(--clp-muted)]">
                      <Clock3 aria-hidden="true" className="hidden size-3.5 sm:block" /> {lesson.duration}
                    </span>
                    <ArrowRight aria-hidden="true" className="hidden size-4 shrink-0 sm:block" />
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-sm text-[var(--clp-muted)]">Lessons will appear here as they are published.</p>
          )}
        </section>

        {firstLesson && (
          <section id="certificate" aria-labelledby="certificate-title" className="scroll-mt-28 rounded-2xl border border-emerald-500/40 bg-[var(--clp-panel)] p-5 sm:p-6">
            <h2 id="certificate-title" className="flex items-center gap-2 text-lg font-semibold">
              <Award aria-hidden="true" className="size-5 text-emerald-700 dark:text-emerald-300" /> University certificate
            </h2>
            <p className="mt-3 text-sm font-semibold">{UNIVERSITY_FOUNDATIONS_PATH.certificateScope}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--clp-muted)]">
              To request a certificate, sign in, pass each published lesson’s knowledge check and mark the lesson complete.
              Assignments and the tutorials below are optional practice.
            </p>
            <CertificateRequest />
          </section>
        )}
      </div>

      {practice.length > 0 && (
        <section aria-labelledby="practice-title" className="mt-10">
          <h2 id="practice-title" className="text-xl font-semibold">Optional tutorial sequence</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--clp-muted)]">Apply what you learned with JavaScript, algorithms and everyday developer tools.</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {practice.map((resource, index) => (
              <li key={resource.id}>
                <Link href={resource.href} className="group flex h-full items-center gap-3 rounded-xl border border-[var(--clp-line)] bg-[var(--clp-panel)] p-4 hover:bg-[var(--clp-panel-strong)]">
                  <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg border border-[var(--clp-line)] text-sm font-medium text-[var(--clp-muted)]">{index + 1}</span>
                  <span className="flex-1 text-sm font-semibold group-hover:underline">{resource.title}</span>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[var(--clp-muted)]" />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <UniversityCurriculum publishedDomainIds={publishedDomainIds} />
    </div>
  );
}
