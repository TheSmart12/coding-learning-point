'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, ChevronDown, ListTree } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export type TutorialChapter = { id: string; title: string; hasExample?: boolean };
export type RelatedTutorial = { href: string; title: string; chapters?: TutorialChapter[] };

function RelatedOutline({ tutorials }: { tutorials: RelatedTutorial[] }) {
  return <ul className="tutorial-related-links">
    {tutorials.map(item => <li key={item.href}>
      {item.chapters?.length ? <details className="tutorial-related-group">
        <summary>{item.title}<ChevronDown size={14} aria-hidden="true" /></summary>
        <ol className="tutorial-related-chapters">
          {item.chapters.map(chapter => <li key={chapter.id}><Link href={`${item.href}#${chapter.id}`}>{chapter.title}</Link></li>)}
        </ol>
      </details> : <Link href={item.href}>{item.title}</Link>}
    </li>)}
  </ul>;
}

export default function TutorialReader({
  title, description, level, chapters, quizId, related = [], overview, children,
}: {
  title: string;
  description: string;
  level: string;
  chapters: TutorialChapter[];
  quizId?: string;
  related?: RelatedTutorial[];
  overview?: ReactNode;
  children: ReactNode;
}) {
  const [current, setCurrent] = useState('overview');
  const sectionNav = useRef<HTMLElement>(null);
  const readingColumn = useRef<HTMLElement>(null);
  const mobileOutline = useRef<HTMLDetailsElement>(null);
  const currentIndex = chapters.findIndex(chapter => current === chapter.id || current.startsWith(`${chapter.id}-`));
  const currentChapter = chapters[currentIndex];
  const isAfterLessons = current === quizId || current === 'continue-studying';
  const exampleChapter = currentChapter?.hasExample ? currentChapter : chapters.find(chapter => chapter.hasExample);
  const lessonChapter = currentChapter ?? (isAfterLessons ? chapters.at(-1) : chapters[0]);
  const nextChapter = isAfterLessons ? undefined : chapters[currentIndex + 1];
  const nextId = nextChapter?.id ?? (isAfterLessons ? 'continue-studying' : quizId ?? 'continue-studying');
  const nextLabel = nextChapter?.title ?? (nextId === quizId ? 'Self-check questions' : 'Continue studying');
  const menu = [
    { href: '#overview', label: 'Overview', active: current === 'overview' },
    ...(lessonChapter ? [{ href: `#${lessonChapter.id}`, label: 'Lessons', active: current === lessonChapter.id }] : []),
    ...(exampleChapter ? [{ href: `#${exampleChapter.id}-example`, label: 'Examples', active: current === `${exampleChapter.id}-example` }] : []),
    ...(lessonChapter ? [{ href: `#${lessonChapter.id}-practice`, label: 'Practice', active: current === `${lessonChapter.id}-practice` }] : []),
    ...(quizId ? [{ href: `#${quizId}`, label: 'Self-check', active: current === quizId }] : []),
    { href: '#continue-studying', label: 'Next steps', active: current === 'continue-studying' },
  ];

  useEffect(() => {
    const nav = sectionNav.current;
    const article = readingColumn.current;
    if (!nav || !article) return;

    const ids = new Set([
      'overview', 'continue-studying', quizId,
      ...chapters.flatMap(chapter => [chapter.id, `${chapter.id}-example`, `${chapter.id}-practice`]),
    ]);
    const sections = Array.from(article.querySelectorAll<HTMLElement>('[id]')).filter(section => ids.has(section.id));
    const focusTargets = sections.filter(section => !section.hasAttribute('tabindex'));
    focusTargets.forEach(section => { section.tabIndex = -1; });
    let frame: number | null = null;

    function updateCurrent() {
      frame = null;
      const readingLine = (nav?.getBoundingClientRect().bottom ?? 0) + 24;
      const visibleSection = sections.findLast(section => section.getBoundingClientRect().top <= readingLine);
      setCurrent(visibleSection?.id ?? 'overview');
    }

    function scheduleUpdate() {
      if (frame === null) frame = window.requestAnimationFrame(updateCurrent);
    }

    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(nav);
    resize.observe(article);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('hashchange', scheduleUpdate);
    scheduleUpdate();

    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
      focusTargets.forEach(section => section.removeAttribute('tabindex'));
    };
  }, [chapters, quizId]);

  function closeMobileOutline() {
    if (mobileOutline.current) mobileOutline.current.open = false;
  }

  const outline = (
    <>
      <ol className="tutorial-chapters">
        {chapters.map((chapter, index) => (
          <li key={chapter.id}>
            <a href={`#${chapter.id}`} aria-current={currentChapter?.id === chapter.id ? 'location' : undefined} onClick={closeMobileOutline}>
              <span>{index + 1}</span><span>{chapter.title}</span>
            </a>
          </li>
        ))}
      </ol>
      {quizId && <a className="tutorial-outline-quiz" href={`#${quizId}`} aria-current={current === quizId ? 'location' : undefined} onClick={closeMobileOutline}>Self-check questions</a>}
    </>
  );

  return (
    <div className="tutorial-reader">
      <nav ref={sectionNav} className="tutorial-section-nav" aria-label="Tutorial sections">
        <div className="tutorial-section-nav-inner">
          <Link className="tutorial-back-link" href="/tutorials"><ArrowLeft size={15} aria-hidden="true" /> All tutorials</Link>
          {menu.map(item => <a key={item.label} href={item.href} aria-current={item.active ? 'location' : undefined}>{item.label}</a>)}
        </div>
        <div className="tutorial-mobile-controls">
          <details ref={mobileOutline} className="tutorial-mobile-outline" onKeyDown={event => {
            if (event.key === 'Escape' && event.currentTarget.open) {
              event.stopPropagation();
              closeMobileOutline();
              event.currentTarget.querySelector('summary')?.focus();
            }
          }}>
            <summary><ListTree size={16} aria-hidden="true" /> Contents <ChevronDown size={14} aria-hidden="true" /></summary>
            <div className="tutorial-mobile-contents tutorial-outline-panel">
              <div className="tutorial-mobile-jumps">
                <Link href="/tutorials" onClick={closeMobileOutline}><ArrowLeft size={15} aria-hidden="true" /> All tutorials</Link>
                <a href="#overview" aria-current={current === 'overview' ? 'location' : undefined} onClick={closeMobileOutline}>Overview</a>
              </div>
              {outline}
              {exampleChapter && <a className="tutorial-outline-quiz" href={`#${exampleChapter.id}-example`} onClick={closeMobileOutline}>Worked example</a>}
              <a className="tutorial-outline-quiz" href="#continue-studying" onClick={closeMobileOutline}>Next steps</a>
              {related.length > 0 && <details className="tutorial-mobile-related">
                <summary>More tutorials <ChevronDown size={16} aria-hidden="true" /></summary>
                <RelatedOutline tutorials={related} />
              </details>}
            </div>
          </details>
          {lessonChapter && <a href={`#${lessonChapter.id}-practice`} aria-label={`Practice: ${lessonChapter.title}`}
            aria-current={current === `${lessonChapter.id}-practice` ? 'location' : undefined} onClick={closeMobileOutline}>Practice</a>}
          <a href={`#${nextId}`} aria-label={`Next: ${nextLabel}`} onClick={closeMobileOutline}>Next <ArrowRight size={15} aria-hidden="true" /></a>
        </div>
      </nav>

      <div className="tutorial-reader-grid">
        <aside className="tutorial-desktop-outline" aria-label="Tutorial outline">
          <details open className="tutorial-outline-panel">
            <summary><ListTree size={17} aria-hidden="true" /> Lesson outline <ChevronDown size={16} aria-hidden="true" /></summary>
            {outline}
          </details>
          {related.length > 0 && (
            <details open className="tutorial-outline-panel">
              <summary>More tutorials <ChevronDown size={16} aria-hidden="true" /></summary>
              <RelatedOutline tutorials={related} />
            </details>
          )}
        </aside>

        <article ref={readingColumn} className="tutorial-reading-column" aria-labelledby="tutorial-title">
          <header id="overview" className="tutorial-overview">
            <p className="tutorial-level">{level} <span aria-hidden="true">·</span> {chapters.length} {chapters.length === 1 ? 'lesson' : 'lessons'}</p>
            <h1 id="tutorial-title">{title}</h1>
            <p className="tutorial-intro">{description}</p>
            {overview}
          </header>

          {children}
        </article>
      </div>
    </div>
  );
}
