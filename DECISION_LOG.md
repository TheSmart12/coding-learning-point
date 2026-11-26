# Engineering decisions

## November 24, 2026

- **Catalogue integration.** Use `/courses` as the discovery entry and retain the University lesson and assessment URLs. Existing certificates, quizzes and assignments reference University lesson keys. A storage migration requires a stable mapping and compatibility verification.
- **Book subscriptions.** Store active and expiring access in PostgreSQL, with manual grants and revocation by current administrators. The project snapshot contains no billing-provider integration or product pricing.
- **Migration drift.** Match the historical six `ON UPDATE NO ACTION` relationships in Prisma and map the existing trigram indexes. Keep previously applied migration files immutable. The subscription migration is additive.
- **Credentials.** Newly issued codes use 96 bits of cryptographic randomness. Existing codes retain their verification format. University assessments provide formative feedback and completion credentials.
- **Dependency remediation.** Scope the Effect 3.22.1 override to `@prisma/config`, retaining the Prisma 7 client and CLI. The advisory identifies 3.22.1 as the patched release. [GitHub advisory](https://github.com/advisories/GHSA-7589-6fvf-x4pw)
- **Build tooling.** Select Webpack for the npm production build and CI. Turbopack encountered Windows junction creation failures on the working drive and in a clean checkout-equivalent scratch copy.
- **Release verification.** Test against loopback PostgreSQL with synthetic accounts and record deployment-specific checks as release gates. The workspace is a source snapshot, so repository history and worktree isolation were unavailable.
