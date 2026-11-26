# Coding Learning Point — Phase 6–8 update

- Login/signup navigation corrected.
- Prisma 7 + SQLite adapter configuration retained.
- 18 curriculum domains and 36 additional structured lessons/labs included.
- Lesson completion XP and quiz XP retained.
- Daily streak now increments once per UTC day and resets after a missed day.
- Admin panel now reads real database users; admin can update roles and suspend/reactivate accounts. Admin overview metrics API added.
- Instructor panel now creates persistent course drafts and can publish/unpublish/archive them; secured API supports module and lesson authoring.
- Assignment grading queue retained.
- Certificate request requires completion of all published university lessons; certificate verification uses database records.

## Apply safely
1. Backup current project and `.env`.
2. Preserve existing `prisma/dev.db` and `.env`; do not overwrite them.
3. Install dependencies and generate Prisma client.
4. Validate schema. Back up SQLite DB, then apply only additive schema changes using `npx prisma db push` after checking DATABASE_URL.
5. Run TypeScript and production build.
6. Browser/end-to-end testing remains last, as requested.

No destructive database reset is required. Course module/lesson authoring UI, advanced analytics, deployment configuration and environment-specific production hardening remain further work; they are not claimed complete.
