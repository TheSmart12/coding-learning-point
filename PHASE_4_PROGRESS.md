# Phase 4 — LMS Assessment & Progress

## Implemented
1. **University lesson progress** — authenticated users can mark a published university lesson complete; completion is upserted per user and lesson.
2. **Server-graded quiz attempts** — server loads authoritative lesson questions/answers, validates all option indices, calculates score and pass status (70%), and persists attempts.
3. **Assignment submissions** — authenticated students can submit 20–20,000 characters; records begin in `PENDING` status.
4. **Instructor grading** — ADMIN/INSTRUCTOR-only PATCH endpoint records score (0–100), feedback and grading timestamp.
5. **Student summary API** — returns completed lesson count, quiz attempt count, assignment count and five recent quiz attempts.
6. **Lesson UI** — quiz, assignment and completion controls now call the APIs and display success/errors.

## New endpoints
- `POST /api/university/lessons/:lessonId/progress`
- `POST /api/university/quiz/submit`
- `POST /api/university/assignments`
- `GET /api/university/assignments` (students see own; instructors/admins see all)
- `PATCH /api/university/assignments/:submissionId/grade` (instructor/admin only)
- `GET /api/university/me`

## Required setup
- Configure `DATABASE_URL` and `JWT_SECRET` (32+ characters).
- Run `npm install`, `npm run prisma:generate`, and `npm run prisma:push`.
- Run `npm run build` and exercise student/instructor flows before production deployment.

## Limitations
- Quiz attempts and assignment submissions require a signed-in user.
- University content remains statically authored in `src/lib/university-lessons.ts`; this phase persists learner activity, not lesson authoring.
- Assignment grading endpoint is available, but a dedicated instructor grading UI is a later phase.
- No automatic certificate is issued for a university quiz or assignment.
