# Coding Learning Point — Phase 1 Progress

This is a separate upgrade copy; the original project remains unchanged.

## Implemented
- Removed client-side fake login, demo role switching, and fabricated OAuth success paths.
- Added database-backed email/password registration and login. Public registration creates STUDENT accounts only; elevated roles must be provisioned by an administrator.
- Added HttpOnly, SameSite session cookies and signed tokens. `JWT_SECRET` is mandatory; there is no hard-coded fallback.
- Removed plaintext-password acceptance and use PBKDF2-SHA512 with 310,000 iterations for new passwords.
- Added cryptographic session validation and role-aware middleware for `/admin`, `/instructor`, and `/dashboard`.
- Added logout endpoint.
- Replaced progress echo with authenticated, enrollment-checked database persistence.
- Added missing `MarkdownContent` component; raw HTML is not executed.
- Updated `.env.example` with required secret configuration.

## Setup
1. Copy `.env.example` to `.env`; set a unique random `JWT_SECRET` (32+ characters).
2. Configure `DATABASE_URL`; run `npm install`, `npx prisma generate`, and `npx prisma db push`.
3. Existing plaintext demo passwords are intentionally no longer accepted. Create accounts again or perform a secure password reset/migration.
4. OAuth buttons explain that provider login is not configured; they no longer fabricate sessions.

## Remaining work
- Rate limiting, email verification, password reset, CSRF hardening across all mutation endpoints, and OAuth integration.
- Certificate/course mutation APIs still need authorization and real database rules.
- Full curriculum expansion and lesson authoring/content pipeline are later phases.

## Validation
Source changes are applied. Build and database integration tests still need to run after dependencies and a configured database are available. This is not yet a production-ready release.

## Phase 2 — University curriculum blueprint

- Added `/university`, a searchable and filterable programme map covering 16 domains across four knowledge areas and four progression levels.
- Each domain documents prerequisites, competencies, practical lab ideas and a capstone outcome.
- Added desktop and mobile navigation links while retaining the existing Courses and Roadmap pages.
- The page explicitly distinguishes the curriculum blueprint from lessons already published; it does not pretend that every planned lesson exists today.
- Source of truth: `src/lib/university-curriculum.ts`.
