# Security audit

**Scope and date** 24 November 2026. Application source, dependency declarations and lockfile, PostgreSQL access policies, and tests in this workspace. The review uses the [OWASP Top 10:2025 categories](https://owasp.org/projects/top-ten) as a checklist. Deployment-specific checks are listed below.

## Findings addressed

| Priority | Finding | Change and evidence |
|---|---|---|
| P1 | The credential-track lesson page sent the complete question records to the browser before an attempt. | The server projects questions to prompts and options. The grading route owns scoring and returns feedback after submission. The University curriculum index also renders on the server. `tests/security-contracts.test.mjs` checks the question projection. Certificates recognise the published foundation programme and its formative quizzes. |
| P1 | An unrecognized course access policy could still pass the direct-entitlement check. | The course reader now rejects unknown policy values before it checks any direct entitlement. Search checks explicit supported policies in its SQL. Existing enrollment does not confer access. Locked lesson content, starter code, and video URLs remain redacted on the server. |
| P1 | Newly issued public certificate codes used a short predictable format. Public lookup returns the named recipient. | New codes use a cryptographic random suffix with 96 bits of entropy. Public lookups have a database-backed IP quota. Existing codes retain exact verification and the same public verification information. |
| P1 | The initial npm audit flagged a high-severity Effect advisory in the Prisma dependency tree. | The lockfile uses a scoped `@prisma/config` override to install Effect 3.22.1. This is the patched version listed for CVE-2026-121707. [GitHub Advisory Database](https://github.com/advisories/GHSA-7589-6fvf-x4pw) |
| P1 | Same-origin mutations could be rejected when Next.js presented an internal listener origin. | Mutation routes compare the browser origin with configured `APP_URL`. The production HTTP tests verified registration, grading and subscription writes with an exact match and rejection of an unrelated origin. |
| P1 | The workspace lacked a protected book reader and subscription records. | Book bodies live in a Next.js server-only module. Direct pages and the JSON API share the same reader. Guests can read previews. Subscriber chapters require a current account and an unrevoked subscription with a future UTC expiry. The admin route checks the current database role and the same request origin before changing subscriptions. The paid body stays out of the public catalogue and search index. |

## Control review

| OWASP area | Evidence and remaining checks |
|---|---|
| A01 Access control | Role- and account-based access is enforced on the server. Book access is keyed to the authenticated reader. Registration always assigns the student role. Private responses in the chapter API use `Cache-Control: private, no-store`. Tenant and enrollment policies also need cross-account checks in deployment staging. |
| A02 Security configuration | Cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production. Next.js sets CSP, frame restrictions, MIME sniffing protection, referrer policy, and permissions policy. Verify headers and HTTPS handling at the actual ingress. The CSP permits inline scripts for current framework compatibility. |
| A03 Supply chain | The project uses the npm lockfile and the scoped Effect update above. A full npm audit reported zero findings after the update. |
| A04 Cryptography | JWT signing requires a secret of at least 32 characters. The verifier pins HS256 and validates signatures and expiry. The password helper creates salted PBKDF2-SHA512 hashes and retains compatibility with older PBKDF2 records. Password reset tokens are randomly generated and stored as hashes. Verify production key rotation and secret-store access. |
| A05 Injection | Reviewed raw SQL uses tagged parameterized queries. Markdown rendering produces escaped React elements. Authentication and administrative JSON handlers validate and bound inputs. |
| A06 Design | Existing course enrollment and book subscription are independent from reading authorization. Book subscriptions use explicit administrative grant, renewal, and revocation. Grant changes persist the most recent administrator ID. A payment processor and self-service billing are outside the current implementation. |
| A07 Authentication | Server session resolution checks the account's current role, suspension state, and session version. Password changes increment the version. Session JWTs have a maximum seven-day lifetime. Logout expires the browser cookie. Production rate limiting requires an ingress that overwrites client-supplied forwarding headers and prevents direct public access to the application origin. |
| A08 Software and data integrity | Credential grading is performed on the server. Reset-token consumption and certificate issuance use transactions. The additive book migration has a user foreign key and one subscription row per account. |
| A09 Logging and alerting | Route failures use server logs and clients receive general errors. Full subscription grant history, centralized security monitoring, and alert routing remain operational work. |
| A10 Exceptional conditions | Chapter reads fail closed if session or subscription lookup fails. Catalogue and search distinguish published content from database failures. Recovery exercises and availability targets remain deployment checks. |

## Verification

- `node --import tsx --test tests/book-subscription.test.ts` exercises subscription presence, expiration, revocation, UTC cutoff validation, and public metadata. It also checks the page/API reader boundary and admin request guards.
- `tests/books.e2e.ts` passed against the production build and disposable `clp_validation` PostgreSQL database. It covered the rendered chapter and HTTP API, including guest preview, free-account denial, administrator grant, expiry and revocation. A paid manuscript marker was absent from browser JavaScript and the public search index.
- Production verification still includes HTTPS cookie handling, ingress rate-limit configuration, a successful password reset email and session revocation, and operational logging and alert delivery.
