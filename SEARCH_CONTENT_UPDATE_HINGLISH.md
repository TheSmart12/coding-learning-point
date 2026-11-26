# CLP search and structured foundations update

## What changed

Search now loads a public source-backed index independently of /api/search. It displays public matches while the API request is pending. The API has a four-second client deadline. If it fails, times out, returns empty JSON or returns an error status, successful public matches remain available with a notice. Index failures can be retried. Successful index loads are reused for subsequent queries.

The public index excludes every legacy course entry because its visibility depends on the database. It is regenerated before npm run dev and npm run build. Database-authorized results still come from the existing API. This is public learning-resource search, not offline access to private courses.

The actual Windows failure is still unconfirmed. It can involve a stale extracted folder, a failing API, database setup or browser errors. The delivered check-search script distinguishes outdated content from API response failure. Development CSP now supports the debugging behavior documented by Next.js, with the allowance limited to development.

## Learning content delivered

Three new ordered foundation courses contain 15 lessons, 5482 words including code and solutions, and 12 assessment questions.
- JavaScript — values, scope, closures, references, asynchronous responses, catalogue capstone.
- Python — bindings, validation, collections, exceptions, reporting pipeline capstone.
- SQL — NULL, constraints, joins, aggregation, atomic XP capstone.

Each new lesson includes explanation, worked example, execution trace, common mistakes, exercise, revealable hint and worked solution.
The prior eight-lesson Java OOP course remains included.
Course pages now show outcomes where authored, readable paragraphs, lesson navigation, and solutions hidden until requested.
The catalogue provides direct foundation paths. The OOP course now appears under the BACKEND filter.

The remaining advanced topic guides still have limited depth. This delivery does not turn the entire catalogue into a complete professional curriculum. They need topic-specific labs, prerequisite coverage and substantive assessments.

## Validation and limits

29 search/security tests passed, including alias queries and public index retry/caching.
ESLint and TypeScript passed. Production build generated 126 pages.
All 15 new worked examples and solutions were executed using Node.js, Python, or PGlite's embedded PostgreSQL engine.
SQL constraint failure examples marked as comments remain guided manual exercises.
A real browser could not launch in this environment because its socket operation was denied. Windows UI behavior and authenticated database search remain unverified.
Build uses a placeholder DATABASE_URL to validate compilation; this is not an end-to-end database test.

## Install into your existing folder

1. Stop the running development server with Ctrl+C.
2. Extract the downloaded ZIP into a separate folder.
3. Open PowerShell in its working/codinglearningpoint_upgraded directory.
4. Run:
   powershell -ExecutionPolicy Bypass -File .\scripts\UPDATE-SEARCH-CONTENT.ps1 -Target 'J:\MY_New Project\working\working\codinglearningpoint_upgraded'
5. The script backs up replaced files, copies the update and runs npm ci, Prisma generation and a production build.
6. Return to the target directory and run npm run dev.
7. In a second terminal in the target directory, run node scripts/check-search.mjs.

The installer preserves your .env and does not execute database migrations. It stops on validation errors and prints the backup location. It does not automatically roll back a failed dependency installation. Windows PowerShell execution itself has not been tested in this Linux environment.

## References

https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
https://docs.python.org/3/tutorial/
https://www.postgresql.org/docs/current/tutorial.html
https://nextjs.org/docs/app/guides/content-security-policy
