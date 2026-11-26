# Institute LMS foundation — implementation notes

This release adds additive Prisma migration `20261115153000_institute_access_foundation` and server-enforced course access.

## Safe rollout
1. Back up PostgreSQL with pg_dump; test restore to staging.
2. Run `npm ci`, `npx prisma validate`, `npx prisma generate`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
3. On **staging** run `npx prisma migrate deploy` then integration tests with real database and cookies. Confirm zero legacy courses lost.
4. Only after staging verification, deploy migration to production before starting the new application version. Old version + new DB is safe because schema is additive; new version + old DB is not.
5. Keep all existing courses PUBLIC_FREE until premium content is reviewed and explicitly assigned a policy.

## Admin API (ADMIN role only; origin required on writes)
- `POST /api/admin/institutes` `{ "name": "Example Institute", "slug": "example-institute" }`
- `GET /api/admin/institutes`, `GET/PATCH /api/admin/institutes/:id` (PATCH `{ "isActive": false }`)
- `PUT /api/admin/institutes/:id/memberships` `{ "userId": "...", "role": "STUDENT", "isActive": true }`
- `PUT /api/admin/institutes/:id/courses` `{ "courseId": "...", "isActive": true }`
- `PATCH /api/admin/institutes/course-access` `{ "courseId": "...", "accessPolicy": "INSTITUTE_PREMIUM" }` or `{ "courseId": "...", "lessonId": "...", "isFreePreview": true }`.

A student needs active membership + active institute + active institute course grant for INSTITUTE_PREMIUM, or a direct active CourseEntitlement. Self-enrollment does not grant access. INDIVIDUAL_PAID requires direct entitlement (no payment checkout yet). Only preview lessons are returned with content to unauthorized users; locked lesson content, starter code, and video URL are stripped by server.

## Important gaps
- Admin interface for managing institutes/batches, billing, full instructor scoping, per-tenant assignment submissions, comprehensive tests and audit logging are not yet implemented.
- Existing lesson progress XP is protected with a per-user+lesson advisory transaction lock, but a durable XP ledger is still recommended.
- Existing course GET still migrates legacy course content on demand; move this to an explicit seed/migration in a later hardening pass.
- This is **not** a verified production deployment. Do not enable paid access before staging tests and security review.
