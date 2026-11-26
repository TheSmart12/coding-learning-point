# CLP Real Working ZIP Integration Audit — 2026-11-16

## Source of truth

- `CLP-LATEST-WORKING.zip` supplied by user, 328 original archive entries, CRC integrity passed.
- Excluded accidental root `files/` installer payload, stale installers, diagnostic logs, backups, `.env` credentials, `node_modules`, `.next` caches.
- Preserved existing latest JWT/session/instructor/admin/progress/Prisma schema and package configuration. Eight protected files verified byte-for-byte against uploaded source SHA-256.
- Applied content V5 + search V6 as 37 new source/assets and 9 updated files, plus corrected the newly added search database Prisma import path (`../../generated/prisma/client`).
- Includes one `working/codinglearningpoint_upgraded` source root; `scripts/APPLY-TO-CURRENT-WORKING.ps1` can safely merge these changes into existing J: working path after SHA-256 preflight.

## Test status (actual tools run here)

| Check | Result |
|---|---|
| User ZIP CRC | PASS |
| 17 Global Search source/relevance/security contract tests | PASS (17/17) |
| Existing CLP security contracts | PASS (7/7) |
| Content V5 validator and content consistency | PASS (31 assets, 40 courses, 120 specialist lessons, 104 specialist questions, 12 guides, 48 guide lessons, 36 guide questions, 18 roadmaps) |
| Algorithms / GenAI lexical retrieval / ETL lab edge cases | PASS in V5 content validator |
| TypeScript & TSX syntactic parsing, generated client | PASS (143 files) |
| Local import resolution using TypeScript AST | PASS (250 local import edges) |
| Protected user source preserved | PASS (8 SHA-256 matches) |
| Full `npm ci`/`tsc`/Next build on sandbox | NOT VERIFIED: npm registry DNS `EAI_AGAIN`; cannot fetch missing dependency packages. TypeScript full check stops on missing type definitions, not compiled app. |
| Live Postgres entitlement / draft visibility / cross-tenant queries | NOT VERIFIED: user staging DB inaccessible in sandbox |
| Real browser keyboard / responsive UX | NOT VERIFIED |
| Search p95 <200ms | NOT BENCHMARKED |
| Windows PowerShell installer runtime | NOT VERIFIED HERE; use `-AuditOnly` first in local PS |

## Priority production gates

1. Install and run all local validation checks in Windows working tree, using safe SHA-256 installer. No bypass for build failures.
2. Run real session/auth access matrix (anonymous, entitled, revoked, wrong institute) and published/unpublished course cases against a STAGING database.
3. Check API search links, keyboard interactions, light/dark theme, and mobile layout in a browser.
4. Benchmark p95 under realistic data. Evaluate optional GIN indexes AFTER DB snapshot and staging migration.
5. Inspect current legacy/static content for outdated ratings/marketing claims; content package never asserts guaranteed placements/certifications.

**This source is a single, validated merge candidate—not a guaranteed deployed production build.**
