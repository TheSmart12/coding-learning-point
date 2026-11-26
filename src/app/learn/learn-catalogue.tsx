'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Compass, Layers, Search } from 'lucide-react';
import type { CourseSummary } from '@/lib/types';

const formats = [
  { id: 'tutorials', label: 'Tutorials', href: '/tutorials', description: 'Learn a topic with explanations, examples and exercises.', action: 'Read tutorial', icon: BookOpen, preview: 4 },
  { id: 'courses', label: 'Courses', href: '/courses', description: 'Study a subject through a sequence of modules.', action: 'View course', icon: Layers, preview: 3 },
  { id: 'paths', label: 'Learning Paths', href: '/learn/paths', description: 'Follow ordered steps toward a learning goal.', action: 'View path', icon: Compass, preview: 2 },
] as const;

export type LearnView = 'all' | (typeof formats)[number]['id'];
export type LearnCard = {
  id: string;
  href: string;
  title: string;
  description: string;
  level: string;
  topic: string;
  label: string;
  details: string[];
  keywords?: string;
};

const courseTopics: Record<string, string> = {
  FRONTEND: 'web', BACKEND: 'web', FULLSTACK: 'web', MOBILE: 'web',
  DATABASE: 'databases', CLOUD: 'cloud', DEVOPS: 'cloud', DATA: 'ai-data', AI: 'ai-data',
  SECURITY: 'quality', JOB: 'interviews',
};

function toCourseCard(course: CourseSummary): LearnCard {
  const access = course.accessPolicy === 'INSTITUTE_PREMIUM' ? 'Institute access'
    : course.accessPolicy === 'INDIVIDUAL_PAID' ? 'Premium access' : null;
  return {
    id: `course-${course.slug}`,
    href: `/courses/${encodeURIComponent(course.slug)}`,
    title: course.title,
    description: course.description,
    topic: courseTopics[course.track] ?? 'programming',
    level: course.difficulty,
    label: 'Course',
    details: [`${course.modulesCount} ${course.modulesCount === 1 ? 'module' : 'modules'}`, ...(access ? [access] : [])],
  };
}

type CourseCatalogue = { status: 'loading' | 'error' } | { status: 'ready'; cards: LearnCard[] };

function Card({ card, action }: { card: LearnCard; action: string }) {
  return (
    <article className="clp-learn-card" id={card.id}>
      <div className="clp-learn-card-label"><span>{card.label}</span><span>{card.level.toLowerCase()}</span></div>
      <h3>{card.title}</h3>
      <p>{card.description}</p>
      <ul className="clp-learn-card-details" aria-label="Resource details">
        {card.details.map(detail => <li key={detail}>{detail}</li>)}
      </ul>
      <Link className="clp-learn-action" href={card.href} prefetch={false} aria-label={`${action} · ${card.title}`}>
        {action} <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </article>
  );
}

