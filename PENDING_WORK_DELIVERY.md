# CodingLearningPoint — pending work update

## Implemented
- Course detail GET no longer writes legacy courses to PostgreSQL. Legacy catalogue entries remain read-only until explicitly imported.
- Catalogue no longer republishes unpublished database courses via matching legacy slugs.
- Database outage returns HTTP 503 instead of potentially exposing stale catalogue visibility.
- Five source-level security contract tests added; all five passed under Node 22.16.0. Run with `npm run test:security`.

## Not yet production-certified
- `npm ci` could not complete offline due missing npm cache dependencies. Prisma validate/generate, TypeScript, ESLint and Next production build not verified here.
- PostgreSQL migration, integration and browser E2E tests, adversarial tenant isolation, monitoring, backup restore drill, email and deployment checks remain pending.
- Institute self-service, scoped instructor grading, batch-course grants, billing and actual customer onboarding are incomplete.
- Legacy course enrollment/progress needs a controlled import; never use GET to migrate data.

## Safe staging gate
Extract separately, then run `npm ci`, `npx prisma validate`, `npx prisma generate`, `npm run test:security`, `npx tsc --noEmit`, `npm run lint`, `npm run build`. Back up and restore PostgreSQL to staging before running `npx prisma migrate deploy`. Do not use with paying customers until access and tenant-isolation E2E tests pass.
