import { NextResponse } from 'next/server';
import { QUIZZES } from '@/lib/data';

export async function GET() {
  // Strip correct answer for security
  const safeQuizzes = QUIZZES.map((q) => ({
    id: q.id,
    title: q.title,
    track: q.track,
    passingScore: q.passingScore,
    questions: q.questions.map((qn) => ({
      id: qn.id,
      prompt: qn.prompt,
      options: qn.options,
    })),
  }));

  return NextResponse.json({ success: true, quizzes: safeQuizzes });
}
