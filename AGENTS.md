# Coding Learning Point engineering guide

- Start with [Project status](PROJECT_STATUS.md), [Execution plan](MASTER_EXECUTION_PLAN.md), and [Architecture](ARCHITECTURE.md). Use [Test report](TEST_REPORT.md) for verified evidence and [Security audit](SECURITY_AUDIT.md) for open risks.
- Keep existing route URLs and persisted IDs stable when reorganizing learning content. University lesson keys are referenced by progress, quizzes, assignments and certificates.
- Enforce publication, entitlement and role access on the server before returning restricted content. Keep paid chapter text in server-only modules and out of search indexes and client bundles.
- Treat `.env`, local backups, exported logs and database dumps as private. Test migrations and write flows against a disposable PostgreSQL instance. Coordinate live deployment and destructive operations with the founder.
- Use `npm run db:generate`, `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. Follow the [Deployment guide](DEPLOYMENT_GUIDE.md) for PostgreSQL and production HTTP checks.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
