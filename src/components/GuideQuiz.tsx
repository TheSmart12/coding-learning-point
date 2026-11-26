'use client';

import { useState } from 'react';
import type { GuideQuestion } from '@/lib/guide-quizzes';

export default function GuideQuiz({ questions, title }: { questions: GuideQuestion[]; title: string }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [graded, setGraded] = useState(false);
  const complete = questions.length > 0 && questions.every((_, index) => answers[index] !== undefined);
  const score = questions.filter((question, index) => answers[index] === question.correct).length;
  return <section className="clp-guide-card clp-learning-quiz">
    <div className="clp-learning-quiz-heading"><span className="clp-guide-tag">SELF-CHECK · {questions.length} QUESTIONS</span><h2>Check your understanding</h2><p>Practice quiz for {title}. Results are shown only in this browser session; it does not award XP or certificates.</p></div>
    {questions.map((question, index) => <fieldset key={question.question} className="clp-quiz-question" disabled={graded}>
      <legend><strong>{index + 1}. {question.question}</strong></legend>
      <div className="clp-quiz-options">{question.options.map((option, optionIndex) => <label key={option} className={graded && optionIndex === question.correct ? 'clp-quiz-correct' : ''}><input type="radio" name={`question-${index}`} checked={answers[index] === optionIndex} onChange={() => setAnswers(old => ({ ...old, [index]: optionIndex }))}/><span>{option}</span></label>)}</div>
      {graded && <p className="clp-quiz-explanation">{answers[index] === question.correct ? 'Correct. ' : 'Review: '}{question.explanation}</p>}
    </fieldset>)}
    <div className="clp-quiz-actions">{graded ? <><strong aria-live="polite">Your score: {score}/{questions.length}</strong><button type="button" onClick={() => { setAnswers({}); setGraded(false); }}>Try again</button></> : <button type="button" disabled={!complete} onClick={() => setGraded(true)}>Check answers</button>}</div>
  </section>;
}
