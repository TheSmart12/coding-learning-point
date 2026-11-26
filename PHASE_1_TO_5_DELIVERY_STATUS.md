# CodingLearningPoint — Phase 1–5 delivery status (2026-11-15)

This is a **development / staging candidate**, not a production-certified release. Do not deploy it to real users before the checks below.

## Phase 1 — audit and baseline
- Reviewed key security boundaries for certificates, university completion, course enrollment and premium content.
- Existing project contains backup and audit documents; they do not prove all API routes are safe.
- Unresolved: full API authorization audit and automated security test suite.

## Phase 2 — hybrid course access
- Existing `course-access.ts` enforces free/institute/individual policy and server-side redaction of locked lessons.
- Existing course detail POST requires origin and premium entitlement.
- Unresolved: end-to-end authorization tests; legacy GET still writes to database.

## Phase 3 — institute LMS
- Existing admin institute/member/course-grant APIs retained.
- Added additive InstituteBatch and InstituteBatchMembership models, SQL migration, admin batch create/list and member assignment API.
- Added `/admin/institutes` interface to create institutes and batches.
- Batch membership requires same-organization active STUDENT membership.
- Unresolved: institute self-service dashboards, batch course assignments, scoped instructor grading, audit trail and automated tenant isolation tests.

## Phase 4 — production engineering
- Added read-only `npm run test:smoke` HTTP smoke script.
- Unresolved: dependencies unavailable in this sandbox, so `npm ci`, Prisma generate/validate, TypeScript, ESLint, Next build and DB integration tests NOT run successfully. Monitoring, backup restore drill, security headers verification and load tests also pending.

## Phase 5 — first institute launch
- Backend foundation and basic admin onboarding screen exist.
- Unresolved: actual demo tenant/data, first paying customer onboarding, billing, pricing acceptance, deployment, support and monitoring. No real customer onboarding performed.

## Required staging gate (Windows PowerShell)
1. Back up PostgreSQL and restore it to a disposable staging database.
2. In extracted project run `npm ci` then `npx prisma validate` then `npx prisma generate`.
3. Run `npx tsc --noEmit`, `npm run lint`, `npm run build`.
4. With staging `DATABASE_URL`, run `npx prisma migrate deploy`; inspect migration status and preserve rollback dump.
5. Start the app and run `npm run test:smoke`. Use separate admin, student, instructor and unauthenticated sessions to test tenant isolation, course grants, preview redaction, quiz XP and certificate issuance.
6. Only after all tests pass and issues are fixed, consider deployment.

Do not place `.env`, JWT_SECRET, real DB backups or real user data in shared ZIPs. Do not apply migration directly to production first.
