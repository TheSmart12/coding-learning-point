# Changelog

## November 24, 2026

- Added a searchable topic library and a shared tutorial reader with section navigation, expandable lesson groups and a mobile outline. Published 59 original lessons across Python, C, C++, advanced DSA, PostgreSQL, computer science and developer tools. Existing tutorial lesson links keep their anchors.
- Published nine original JavaScript DSA tutorials. Each includes a trace, expected output, complexity, pitfalls and a worked solution. Connected the series to the catalogue, study guide, search and two dry-run labs.

- Added a premium books catalogue, chapter preview and subscriber reader, and administrator subscription management.
- Unified discovery through the course catalogue. Published University foundations keep existing lesson IDs and now include runnable practice examples and expected outputs.
- Added University and study guide assessment coverage to search. Database search uses a consistent publication snapshot and rejects unknown access policies.
- Removed fabricated learner-facing counts, the default demo-account seed and misleading course ratings from the public catalogue.
- Improved dashboard loading and error states, authenticated navigation and sign-out, instructor curriculum management, and administrator assignment review.
- Removed grading keys from initial University lesson responses. Strengthened new certificate codes and added verification rate limiting.
- Fixed browser mutations behind a reverse proxy by validating the exact configured public origin.
- Patched the Effect dependency. Added a database readiness check, repeatable validation workflow, content and authorization regressions, and disposable PostgreSQL journey tests.

### Source and configuration changes

| Area | Files |
| --- | --- |
| Books | `src/app/books/page.tsx`, `src/app/books/[bookSlug]/[chapterSlug]/page.tsx`, `src/app/api/books/[bookSlug]/[chapterSlug]/route.ts`, `src/lib/book-catalogue.ts`, `src/lib/book-chapters.ts`, `src/lib/book-reader.ts`, `src/lib/book-subscription-policy.ts` |
| Book administration | `src/app/admin/book-subscriptions/page.tsx`, `src/app/admin/book-subscriptions/subscription-form.tsx`, `src/app/api/admin/book-subscriptions/route.ts` |
| Learning catalogue and search | `src/app/courses/page.tsx`, `src/app/courses/course-catalogue.tsx`, `src/app/api/courses/route.ts`, `src/app/api/search/route.ts`, `src/components/GlobalSearch.tsx`, `src/lib/search-core.ts`, `src/lib/search-db.ts`, `src/lib/search-static.ts`, `src/lib/types.ts`, `scripts/build-search-index.ts`, `public/search-index.json` |
| University and credentials | `src/app/university/page.tsx`, `src/app/university/university-curriculum.tsx`, `src/app/university/learn/[lessonId]/page.tsx`, `src/app/api/university/quiz/submit/route.ts`, `src/components/university/LessonExperience.tsx`, `src/lib/university-lessons.ts`, `src/lib/university-programme.ts`, `src/app/api/certificates/route.ts`, `src/app/api/certificates/[code]/route.ts`, `src/app/verify-certificate/page.tsx`, `src/lib/utils.ts` |
| Landing, dashboards and practice | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/admin/page.tsx`, `src/app/instructor/page.tsx`, `src/app/projects/page.tsx`, `src/app/projects/[slug]/page.tsx`, `src/app/quizzes/page.tsx`, `src/app/api/ai/chat/route.ts`, `src/components/AssignmentReviewPanel.tsx`, `src/components/Footer.tsx`, `src/components/Navbar.tsx`, `src/components/PointAICopilot.tsx`, `src/components/StudentDashboard.tsx`, `src/lib/client-request.ts`, `src/lib/data.ts`, `src/styles/globals.css` |
| Runtime, database and build | `src/app/auth/login/page.tsx`, `src/app/api/auth/session/route.ts`, `src/app/api/health/route.ts`, `src/lib/course-access.ts`, `src/lib/db.ts`, `src/lib/rate-limit.ts`, `prisma/schema.prisma`, `prisma/migrations/20261124120000_book_subscriptions/migration.sql`, `package.json`, `package-lock.json`, `tsconfig.json`, `.env.example`, `.gitignore` |
| Verification | `.github/workflows/verify.yml`, `scripts/production-smoke.mjs`, `tests/book-subscription.test.ts`, `tests/books.e2e.ts`, `tests/global-search.test.cjs`, `tests/learning-content.test.mjs`, `tests/lms.e2e.ts`, `tests/migration-upgrade.e2e.ts`, `tests/security-contracts.test.mjs` |
| Project documentation | `AGENTS.md`, `README.md`, `PROJECT_STATUS.md`, `PRODUCTION_READINESS.md`, `MASTER_EXECUTION_PLAN.md`, `ARCHITECTURE.md`, `SECURITY_AUDIT.md`, `TEST_REPORT.md`, `DECISION_LOG.md`, `CHANGELOG.md`, `DEPLOYMENT_GUIDE.md`, `CURRICULUM_PLAN.md`, `SETUP_GUIDE_HINGLISH.md` |

Removed `prisma/seed.ts` and its npm entry point. Generated Prisma client and Next.js build output can be reproduced from the checked-in source.
