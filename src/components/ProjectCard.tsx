import React from 'react';
import Link from 'next/link';
import { Project } from '@/lib/types';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function ProjectCard({ project }: { project: Project }) {
  const diffBadge: Record<string, string> = {
    BEGINNER: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    INTERMEDIATE: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    ADVANCED: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition duration-300">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${diffBadge[project.difficulty]}`}>
            {project.difficulty}
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {project.track}
          </span>
        </div>

        <h3 className="text-lg font-bold text-white mb-2">{project.title}</h3>
        <p className="text-sm text-slate-400 mb-4 line-clamp-2 leading-relaxed">
          {project.description}
        </p>

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {project.techStack.map((tech, i) => (
            <span key={i} className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-mono">
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-4">
          <CheckCircle2 className="w-4 h-4 text-brand-500" />
          <span>{project.tasks.length} Step-by-Step Milestones</span>
        </div>

        <Link
          href={`/projects/${project.slug}`}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-700 hover:border-brand-500 hover:bg-brand-500/10 text-white font-medium text-sm transition"
        >
          <span>View Architecture & Tasks</span>
          <ArrowRight className="w-4 h-4 text-brand-500" />
        </Link>
      </div>
    </div>
  );
}

