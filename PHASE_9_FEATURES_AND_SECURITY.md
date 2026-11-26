# Phase 9 – Instructor, Catalogue, Progress, Admin & Security

## Implemented
- Instructor visual curriculum studio: create courses, modules and lessons; edit module titles and lesson title/content/duration.
- Course ownership: instructors can manage only courses they created; administrators can manage all courses.
- Publishing requires at least one module containing at least one lesson.
- Public catalogue reads published database courses and merges them with the legacy static catalogue.
- Legacy static course detail is migrated lazily into Course/Module/Lesson rows while retaining stable course/module/lesson IDs. This allows existing lesson IDs to be used for database progress.
- Course enrollment and lesson completion are persisted. First-ever lesson completion awards 20 XP once; toggling a lesson incomplete and complete again does not award repeat XP.
- Admin dashboard shows users, courses, published courses, submissions, pending submissions and certificates.
- Login and registration have persistent per-IP/email and per-IP rate limits (8 identity attempts and 30 network attempts per 15 minutes), plus same-host Origin validation.
- Security response headers and `X-Powered-By` removal are configured.

## Required database update (additive)
The Prisma schema adds `Course.createdById` (nullable relation) and `AuthRateLimit`. Existing records remain valid; old courses have a null creator and remain manageable by ADMIN. Back up the existing SQLite database before applying the schema.

From the project directory:

```powershell
Copy-Item .\prisma\dev.db .\prisma\dev.db.backup -ErrorAction Stop
npm install
npx prisma generate
npx prisma validate
npx prisma db push
npx tsc --noEmit
npm run build
```

If `DATABASE_URL` points somewhere other than `prisma/dev.db`, back up the actual database file specified by that URL instead. Do not run `prisma migrate reset`, `db push --force-reset`, or delete the database.

## Security / deployment notes
- Set a unique random `JWT_SECRET` of at least 32 characters; do not commit `.env`.
- Use HTTPS in production. Cookie `Secure` is enabled automatically when `NODE_ENV=production`.
- Persistent rate limiting is stored in the same Prisma database. For horizontally scaled production, use a shared transactional database; this project currently uses SQLite, which is best suited to a single persistent application instance.
- Configure trusted proxy headers at the hosting layer. The limiter uses `x-real-ip` / first `x-forwarded-for` value.
- The Content Security Policy permits inline scripts/styles for Next.js compatibility. A nonce-based strict CSP should be considered after auditing all third-party embeds and runtime scripts.
- Email verification, password reset, MFA, audit logging, automated database backups, and external monitoring remain future production-hardening work.

## Verification status
The code bundle has not had a full dependency install, generated Prisma client, TypeScript check with project dependencies, or Next.js production build in this environment. `npm install` timed out here. Run the commands above locally before deployment. Browser/end-to-end testing remains the final stage.
