'use client';

import React, { useState } from 'react';
import { QUIZZES } from '@/lib/data';
import { Award, CheckCircle2, XCircle, RotateCcw, ShieldCheck } from 'lucide-react';

export default function QuizzesPage() {
  const [selectedQuizIdx, setSelectedQuizIdx] = useState(0);
  const quiz = QUIZZES[selectedQuizIdx];

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const calculateScore = () => {
    let correct = 0;
    quiz.questions.forEach((q) => {
      if (answers[q.id] === q.correctIdx) correct++;
    });
    return Math.round((correct / quiz.questions.length) * 100);
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const score = calculateScore();
  const passed = score >= quiz.passingScore;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 text-purple-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Award className="w-4 h-4" /> Automated Assessment Engine
        </div>
        <h1 className="text-3xl font-extrabold text-white">Certification Exams & Quizzes</h1>
        <p className="text-slate-400 text-sm mt-2">
          Practice with track-based quizzes, review explanations, and track your score. Official programme certificates are issued only after the required curriculum is completed.
        </p>

        {/* Quiz Switcher */}
        <div className="mt-6 flex justify-center gap-2">
          {QUIZZES.map((q, idx) => (
            <button
              key={q.id}
              onClick={() => {
                setSelectedQuizIdx(idx);
                handleReset();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                selectedQuizIdx === idx
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {q.track} Exam ({q.questions.length} Qs)
            </button>
          ))}
        </div>
      </div>

      {/* Quiz Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
          <div>
            <span className="text-xs font-mono text-purple-400">{quiz.track} TRACK</span>
            <h2 className="text-xl font-bold text-white mt-0.5">{quiz.title}</h2>
          </div>
          <div className="text-xs bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-300 font-mono">
            Passing Threshold: {quiz.passingScore}%
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-8">
          {quiz.questions.map((q, qIdx) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} className="space-y-3">
                <p className="text-sm font-semibold text-white">
                  <span className="text-purple-400 font-mono mr-2">Q{qIdx + 1}.</span>
                  {q.prompt}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    let borderClass = 'border-slate-800 bg-slate-950/60 hover:border-slate-700';

                    if (submitted) {
                      if (oIdx === q.correctIdx) {
                        borderClass = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300';
                      } else if (isSelected && oIdx !== q.correctIdx) {
                        borderClass = 'border-rose-500/50 bg-rose-500/10 text-rose-300';
                      }
                    } else if (isSelected) {
                      borderClass = 'border-purple-500 bg-purple-500/10 text-purple-300 font-medium';
                    }

                    return (
                      <button
                        key={oIdx}
                        disabled={submitted}
                        onClick={() => handleSelectOption(q.id, oIdx)}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs flex items-center justify-between transition ${borderClass}`}
                      >
                        <span>{opt}</span>
                        {submitted && oIdx === q.correctIdx && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                        {submitted && isSelected && oIdx !== q.correctIdx && (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="text-xs bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-400">
                    <strong className="text-slate-300">Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={Object.keys(answers).length < quiz.questions.length}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold text-xs transition"
            >
              Submit Exam For Evaluation
            </button>
          ) : (
            <div className="w-full flex items-center justify-between">
              <div className="text-sm">
                Score:{' '}
                <strong className={passed ? 'text-emerald-400' : 'text-rose-400'}>
                  {score}% ({passed ? 'Passed' : `Passing score ${quiz.passingScore}%`})
                </strong>
              </div>
              <button
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retry Exam
              </button>
            </div>
          )}
        </div>
      </div>

      {submitted && passed && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
          <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <h3 className="text-xl font-bold text-white">Quiz completed successfully!</h3>
          <p className="text-sm text-slate-300 mt-2">You passed this practice assessment. This result is not an official certificate. Complete the required university programme to request a verifiable certificate.</p>
        </div>
      )}
    </div>
  );
}