export default function LearnCatalogue({ view, tutorials, paths, topics }: {
  view: LearnView;
  tutorials: LearnCard[];
  paths: LearnCard[];
  topics: { id: string; label: string }[];
}) {
  const [courseCatalogue, setCourseCatalogue] = useState<CourseCatalogue>({ status: 'loading' });
  const [retry, setRetry] = useState(0);
  const [topic, setTopic] = useState('');
  const [query, setQuery] = useState('');
  const showCourses = view === 'all' || view === 'courses';

  useEffect(() => {
    if (!showCourses) return;
    const controller = new AbortController();
    fetch('/api/courses', { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Catalogue unavailable');
        const payload: { success?: boolean; courses?: CourseSummary[] } = await response.json();
        if (!payload.success || !Array.isArray(payload.courses)) throw new Error('Invalid catalogue response');
        if (!controller.signal.aborted) setCourseCatalogue({ status: 'ready', cards: payload.courses.map(toCourseCard) });
      })
      .catch(() => { if (!controller.signal.aborted) setCourseCatalogue({ status: 'error' }); });
    return () => controller.abort();
  }, [retry, showCourses]);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = Boolean(topic || words.length);
  const topicNames = Object.fromEntries(topics.map(item => [item.id, item.label]));
  const cardsByFormat = { tutorials, courses: courseCatalogue.status === 'ready' ? courseCatalogue.cards : [], paths };
  const activeFormat = formats.find(format => format.id === view);
  const sections = formats.filter(format => view === 'all' || format.id === view).map(format => ({
    ...format,
    cards: cardsByFormat[format.id].filter(card => {
      const searchable = [card.title, card.description, card.level, card.keywords, topicNames[card.topic]].join(' ').toLowerCase();
      return (!topic || card.topic === topic) && words.every(word => searchable.includes(word));
    }),
  }));
  const matches = sections.reduce((total, section) => total + section.cards.length, 0);
  const availableTopics = new Set(sections.flatMap(section => cardsByFormat[section.id].map(card => card.topic)));

  return (
    <div className="clp-learn-directory">
      <header className="clp-learn-heading">
        <h1>{activeFormat?.label ?? 'Learn to code'}</h1>
        <p>{activeFormat?.description ?? 'Find a tutorial, take a course or follow a learning path.'}</p>
      </header>

      <nav className="clp-learn-nav" aria-label="Learning formats">
        <Link href="/learn" aria-current={view === 'all' ? 'page' : undefined}>All</Link>
        {formats.map(format => <Link key={format.id} href={format.href} data-format={format.id} aria-current={view === format.id ? 'page' : undefined}>{format.label}</Link>)}
      </nav>

      <div className="clp-learn-filters">
        <label className="clp-learn-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search learning resources</span>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search topics" />
        </label>
        <label>
          <span className="sr-only">Filter by topic</span>
          <select value={topic} onChange={event => setTopic(event.target.value)}>
            <option value="">All topics</option>
            {topics.filter(item => availableTopics.has(item.id)).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        {filtered && <button type="button" className="clp-learn-action" onClick={() => { setQuery(''); setTopic(''); }}>Clear filters</button>}
      </div>

      {filtered && <p className="clp-learn-status" role="status">{matches ? `${matches} ${matches === 1 ? 'result' : 'results'}` : 'No resources match these filters.'}</p>}

      {sections.map(section => {
        const Icon = section.icon;
        return (
          <section key={section.id} className="clp-learn-section" data-format={section.id} aria-labelledby={`learn-${section.id}`}>
            {view === 'all' && section.cards.length > 0 && (
              <div className="clp-learn-section-heading">
                <h2 id={`learn-${section.id}`}><Icon size={21} aria-hidden="true" />{section.label}</h2>
                <Link className="clp-learn-action" href={section.href}>View all <span className="sr-only">{section.label}</span><ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            )}
            {(view !== 'all' || !section.cards.length) && <h2 className="sr-only" id={`learn-${section.id}`}>{section.label} catalogue</h2>}
            {view === 'tutorials' ? topics.map(item => {
              const cards = section.cards.filter(card => card.topic === item.id);
              return cards.length > 0 && (
                <div key={item.id} id={`topic-${item.id}`} className="clp-learn-topic">
                  <h2>{item.label}</h2>
                  <div className="clp-learn-grid">{cards.map(card => <Card key={card.href} card={card} action={section.action} />)}</div>
                </div>
              );
            }) : (
              <div className="clp-learn-grid">
                {(view === 'all' && !filtered ? section.cards.slice(0, section.preview) : section.cards)
                  .map(card => <Card key={card.href} card={card} action={section.action} />)}
              </div>
            )}
            {section.id === 'courses' && courseCatalogue.status === 'loading' && <p className="clp-learn-status" role="status">Loading courses…</p>}
            {section.id === 'courses' && courseCatalogue.status === 'error' && (
              <div className="clp-learn-status clp-learn-retry" role="alert">
                <p>Courses are temporarily unavailable.</p>
                <button type="button" className="clp-learn-action" onClick={() => { setCourseCatalogue({ status: 'loading' }); setRetry(value => value + 1); }}>Retry</button>
              </div>
            )}
          </section>
        );
      })}
      {view === 'courses' && courseCatalogue.status === 'ready' && courseCatalogue.cards.length === 0 && !filtered && (
        <p className="clp-learn-status">There are no published courses yet.</p>
      )}
    </div>
  );
}
