# Master execution plan

| Priority | Work | Owner | Acceptance evidence |
| --- | --- | --- | --- |
| P0 | Enforce publication and paid-access boundaries on every reader and search route | Backend and security | Anonymous, free, active, expired and revoked account checks. Restricted chapter body absent from public assets. |
| P0 | Protect existing records on migration | Database and reliability | All migrations apply to disposable PostgreSQL. Upgrade preserves existing IDs and stored progress. Prisma reports no managed-schema drift. |
| P1 | Preserve credential eligibility and prevent pre-submission answer disclosure | Backend and QA | Browser receives question options. Saved attempt returns feedback. Concurrent completion and repeat issuance preserve expected XP and certificate counts. |
| P1 | Verify published content discovery | Frontend and content | One catalogue links both open material and the University track. Search resolves the latest published items and entitlement changes. |
| P1 | Improve learner and staff workflows | Frontend and QA | Student, instructor and administrator journeys use real data and show actionable loading, error and empty states. |
| P1 | Verify hosted release operations | Reliability | Validate TLS, client IP handling, email delivery and password reset. Run a backup restore and a staged rollback. Obtain deployment authorization. |
| P1 | Define paid commercial lifecycle | Product and backend | Agree on pricing and purchase, expiry, refund and cancellation rules. Add provider-backed events with idempotency and reconcile them against access records. |
| P2 | Preserve existing records while moving to a shared course storage model | Architecture and database | Design stable mapping from University lesson keys to course lessons. Rehearse a read-compatible migration with row counts, progress, attempts and certificates verified. |
| P2 | Expand learning and reading workflows | Content and frontend | Publish lab-ready University domains. Add usable personal notes, chapter bookmarks and tenant-scoped instructor assignment review with ownership checks. |

Current implementation and test evidence are recorded in [Project status](PROJECT_STATUS.md) and [Test report](TEST_REPORT.md). The [Curriculum audit](CURRICULUM_PLAN.md) records educational scope.
