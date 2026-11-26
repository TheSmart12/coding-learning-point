'use client';

import React, { useState } from 'react';
import { PROJECTS } from '@/lib/data';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Circle, Github } from 'lucide-react';

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = PROJECTS.find((item) => item.slug === slug);
  if (!project) notFound();
  return <ProjectDetail key={slug} project={project} />;
}

function ProjectDetail({ project }: { project: (typeof PROJECTS)[number] }) {
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);

  const toggleTask = (idx: number) => {
    setCompletedTasks((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const progress = Math.round((completedTasks.length / project.tasks.length) * 100);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/projects" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-6">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
      </Link>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                {project.difficulty}
              </span>
              <span className="text-xs text-slate-400 font-mono">{project.track} TRACK</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">{project.title}</h1>
          </div>

          <div className="bg-slate-950 px-4 py-2 rounded-2xl border border-slate-800 text-right">
            <span className="text-xs text-slate-400 block font-mono">Progress</span>
            <span className="text-lg font-bold text-amber-400 font-mono">{progress}% Complete</span>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Architecture overview</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{project.description}</p>
        </div>

        {/* Tech Stack */}
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Required tech stack</h2>
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((t, i) => (
              <span key={i} className="text-xs bg-slate-800 text-slate-200 px-3 py-1 rounded-lg border border-slate-700 font-mono">
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Step-by-Step Task Checklist */}
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex flex-wrap items-center justify-between gap-2">
            <span>Milestone Implementation Checklist</span>
            <span className="text-xs text-slate-400 font-normal">({completedTasks.length} / {project.tasks.length} Done)</span>
          </h2>
          <p className="mb-3 text-xs text-slate-400">Checklist progress is kept while this page is open.</p>

          <div className="space-y-3">
            {project.tasks.map((task, idx) => {
              const done = completedTasks.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={done}
                  onClick={() => toggleTask(idx)}
                  className={`w-full text-left p-4 rounded-2xl border text-sm flex items-start gap-3 transition ${
                    done
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 font-medium'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                  )}
                  <span>
                    <strong>Step {idx + 1}:</strong> {task}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Starter Repo Action */}
        {project.starterRepo && <div className="pt-6 border-t border-slate-800">
            <a
              href={project.starterRepo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700"
            >
              <Github className="w-4 h-4" /> View starter repository
            </a>
        </div>}
      </div>
    </div>
  );
}

