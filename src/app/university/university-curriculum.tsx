'use client';

import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { CURRICULUM_AREAS, CURRICULUM_LEVELS, UNIVERSITY_DOMAINS } from '@/lib/university-curriculum';

const levelLabels = {
  FOUNDATION: 'Foundation',
  CORE: 'Core',
  ADVANCED: 'Advanced',
  SPECIALIST: 'Specialist',
};

const areaLabels = {
  FOUNDATIONS: 'Foundations',
  'PRODUCT ENGINEERING': 'Product engineering',
  'PLATFORM & RELIABILITY': 'Platform and reliability',
  'INTELLIGENT SYSTEMS': 'Intelligent systems',
};

export default function UniversityCurriculum({ publishedDomainIds }: { publishedDomainIds: string[] }) {
  const [area, setArea] = useState('ALL');
  const [level, setLevel] = useState('ALL');
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const visibleDomains = UNIVERSITY_DOMAINS.filter(domain => {
    const text = `${domain.title} ${domain.summary} ${domain.competencies.join(' ')}`.toLowerCase();
    return (area === 'ALL' || domain.area === area)
      && (level === 'ALL' || domain.level === level)
      && text.includes(search);
  });
  const controlClass = 'min-h-11 w-full rounded-lg border border-[var(--clp-line)] bg-[var(--clp-panel-strong)] px-3 text-sm text-[var(--clp-text)]';

  return (
    <section id="roadmap" aria-labelledby="roadmap-title" className="mt-12 scroll-mt-28 border-t border-[var(--clp-line)] pt-9">
      <h2 id="roadmap-title" className="text-xl font-semibold">University programme roadmap</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--clp-muted)]">
        Explore the software engineering curriculum. Each outline describes planned competencies, labs and a capstone. The lesson count shows how much of each domain is published today.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="grid gap-1.5 text-sm font-medium">
          Search the roadmap
          <span className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--clp-muted)]" />
            <input type="search" value={query} onChange={event => setQuery(event.target.value)}
              placeholder="Domain or skill" className={`${controlClass} pl-9`} />
          </span>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Knowledge area
          <select value={area} onChange={event => setArea(event.target.value)} className={controlClass}>
            <option value="ALL">All areas</option>
            {CURRICULUM_AREAS.map(item => <option key={item} value={item}>{areaLabels[item]}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Level
          <select value={level} onChange={event => setLevel(event.target.value)} className={controlClass}>
            <option value="ALL">All levels</option>
            {CURRICULUM_LEVELS.map(item => <option key={item} value={item}>{levelLabels[item]}</option>)}
          </select>
        </label>
      </div>

      <p role="status" className="mt-4 text-sm text-[var(--clp-muted)]">
        {visibleDomains.length ? `Showing ${visibleDomains.length} of ${UNIVERSITY_DOMAINS.length} domains` : 'No domains match those filters.'}
      </p>
      <div className="mt-3 grid gap-3 md:grid-cols-2 md:items-start">
        {visibleDomains.map(domain => {
          const count = publishedDomainIds.filter(id => id === domain.id).length;
          return (
            <article key={domain.id} className="rounded-xl border border-[var(--clp-line)] bg-[var(--clp-panel)] p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--clp-muted)]">
                <span>{areaLabels[domain.area]}</span>
                <span aria-hidden="true">·</span>
                <span>{levelLabels[domain.level]}</span>
              </div>
              <h3 className="mt-2 text-base font-semibold">{domain.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--clp-muted)]">{domain.summary}</p>
              <p className={`mt-3 inline-flex rounded-md px-2 py-1 text-xs font-semibold ${count ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300' : 'bg-[var(--clp-panel-strong)] text-[var(--clp-muted)]'}`}>
                {count ? `${count} published ${count === 1 ? 'lesson' : 'lessons'}` : 'Planned'}
              </p>
              <details className="group mt-3 border-t border-[var(--clp-line)]">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold hover:underline [&::-webkit-details-marker]:hidden">
                  View domain outline
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-[var(--clp-muted)] motion-safe:transition-transform group-open:rotate-180" />
                </summary>
                <div className="space-y-4 pt-1 text-sm leading-6 text-[var(--clp-muted)]">
                  <div>
                    <h4 className="font-semibold text-[var(--clp-text)]">Prerequisites</h4>
                    <p>{domain.prerequisites.join(', ')}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--clp-text)]">Planned competencies</h4>
                    <ul className="list-disc space-y-1 pl-5">{domain.competencies.map(item => <li key={item}>{item}</li>)}</ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--clp-text)]">Planned labs</h4>
                    <ul className="list-disc space-y-1 pl-5">{domain.labs.map(item => <li key={item}>{item}</li>)}</ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--clp-text)]">Planned capstone</h4>
                    <p>{domain.capstone}</p>
                  </div>
                </div>
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}
