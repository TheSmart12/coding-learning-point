'use client';

import React, { useState } from 'react';
import { ROADMAP_PILLARS } from '@/lib/data';
import { Compass, CheckCircle2, Circle } from 'lucide-react';

export default function RoadmapPage() {
  const [completedSkills, setCompletedSkills] = useState<string[]>([]);

  const toggleSkill = (skillName: string) => {
    setCompletedSkills((prev) =>
      prev.includes(skillName) ? prev.filter((s) => s !== skillName) : [...prev, skillName]
    );
  };

  const totalSkills = ROADMAP_PILLARS.reduce((acc, p) => acc + p.skills.length, 0);
  const percent = Math.round((completedSkills.length / totalSkills) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="max-w-3xl mb-12">
        <div className="inline-flex items-center gap-1.5 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Compass className="w-4 h-4" /> 4-Pillar Developer Architecture
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Interactive Full-Stack Roadmap
        </h1>
        <p className="text-slate-400 text-sm mt-2">
          Track your personal milestone progress across Frontend, Backend, Databases, and DevOps. Click any skill to toggle completion!
        </p>

        {/* Global Progress Bar */}
        <div className="mt-6 bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
          <div className="flex-1 bg-slate-800 h-3 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-brand-500 h-full transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="text-sm font-bold text-white font-mono">{percent}% Mastered</span>
          <span className="text-xs text-slate-400 font-mono">({completedSkills.length}/{totalSkills})</span>
        </div>
      </div>

      {/* 4 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {ROADMAP_PILLARS.map((pillar, idx) => (
          <div key={pillar.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono text-slate-400">Pillar 0{idx + 1}</span>
                <h2 className="text-xl font-bold text-white mt-0.5">{pillar.title}</h2>
                <p className="text-xs text-slate-400">{pillar.subtitle}</p>
              </div>
            </div>

            <div className="space-y-3">
              {pillar.skills.map((skill, sIdx) => {
                const isChecked = completedSkills.includes(skill.name);
                return (
                  <button
                    key={sIdx}
                    onClick={() => toggleSkill(skill.name)}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs flex items-center justify-between transition ${
                      isChecked
                        ? 'bg-brand-500/10 border-brand-500/30 text-brand-300 font-semibold'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isChecked ? (
                        <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-600 shrink-0" />
                      )}
                      <span>{skill.name}</span>
                    </div>

                    <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400 font-mono">
                      {skill.level}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
