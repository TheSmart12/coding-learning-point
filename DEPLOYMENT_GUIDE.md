# Deployment and rollback

## Prepare the environment

Use Node.js 22, npm 12 and PostgreSQL 17 to match the validation workflow. Store `DATABASE_URL`, `JWT_SECRET`, `APP_URL`, `RESEND_API_KEY` and `EMAIL_FROM` in the deployment secret store. Generate the signing secret from a cryptographic random source and set `APP_URL` to the canonical HTTPS origin. Browser mutation requests must match that configured scheme, host and port. Replace client-supplied `X-Real-IP` and `X-Forwarded-For` headers at the ingress. Restrict direct access to the application behind that ingress.

Use a PostgreSQL migration identity that can create the `pg_trgm` extension and apply DDL. Give the runtime identity only the privileges required by the app. Keep PostgreSQL traffic private and enable TLS as appropriate for the database environment.

## Stage and verify

1. Create and test a PostgreSQL backup before any live migration. Rehearse the upgrade using a restored, access-controlled staging copy. Record the backup reference, migration baseline and application artifact version. [PostgreSQL backup and restore](https://www.postgresql.org/docs/17/backup.html)
2. Install locked dependencies and generate the Prisma client. Validate the database migration history and apply pending migrations once through the release job.

   ```bash
   npm ci
   npm run db:generate
   npx prisma validate
   npx prisma migrate deploy
   npx prisma migrate status
   npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

3. Start the artifact with `npm start`. Route readiness to `GET /api/health`. A `503` response means the app could not reach its database. Public routes provide a separate process liveness signal.
4. Verify staging sign-up, authenticated student and staff use, role revocation, and all book subscription states. The administrator grants or revokes book access under `/admin/book-subscriptions`. Grant dates include the selected date in UTC.
5. Exercise the real password-reset flow using a verified sending domain and a test mailbox. Validate delivery, signed session cookies, origin handling, security headers and rate limiting through the deployed HTTPS ingress. Monitor API error rate, database latency and pool errors, and email delivery.
6. For repeatable smoke checks, set `CLP_BASE_URL` and `CLP_REQUIRE_DATABASE=1`, then run `npm run test:smoke`. The write-capable suites in `tests/lms.e2e.ts` and `tests/books.e2e.ts` require loopback and the disposable `clp_validation` database.

## Roll back

Keep the preceding application artifact and configuration ready to redeploy. Shift traffic back if readiness, error rate, authorization or learner-critical flows regress. The book subscription migration adds a table and leaves earlier tables in place, so the preceding app can run with the additive table present. Keep the subscription rows for a subsequent rollout. Restore database contents only through the approved recovery procedure after reconciling writes made since the backup. Confirm readiness and rerun smoke checks after rollback.
