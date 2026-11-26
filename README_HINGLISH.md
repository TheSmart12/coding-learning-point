# CodingLearningPoint — ONE WORKING FOLDER · Audited Merge V7 (16 November 2026)

This is **one full source project**, `working/codinglearningpoint_upgraded/`, rebuilt **from your uploaded `CLP-LATEST-WORKING.zip`**, NOT from a stale 15 November snapshot. It contains your actual latest files and preserves the existing institute tenancy, auth, premium access, PostgreSQL schema and advisory-lock fixes. Neon Studio V5 was already installed in your uploaded source; the included content/search is merged as source code directly, without old nested installers or payload folders.

**Added:** 40 authored specialist courses, 12 foundation study guides, 168 total lessons, 140 explained questions, 18 roadmaps, code dry-run/GenAI retrieval/ETL labs, debugging articles, and V6 global search with `/api/search`, Ctrl+K, accessible mobile modal and live database-entitlement filtering.

**Not included:** `.env` and production credentials, live PostgreSQL data, production database backups, server-built `.next`, `node_modules`, old diagnostics and accidental extracted `files/` payload. You still need a working PostgreSQL DB for live LMS features. Actual cloud hosting, UI browser testing, live database authorization tests and p95 benchmark are NOT verified by this package.

## Recommended: install safely into the existing J: working folder

1. Stop any running `npm run dev` / `next start` on port 3100 (`Ctrl+C`).
2. Save `CLP_ONE_WORKING_FINAL.zip` in `C:\Users\ASUS\Downloads`.
3. In PowerShell run this block (no installer content should be pasted manually):

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $zip = Join-Path $env:USERPROFILE 'Downloads\CLP_ONE_WORKING_FINAL.zip'
    $reviewFolder = Join-Path $env:USERPROFILE 'Downloads\CLP-One-Working-V7'
    if (-not (Test-Path -LiteralPath $zip)) { throw "ZIP not found: $zip" }
    Expand-Archive -LiteralPath $zip -DestinationPath $reviewFolder -Force
    $installer = Join-Path $reviewFolder 'working\codinglearningpoint_upgraded\scripts\APPLY-TO-CURRENT-WORKING.ps1'
    if (-not (Test-Path -LiteralPath $installer)) { throw 'Safe installer missing.' }
    & $installer -AuditOnly
    if (-not $?) { throw 'Read-only audit failed. Nothing installed.' }
    & $installer
    if (-not $?) { throw 'Installation or validation failed; inspect rollback message.' }
}
```

The script compares SHA-256 hashes to **your uploaded baseline**, refuses unknown local changes, snapshots touched files in `backups/clp-unified-merge-<timestamp>`, installs ONLY 46 needed files, validates Prisma, TypeScript, lint, 7 security tests, 17 search tests and production build. On failure it restores files, but like any build process regenerated caches may remain. It **does not** alter `.env`, existing Prisma schema, production database, entitlement records or run migrations. It avoids the previous `$HOME` and copy-paste `$PSCommandPath` installer problems.

**If the read-only audit reports changed files:** STOP. Do not force-overwrite local modifications. Reconcile those files first.

4. After `CLP INTEGRATION INSTALLED & VALIDATED`, run:

```powershell
Set-Location 'J:\MY_New Project\working\codinglearningpoint_upgraded'
npm run dev -- -p 3100
```

5. Check `http://localhost:3100/courses`, `/roadmaps`, `/genai`, `/data-engineering`, `/dry-run`, `/debugging`, then `Ctrl+K` and queries such as `binary seach`, `TypeError`, `Java interview`.
6. Optional **read-only API smoke check** from another PowerShell window: `node scripts/verify-global-search.mjs http://localhost:3100`.

## Standalone review (no writes to existing working folder)

Extract archive to a **new** location; run `npm ci`, then `npx prisma generate`, `npx tsc --noEmit`, `npm run lint`, `npm run test:security`, `node --test tests/global-search.test.cjs`, `npm run build`. Use a **staging** `DATABASE_URL`, not your original live DB. Do NOT run `prisma migrate deploy` on production without backup and review.

## Search architecture

- Public and authorized DB results come from live published courses/modules/lessons with existing course entitlement and institute-membership checks. No persistent search index needs synchronization for basic functionality.
- Static authored content is indexed from real source modules and linked to actual routes. Published university lessons are indexed; unfinished/unpublished lessons aren't shown.
- PostgreSQL optional performance indexes in `prisma/migrations/20261116180000_global_search_indexes/migration.sql` are included but **not applied**; benchmark p95 before declaring a latency SLO.
- Real lexical search and aliases are implemented; embeddings/AI-semantic search, real code-execution sandbox, and placement outcomes are NOT claimed.

**NOTE:** The bundled `generated/prisma` directory contains generated TypeScript client code for the existing Prisma schema. `npx prisma generate` should still be run when dependencies are installed.
