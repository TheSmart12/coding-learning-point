import { NextResponse } from 'next/server';
import { QUIZZES } from '@/lib/data';
import { checkAuthRateLimit, readJsonObject } from '@/lib/rate-limit';

export async function POST(req: Request) {
  try {
    const limit = await checkAuthRateLimit(req, 'public-quiz', 30, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many quiz attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfter || 60) } }
      );
    }

    const parsed = await readJsonObject(req);
    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, error: 'Invalid request body.' },
        { status: parsed.status }
      );
    }
    const body = parsed.body;
    const quiz = QUIZZES.find((item) => item.id === body?.quizId);
    if (!quiz) return NextResponse.json({ success: false, error: 'Quiz not found.' }, { status: 404 });
    if (!body.answers || typeof body.answers !== 'object' || Array.isArray(body.answers)) {
      return NextResponse.json({ success: false, error: 'Answers must be supplied as an object.' }, { status: 400 });
    }

    const answers = body.answers as Record<string, unknown>;
    let correctCount = 0;
    const explanations: Record<string, string> = {};
    for (const question of quiz.questions) {
      const answer = answers[question.id];
      if (typeof answer !== 'number' || !Number.isInteger(answer) || answer < 0 || answer >= question.options.length) {
        return NextResponse.json({ success: false, error: 'Answer every question using a valid option.' }, { status: 400 });
      }
      if (answer === question.correctIdx) correctCount += 1;
      explanations[question.id] = question.explanation;
    }

    const score = Math.round((correctCount / quiz.questions.length) * 100);
    const passed = score >= quiz.passingScore;
    return NextResponse.json({ success: true, score, passed, explanations, certificate: null, message: passed ? 'Practice quiz passed. This endpoint does not issue official certificates.' : 'Keep practising and try again.' });
  } catch (error) {
    console.error('Quiz submission failed:', error);
    return NextResponse.json({ success: false, error: 'Invalid quiz submission.' }, { status: 400 });
  }
}
