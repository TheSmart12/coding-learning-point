# CLP test report

Validation ran on November 24, 2026, in the Windows workspace. Node.js 22.23.2 and npm 12.2.1 used the locked dependency graph. Database checks used isolated loopback PostgreSQL 17.9 and synthetic accounts.

| Check | Evidence |
| --- | --- |
| Clean install | `npm ci` completed in a clean scratch copy with 576 packages installed. |
| Dependency audit | `npm audit` reported zero known advisories after the Effect 3.22.1 override. |
| Static checks | ESLint and standalone TypeScript passed. The expanded test suite had 107 passes, zero failures and four environment-dependent skips. The skipped PowerShell and Git cases passed in a focused run. The PostgreSQL cases passed in a disposable PostgreSQL 17.9 instance. Public search generated 960 source-backed documents. |
| Prisma | Client generation and schema validation passed. All seven migrations applied to an empty database. `prisma migrate status` reported current and `migrate diff` reported no difference. |
| Upgrade rehearsal | The second database applied the pre-book migration chain, stored an older learner fixture, then applied the Books migration. Stored XP, lesson key, quiz result and legacy certificate code survived. |
| Production build | `npm run build` compiled and generated 144 pages in an isolated copy using Webpack and clean dependencies. |
| Production smoke | Ten HTTP checks passed, including guest routes, protected API responses and database readiness. |
| LMS HTTP journey | Registration, login, staff roles, instructor curriculum and publishing, direct and institute entitlements, paid search redaction, enrollment, concurrent XP, University quiz and progress, administrator grading, certificate issue and verification, and logout passed. |
| Books HTTP journey | Guest preview, rejection of free readers, active subscriber access, expiration, revocation and administrator grant restrictions passed through the rendered chapter and API. |
| Edge browser | Course catalogue, University, Books, and student, instructor and administrator views passed at 375, 768 and 1440 px. The mobile menu, learning help response and browser sign-out passed. |
| Client assets | A paid manuscript marker was absent from final browser JavaScript and the public search index. |
| Local search timing | Six warmed `SQL joins` requests with live PostgreSQL results completed in 58–85 ms, with a 65 ms median. |
| JavaScript DSA tutorials | Nine standalone examples produced the published output and nine worked solutions passed exercise cases. Live checks confirmed links from the catalogue and DSA guide, all lesson anchors, both dry-run links and the published search entries. |
| Tutorial expansion | Runnable fixtures covered the new DSA, Python, C, C++, PostgreSQL, computer science, PowerShell, Git and Node.js lessons. The metadata test confirmed that each of the 69 public resources appears once across the 10 tutorial topics. |
| Tutorial reader browser | Edge verified the Python sidebar, sticky section navigation, selected chapter and examples jump at desktop width. At 375 px the mobile outline opened, navigated and closed with no page overflow. The tablet study guide, SQL follow-on links, legacy directory redirect, category filters and lesson keyword search passed. |

## November 26 learning navigation verification

| Check | Evidence |
| --- | --- |
| Learn and Practice | Edge verified the shared catalogue and Practice links at 375, 768 and 1440 px, with no horizontal overflow. Tests covered light and dark themes, reduced motion, and Escape closing the mobile menu while preserving focus. |
| Catalogue continuity | The tutorial view listed 69 series and study guides with stable resource and topic anchors. Search and topic filtering passed. The local Courses view loaded four entries from the existing API. The first tutorial card began at 428 px in the 375 px viewport. |
| Reader and paths | Edge verified the four-step Python path and the University foundations scope. The Python reader followed scroll position on desktop. Contents, Practice and Next fit on mobile and worked with the keyboard. The legacy Python study guide practice anchor opened the correct lesson. |
| Course and University links | Edge verified the existing course reader link and single main landmark, all three assessed University lesson URLs and their assignment and quiz anchors, and the guest certificate sign-in prompt. The certificate endpoint returned 401 for the signed-out check. |
| Static and automated checks | Prisma client generation, ESLint and standalone TypeScript passed. The serial suite had 121 passes, zero failures and one PostgreSQL integration skip. A separate disposable PostgreSQL 17.9 run passed all 18 SQL checks. |
| Production build | The final source built with Webpack in the isolated verification copy and generated 148 pages. The development server stayed available and `/api/health` returned 200. |

## Environment notes

- The scratch install reported deprecation warnings for the installed ESLint release and a native dependency installer. The full lockfile audit completed successfully.
- Windows Turbopack failed while creating package junctions. The production npm build selects Webpack.
- The first HTTP journey run exposed a registration-origin mismatch on the local Next.js listener. The rebuilt app validated the exact configured `APP_URL` origin and passed both HTTP journeys.
- Production email delivery, hosted HTTPS, proxy header policy, database backup restoration and long-duration performance were outside the loopback tests. The GitHub Actions workflow is included in source and has no hosted run in this workspace snapshot.

See the [deployment guide](DEPLOYMENT_GUIDE.md) for the hosted release gates and [security audit](SECURITY_AUDIT.md) for authorization findings.
