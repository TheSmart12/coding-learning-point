import React from 'react';
import Link from 'next/link';
import { Terminal, ArrowRight, BookOpen, Compass, Code2, CheckCircle2 } from 'lucide-react';
import { PROJECTS, ROADMAP_PILLARS } from '@/lib/data';
import ProjectCard from '@/components/ProjectCard';
import PlaygroundEditor from '@/components/PlaygroundEditor';

export default function HomePage() {
  return (
    <div className="clp-home-content space-y-16 py-8 sm:space-y-24">
      {/* Hero Section */}
      <section className="clp-home-hero relative overflow-hidden pb-14 pt-12 sm:pb-20">
        <div className="clp-home-atmosphere" aria-hidden="true" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="mx-auto max-w-5xl text-balance text-[clamp(2.125rem,5vw,4rem)] font-extrabold leading-[1.12] tracking-tight text-[var(--clp-text)]">
            Learn <span className="whitespace-nowrap">full-stack</span> engineering{' '}
            <span className="clp-home-gradient block">
              by building projects
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[var(--clp-muted)] sm:text-xl">
            Learn web fundamentals, build with Next.js and PostgreSQL, and practice deploying applications with Docker.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/learn"
              className="clp-glass-primary flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold"
            >
              <span>Start learning</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/playground"
              className="clp-glass-secondary flex items-center gap-2 rounded-xl border px-6 py-3.5 text-sm font-semibold"
            >
              <Terminal className="size-4 text-[var(--clp-accent)]" aria-hidden="true" />
              <span>Open playground</span>
            </Link>
          </div>

          <nav aria-label="Learning resources" className="clp-home-shortcuts mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 sm:mt-10">
            <Link href="/tutorials" className="clp-learn-action"><BookOpen size={17} aria-hidden="true" /> Tutorials</Link>
            <Link href="/learn/paths" className="clp-learn-action"><Compass size={17} aria-hidden="true" /> Learning paths</Link>
            <Link href="/dry-run" className="clp-learn-action"><Code2 size={17} aria-hidden="true" /> Code dry runs</Link>
          </nav>
        </div>
      </section>

      {/* 4-Pillar Roadmap Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--clp-accent)]">
            <Compass className="w-4 h-4" /> 4-Pillar Engineering Roadmap
          </div>
          <h2 className="text-3xl font-extrabold">Full-stack engineering roadmap</h2>
          <p className="mt-3 text-sm text-[var(--clp-muted)]">Follow structured milestones across the entire modern web development stack.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ROADMAP_PILLARS.map((pillar) => (
            <div key={pillar.id} className="clp-glass-surface clp-glass-hover flex flex-col justify-between rounded-2xl border p-6">
              <div>
                <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${pillar.color} mb-4`} />
                <h3 className="mb-1 text-base font-bold">{pillar.title}</h3>
                <p className="mb-6 text-xs text-[var(--clp-muted)]">{pillar.subtitle}</p>

                <ul className="space-y-2.5">
                  {pillar.skills.slice(0, 5).map((skill, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[var(--clp-muted)]">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[var(--clp-accent)]" aria-hidden="true" />
                      <span>{skill.name}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/roadmap"
                className="clp-learn-action mt-6 justify-between border-t border-[var(--clp-line)] text-xs"
              >
                <span>View Full Roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Code Playground Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--clp-paths-accent)]">
            <Terminal className="w-4 h-4" /> Zero-Config Code Runner
          </div>
          <h2 className="text-3xl font-extrabold">Write, Run & Test Code In Real-Time</h2>
          <p className="mt-2 text-sm text-[var(--clp-muted)]">Test HTML5, CSS3, and modern JavaScript without installing local servers.</p>
        </div>

        <PlaygroundEditor />
      </section>

      {/* Portfolio project previews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--clp-courses-accent)]">
              <Code2 className="w-4 h-4" /> Portfolio Builders
            </div>
            <h2 className="text-3xl font-extrabold">Build your portfolio</h2>
            <p className="mt-1 text-sm text-[var(--clp-muted)]">Each project includes an architecture overview and an implementation checklist.</p>
          </div>
          <Link href="/projects" className="flex items-center gap-1 text-sm font-semibold text-[var(--clp-courses-accent)] hover:underline">
            Browse all {PROJECTS.length} projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PROJECTS.slice(0, 3).map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </div>
  );
}

