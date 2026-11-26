# Coding Learning Point — Code Review Report

Review basis: `codinglearningpoint_phase6-8_completed_update.zip` (the latest bundle available in this conversation).

## Fixes applied in this review

1. **Stale JWT role / suspended-account access:** Added `src/lib/session.ts`. Protected API handlers now verify the signed session and reload the user's current role and suspension state from the database. This closes the gap where an old JWT could keep working after an admin changed a role or suspended an account.
2. **Lesson XP race condition:** Lesson completion and its one-time 20 XP award now run in a database transaction.
3. **Quiz XP farming:** A passing quiz now awards the 10 XP reward only the first time the user passes that lesson's quiz (rather than on every retry). Attempt creation and reward are transactional.
4. **Fake quiz certificates:** The public practice quiz previously generated a client-side “official” certificate code that was not stored or verifiable. The UI now clearly identifies it as a practice result, and the legacy submit API no longer returns a fake certificate.
5. **Client-controlled certificate title:** Official programme certificate titles are now fixed server-side rather than accepting arbitrary titles from the browser.
6. **Fake course creation endpoint:** The legacy public `/api/courses` POST returned success without saving anything. It now returns HTTP 405 and directs course creation to the instructor-only API.
7. **Progress API auth consistency:** Updated it to use the current database-backed session helper.

## Important findings still requiring implementation / verification

- Instructor curriculum authoring API exists, but the instructor page does not yet provide a module/lesson editor UI.
- Instructor-created database courses are not yet integrated into the existing public course catalogue/detail pages, which still render the static `COURSES` array. New instructor courses may therefore not appear to students.
- The old course lesson completion UI keeps completion state only in React state; it is not connected to the database progress API.
- Admin overview metrics API exists but the admin UI currently focuses on user management and does not display those metrics.
- The practice quiz is client-rendered and its answer key is included in the frontend bundle; it should be treated as practice content, not a secure exam.
- Add rate limiting / abuse protection to login, registration, quiz submissions and other public endpoints before production.
- Add production deployment hardening: secure secret management and rotation, automated database backups, monitoring, email verification / password reset, and an explicit data-retention policy.

## Validation status

- ZIP integrity can be checked after packaging.
- Full TypeScript / Next.js build could **not** be completed in this review environment because dependency installation timed out and `node_modules` / generated Prisma client are unavailable here. A global TypeScript check consequently reports missing framework / dependency types; those diagnostics are not a valid project build result.
- Browser / end-to-end tests were intentionally not run; keep those for the final testing stage as requested.
- No `.env` or database file was included in, modified by, or replaced through this review bundle.

## Safe local validation sequence

1. Back up the existing SQLite database and `.env`.
2. Extract this update over a copy of the current project, preserving `.env` and the existing database.
3. Run `npm install`.
4. Run `npx prisma generate`.
5. Run `npx prisma validate`.
6. Run `npx tsc --noEmit` and `npm run build`.
7. Do not run a database reset. If Prisma reports a schema change, inspect it and take a fresh database backup before applying any additive migration / `db push`.

This review bundle is a code update, not a claim of production certification.
