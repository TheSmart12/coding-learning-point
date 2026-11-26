'use client';

import React, { useState } from 'react';
import { PROJECTS } from '@/lib/data';
import ProjectCard from '@/components/ProjectCard';
import { Code2 } from 'lucide-react';

export default function ProjectsPage() {
  const [diffFilter, setDiffFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();
  const filtered = PROJECTS.filter((p) => {
    const matchesDiff = diffFilter === 'ALL' || p.difficulty === diffFilter;
    const matchesSearch = [p.title, p.description, ...p.techStack].some(value => value.toLowerCase().includes(query));
    return matchesDiff && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl mb-10">
        <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Code2 className="w-4 h-4" /> Production Portfolio
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Developer portfolio projects
        </h1>
        <p className="text-slate-400 text-sm mt-2">
          Choose a project and follow its implementation milestones, from frontend fundamentals to distributed systems.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto" role="group" aria-label="Project difficulty">
          {['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={diffFilter === d}
              onClick={() => setDiffFilter(d)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                diffFilter === d
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {d === 'ALL' ? `All (${PROJECTS.length})` : d[0] + d.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <input
          type="search"
          aria-label="Search portfolio projects"
          placeholder="Search by title or technology"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Projects Grid */}
      <p role="status" className="mb-4 text-sm text-slate-400">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'} found</p>
      {filtered.length > 0 ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((proj) => (
          <ProjectCard key={proj.id} project={proj} />
        ))}
      </div> : <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <p className="text-sm text-slate-300">Try a broader search or choose another difficulty.</p>
        <button type="button" onClick={() => { setDiffFilter('ALL'); setSearch(''); }} className="mt-3 text-sm font-semibold text-amber-400 hover:underline">Clear filters</button>
      </div>}
    </div>
  );
}

