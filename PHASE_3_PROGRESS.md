# Phase 3 — Lesson content engine

## Implemented
- Added a typed, structured lesson content model in `src/lib/university-lessons.ts`.
- Added a reusable lesson experience route at `/university/learn/[lessonId]`.
- Added learning objectives, explanatory lesson material, code examples, practical assignments, submission instructions, point-based rubrics and interactive knowledge checks with explanations.
- Published the first three complete lessons across Computing Foundations and Programming Fundamentals.
- Linked published lessons from the University domain cards and clearly labels domains with no published lessons as blueprint-only.
- Knowledge checks are client-side practice only; no grade or course completion is persisted.

## First publishing batch
1. How Computers Represent Information
2. Algorithms, Pseudocode & Problem Decomposition
3. Variables, Values & Types

## Not yet implemented
- Persistent assignment submission and instructor grading.
- Database-backed quiz attempts and lesson completion for these University lessons.
- Automated code execution/sandbox.
- Full lesson catalogue across all 16 domains.
- Media/video hosting and downloadable lab assets.

## Verification
Source-level checks and archive integrity are performed for this phase. A production build and end-to-end test require dependencies to install successfully in the target environment.

## Phase 4 — LMS assessment persistence
- Added Prisma records for university lesson completion, quiz attempts, and assignment submissions.
- Added authenticated APIs to save completion, submit server-graded quiz attempts, submit assignments, view own submissions, and fetch student learning summary.
- Added instructor/admin-only assignment grading endpoint with score and feedback validation.
- Updated the lesson experience to submit quizzes to the server, save assignment responses, and persist lesson completion.
- Quiz correctness is evaluated server-side; correct answers are not accepted from the browser.
- Apply the schema using `npm run prisma:generate` and `npm run prisma:push` after configuring `DATABASE_URL` and `JWT_SECRET`.
- Existing quiz practice attempts from earlier versions are not imported; these new records begin when students submit after this upgrade.
