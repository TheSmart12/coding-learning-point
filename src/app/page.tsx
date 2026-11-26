import React from 'react';
import Link from 'next/link';
import { Terminal, ArrowRight, BookOpen, Compass, Code2, CheckCircle2 } from 'lucide-react';
import { PROJECTS, ROADMAP_PILLARS } from '@/lib/data';
import ProjectCard from '@/components/ProjectCard';
import PlaygroundEditor from '@/components/PlaygroundEditor';

export default function HomePage() {
  return (
    <div className="clp-home-content space-y-24 py-8">
      {/* Hero Section */}
      <section className="clp-home-hero relative overflow-hidden pt-12 pb-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Learn full-stack engineering{' '}
            <span className="clp-home-gradient bg-gradient-to-r from-brand-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              by building projects
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Learn web fundamentals, build with Next.js and PostgreSQL, and practice deploying applications with Docker.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/learn"
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-emerald-500 text-slate-950 font-extrabold text-sm shadow-xl shadow-brand-500/20 hover:scale-105 transition duration-200 flex items-center gap-2"
            >
              <span>Start learning</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/playground"
              className="px-6 py-3.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-semibold text-sm hover:border-slate-700 hover:bg-slate-800 transition duration-200 flex items-center gap-2"
            >
              <Terminal className="w-4 h-4 text-brand-500" />
              <span>Open playground</span>
            </Link>
          </div>

          <nav aria-label="Learning resources" className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-4 text-sm font-semibold">
            <Link href="/tutorials" className="inline-flex items-center gap-2 text-slate-300 hover:text-brand-400"><BookOpen size={17} aria-hidden="true" /> Tutorials</Link>
            <Link href="/learn/paths" className="inline-flex items-center gap-2 text-slate-300 hover:text-brand-400"><Compass size={17} aria-hidden="true" /> Learning paths</Link>
            <Link href="/dry-run" className="inline-flex items-center gap-2 text-slate-300 hover:text-brand-400"><Code2 size={17} aria-hidden="true" /> Code dry runs</Link>
          </nav>
        </div>
      </section>

      {/* 4-Pillar Roadmap Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Compass className="w-4 h-4" /> 4-Pillar Engineering Roadmap
          </div>
          <h2 className="text-3xl font-extrabold text-white">Full-stack engineering roadmap</h2>
          <p className="text-slate-400 text-sm mt-3">Follow structured milestones across the entire modern web development stack.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ROADMAP_PILLARS.map((pillar) => (
            <div key={pillar.id} className="clp-glass bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${pillar.color} mb-4`} />
                <h3 className="font-bold text-white text-base mb-1">{pillar.title}</h3>
                <p className="text-xs text-slate-400 mb-6">{pillar.subtitle}</p>

                <ul className="space-y-2.5">
                  {pillar.skills.slice(0, 5).map((skill, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                      <span>{skill.name}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/roadmap"
                className="mt-6 pt-4 border-t border-slate-800 text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center justify-between"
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
          <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Terminal className="w-4 h-4" /> Zero-Config Code Runner
          </div>
          <h2 className="text-3xl font-extrabold text-white">Write, Run & Test Code In Real-Time</h2>
          <p className="text-slate-400 text-sm mt-2">Test HTML5, CSS3, and modern JavaScript without installing local servers.</p>
        </div>

        <PlaygroundEditor />
      </section>

      {/* Portfolio project previews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Code2 className="w-4 h-4" /> Portfolio Builders
            </div>
            <h2 className="text-3xl font-extrabold text-white">Build your portfolio</h2>
            <p className="text-slate-400 text-sm mt-1">Each project includes an architecture overview and an implementation checklist.</p>
          </div>
          <Link href="/projects" className="text-sm font-semibold text-amber-400 hover:underline flex items-center gap-1">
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

