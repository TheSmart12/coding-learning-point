# CodingLearningPoint — Security hardening handoff (2026-11-15)

For the current release assessment and verification evidence, see [Project status](PROJECT_STATUS.md) and [Test report](TEST_REPORT.md). This document records the November 15 handoff.

This package is an **incremental security-hardened source release**, not a certified production deployment.

## Changes applied
- Certificate verification now calls the real certificate lookup API and displays actual DB data; removed fake verified state and fabricated recipient.
- Certificate issuance now requires completed **and passed** quizzes for each published lesson, serializes concurrent issuance per user/programme, and returns existing certificates on retries.
- Only three hand-authored foundation lessons are treated as published; generated domain lessons remain curriculum blueprints and are not credential-eligible.
- University quiz XP and completion XP are serialized per user/lesson with PostgreSQL transaction advisory locks; lesson completion requires a passed quiz.
- Certificate lookup validates code and sets no-store cache policy; private certificate and student summary responses use private no-store.
- Course enrollment POST now checks request origin.
- Certificate copy accurately describes the currently enforced lesson/quiz completion requirement.
- University domain count now comes from actual domain data.

## Important remaining blockers
1. **Institute/multi-tenant LMS is not implemented**. No tenant isolation or premium entitlement system. Do not publish premium course content: existing course detail GET exposes published lesson content to unauthenticated visitors, and self-enrollment does not grant payment authorization. Design and implement course access controls before premium launch.
2. No live PostgreSQL-backed end-to-end or concurrency tests have been run in this environment. Test against a disposable staging database before deployment.
3. Database-enforced unique certificate-per-user/programme and durable XP ledger are still recommended. Current issuance/XP locks apply to this app's routes, but do not constrain other writers.
4. The credential policy covers the currently published foundation lessons and their quizzes, **not** assignments, practical grading, or the full engineering curriculum. Certificate title/policy should be revised before offering it as a comprehensive engineering qualification.
5. Security review of every API, automated integration tests, deployment infrastructure, backups/restore, logging/monitoring, email, rate limiting behind the real reverse proxy, and production secrets management remain outstanding.
6. `npm ci`, TypeScript, lint, Prisma validation and production build must be executed in a working environment. Do not assume a successful build from this package alone.

## Local validation commands
```powershell
npm ci
npx prisma generate
npx prisma validate
npx tsc --noEmit
npm run lint
npm run build
```

Keep `.env` and database dumps out of public repositories and distribution ZIPs. Set a unique 32+ character JWT_SECRET and a secured PostgreSQL DATABASE_URL in deployment secrets. Use a staging DB to validate migrations; do not run `prisma db push` against production without review.

## 2026-11-15 institute-access update
An additive migration and API-only institute membership/course-grant foundation were added. This does NOT complete tenant-aware instructor workflows, payment processing, batch management, tenant-scoped assignments or end-to-end security verification. Migration has NOT been run against a live DB in this environment. See `INSTITUTE_LMS_IMPLEMENTATION.md`.
