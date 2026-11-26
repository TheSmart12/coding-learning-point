# Coding Learning Point architecture

The application uses Next.js App Router, React, TypeScript, Tailwind CSS and PostgreSQL through Prisma. Route handlers enforce authenticated operations using signed, HTTP-only JWT sessions linked to current database account state. Staff functions use database roles and per-resource authorization where ownership is modeled.

## Content and enrolment

`/learn` is the shared discovery page. `/tutorials`, `/courses` and `/learn/paths` use the same catalogue with a focused view. The server sends public metadata for tutorials and paths. The courses view uses `/api/courses` for published listings. Database-course visibility takes precedence when a slug also exists in the legacy source library. Course visibility, lesson bodies and enrollment are controlled by their existing server endpoints and database relations.

`/tutorials` groups public source-backed series and study guides by topic. The catalogue filters compact summaries in the browser. The tutorial reader renders the lesson content on the server, preserves lesson fragments under `/learning/[slug]` and `/study-guides/[id]`, and tracks the current chapter by scroll position. `/learn/paths/python` defines an ordered sequence of existing tutorial IDs.

The University path manifest identifies the assessed foundations lessons and matches the published University lesson set. The University page presents those assessments and the wider programme roadmap. Lesson keys remain associated with `UniversityLessonProgress`, `UniversityQuizAttempt` and `AssignmentSubmission`. The certificate endpoint checks the published lessons and saved passing attempts and keeps the historical credential key. Staff curriculum editing stays in Instructor Studio and uses ownership controls.

## Search and restricted reading

Search combines a checked-in public content inventory with PostgreSQL results. Public index generation is deterministic. It includes book and chapter descriptions from the public catalogue and excludes legacy slugs with database-controlled visibility. The SQL results and legacy slug shadow set are read at the same database snapshot. Payment and institute entitlements are applied before selecting excerpts. Public fallback returns checked-in learning results when the database path fails.

Books have public catalogue metadata and server-only manuscripts. `BookSubscription` stores an expiry and optional revocation for a user. The chapter reader authorizes before obtaining paid body text. The page and JSON route use the same reader, and chapter responses are non-cacheable. Admins grant access by account and UTC expiry date.

## Release operations

`GET /api/health` uses a database query to report ready or unavailable. Prisma migrations are the history of record. PostgreSQL full-text expression indexes are defined in SQL migrations. The Prisma schema includes supported trigram indexes and matches the applied foreign-key actions. See the [Deployment guide](DEPLOYMENT_GUIDE.md) for release and rollback.
