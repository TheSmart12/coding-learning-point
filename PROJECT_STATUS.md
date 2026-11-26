# Coding Learning Point project status

Updated November 26, 2026.

## Integrated source

- Learn brings Tutorials, Courses and Learning Paths together. The tutorial library lists 69 original series and study guides across 10 topics. Courses display published catalogue entries, while Learning Paths guide learners through Python and the University foundations. Practice brings together the playground, dry runs, quizzes and projects.
- The shared tutorial reader follows the active chapter on desktop and exposes Contents, Practice and Next on mobile. Python, JavaScript and SQL foundations include runnable examples, expected output and worked practice solutions.
- The University programme lists its 18-domain roadmap and the three currently assessed foundations lessons. Learners can request the foundations certificate from the University page. Existing lesson URLs and credential identifiers are preserved.
- Twelve new series add 59 lessons covering beginner and practical Python, C and C++, advanced DSA, PostgreSQL, core computer science, PowerShell, Git and Node.js checks. The new lessons include runnable examples, expected results, worked solutions and explained self-check questions.
- The book library has an original public preview and a protected subscriber chapter. Administrators provision and revoke timed access. The chapter page and API use the same server-side entitlement check.
- Global search includes published University lessons and study guide self-checks. Database search applies publication and entitlement filters before returning results.
- The student dashboard and staff tools surface live data and actionable states. Assignment grading is available to administrators with existing server authorization.
- The default demo-account seed was removed. The Prisma schema models the existing indexes and referential actions and adds a subscription table.

## Release gates

The current release is a staging candidate. Build, database upgrade, browser and HTTP checks passed locally. Production ingress, transactional email, managed backups and restore, and the production rollout remain unverified. Paid checkout, personal notes and bookmarks, instructor assignment ownership, and the remaining University domains require product and implementation work. See the [execution plan](MASTER_EXECUTION_PLAN.md) for priorities and the [test report](TEST_REPORT.md) for the verified environments.

## Related chat

The founder confirmed that the [related Codex chat](codex://threads/6b05499d-0d8c-83ec-9dd5-0763917a5076?hostId=durable) concerns this same project and delegated integration choices. Verified improvements are integrated in this workspace. The linked transcript was unavailable for comparison.
