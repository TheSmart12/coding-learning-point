import React from 'react';
import Link from 'next/link';
import { Project } from '@/lib/types';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function ProjectCard({ project }: { project: Project }) {
  const diffBadge: Record<string, string> = {
    BEGINNER: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
    INTERMEDIATE: 'text-amber-800 dark:text-amber-300 bg-amber-500/10 border-amber-500/20',
    ADVANCED: 'text-rose-700 dark:text-rose-300 bg-rose-500/10 border-rose-500/20',
  };

  return (
    <div className="clp-glass-surface clp-glass-hover flex flex-col justify-between rounded-2xl border p-6 text-[var(--clp-text)]">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${diffBadge[project.difficulty]}`}>
            {project.difficulty}
          </span>
          <span className="font-mono text-xs text-[var(--clp-muted)]">
            {project.track}
          </span>
        </div>

        <h3 className="mb-2 text-lg font-bold">{project.title}</h3>
        <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-[var(--clp-muted)]">
          {project.description}
        </p>

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {project.techStack.map((tech, i) => (
            <span key={i} className="rounded-md bg-[var(--clp-accent-surface)] px-2 py-0.5 font-mono text-xs text-[var(--clp-accent)]">
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center gap-1.5 text-xs text-[var(--clp-muted)]">
          <CheckCircle2 className="size-4 text-[var(--clp-accent)]" aria-hidden="true" />
          <span>{project.tasks.length} Step-by-Step Milestones</span>
        </div>

        <Link
          href={`/projects/${project.slug}`}
          className="clp-glass-link flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--clp-glass-edge)] px-3 py-2.5 text-sm font-medium"
        >
          <span>View Architecture & Tasks</span>
          <ArrowRight className="size-4 shrink-0 text-[var(--clp-accent)]" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

