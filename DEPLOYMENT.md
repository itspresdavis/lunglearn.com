# Deployment

The application builds with `npm run build` and starts with `npm start`.
A successful local build is not evidence of a public deployment.
[Production readiness](docs/audits/PRODUCTION_READINESS.md) is the current status source of truth.

## Release checks

Run `npm run verify` after the [test setup](TESTING.md). The integration suite
uses an ephemeral PGlite database over the PostgreSQL wire protocol. For a
hosted release, verify the serving commit and run the [read-only deployment
checks](docs/operations.md#check-the-deployed-public-surface). Verify the staged
deployment with its actual database, TLS and connection pool before enabling
persistent accounts.

## Production database

Use a dedicated Lung Learn PostgreSQL database, never the RWN database. After explicit approval for the named target database, apply
`db/production-store.sql` to initialize the private `lung_learn` schema. Set the
server-only `DATABASE_URL` to a pooled connection with access to that schema.
The earlier `db/archive/001_initial.sql` is an unused relational design;
it is not the schema used by this adapter.

All application operations are awaited. The private record repository uses indexed,
owner-scoped queries and writes only changed records in a transaction. Unique
constraints and scoped locks replace the earlier global snapshot lock. Verification
ciphertext stays in a separate table. The schema is not exposed through the public
Data API; RLS is enabled and PUBLIC has no privileges. Use a restricted server login with the privileges defined in `db/runtime-role.sql`;
reserve schema-owner access for approved administration. Never put credentials in NEXT_PUBLIC variables.

The migration imports the old snapshot once and preserves it. Stop old writers
before migration. A code-only rollback to the snapshot adapter is unsafe after new
record writes; restore a consistent database backup and matching code together.
Use a provider pooler, test hosted TLS and backup restore, and run the staged workload
in `docs/capacity-plan.md`. Local integration evidence is not a 100k-MAU certification.
Production never falls back to temporary disk. Plain loopback SQL is available
outside Vercel for isolated local fixtures. All remote connections verify the
TLS certificate and host name through the runtime's trust store. If the provider
uses a private certificate authority, configure its public CA certificate in
the runtime and confirm connectivity before enabling any database-backed service.

## Environment

- `NEXT_PUBLIC_SITE_URL`: the verified public origin for metadata and sitemap.
- `DATABASE_URL`: required for production accounts and saved work.
- `SESSION_SECRET`: strong random secret for session-token hashes.
- `APP_ENCRYPTION_KEY`: 32 random bytes encoded as base64 for files and MFA.
- `ACCOUNTS_ENABLED`: defaults to disabled; set to `true` only after the dedicated hosted database, complete account lifecycle, two-user isolation, recovery and monitoring have been independently verified. Presence of this flag and configuration is not evidence of backend health.
- The separately protected test Stripe webhook and retention cron are not controlled by `ACCOUNTS_ENABLED`; they still require the production database configuration and their own signature or secret and feature settings. Pausing public accounts must not silently stop an approved retention task or existing test-mode reconciliation.
- `ADMIN_EMAILS`: development only. Public production registration always creates
  a learner. Verify the owner's identity before provisioning an administrator
  through an authenticated database administration workflow.
- Stripe keys and price IDs: leave unset until billing is explicitly configured.
  Access pages state that memberships are unavailable and offer the free library.
- Tutor: local resource retrieval only; no external AI endpoint is called.

With the account gate disabled or the required configuration missing, account forms explain that saving is unavailable,
and write APIs return 503. This is a fail-closed deployment state, not a complete
account service. Secrets must be supplied in Vercel's protected environment.

## Vercel and domain

Intended team: Preston Davis (`anlos`, `team_mkHPIjbhDOvDqj697UDMDlWX`).
Confirmed project: `lunglearn.com` (`prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH`).
Repository: `itspresdavis/lunglearn.com`. GitHub integration deploys pushes to main.
The framework preset was incorrectly set to Other, so deployments published
only the four files in public/anatomy and the homepage returned Vercel 404.
The authenticated Chrome dashboard exposed this despite connector access errors.
Set the project preset to Next.js and retain `vercel.json` with `framework: nextjs`
to keep future deployments consistent. Production deploys from main.
The custom domains have valid configuration and are assigned to Production.

Stage a production deployment, verify public pages plus registration, sign-in,
saved notes across separate instances, logout, and absence of runtime errors.
Then assign the verified `lunglearn.com` and `www.lunglearn.com` domains. Confirm
DNS, HTTPS, unauthenticated HTTP 200, sitemap, robots.txt, and social preview.
Search-engine indexing is asynchronous and cannot be guaranteed by deploying.

## Content and assets

Clinical drafts retain review notices and noindex metadata. A named reviewer is
required before publication; deployment must not silently mark drafts reviewed.
The anatomy model license and provenance are recorded under `public/anatomy` and
`docs/design`. Platform design concepts and comparison notes are in
`docs/design/platform-v2`.

## Historical test billing

All educational access is free and new checkout is closed. The following describes historical test integration only; it is not an instruction to resume sales. Do not change live products, subscriptions, customer records, or billing keys.
Set STRIPE_BILLING_MODE=test, a sk_test_ key, a test webhook secret, and
STRIPE_PRICE_STUDENT_PLUS_ANNUAL for exactly USD 4500 / year / interval_count=1,
and STRIPE_PRICE_PROFESSIONAL_PLUS_ANNUAL for exactly USD 2000 / year / interval_count=1.
Live keys, monthly prices, other currencies, multi-item subscriptions, and missing
user bindings fail closed. The return origin comes from NEXT_PUBLIC_SITE_URL.
The test portal configuration must be active, test mode, disable subscription updates,
and allow cancellation at period end. Set STRIPE_TEST_PORTAL_CONFIGURATION.
Subscribe the signed webhook to subscription created/updated/deleted, checkout
completed/async_payment_succeeded, and invoice paid/payment_failed/action_required.
Before sale, verify actual Stripe test delivery, duplicates, delayed events, renewal,
failed payment, end-of-term cancellation, immediate cancellation, and customer isolation.
Browser success redirects never grant access. Legacy subscriptions are preserved.
No live billing launch is authorized by this implementation.

## Retention and recovery

Follow docs/operations.md. RETENTION_ENABLED defaults false. No production scheduler
or data purge was enabled by this change. Backups and a restore drill on the actual
LungLearn project must be verified before enabling accounts. An empty new project
is not evidence that existing user data was migrated or recovered.

## Continuing education organizer: separately gated rollout

Default: `CEU_ORGANIZER_ENABLED=false`. With this flag off, the organizer displays
an unavailable explanation and its API returns 503 without touching new collections.
No production migration or configuration has been performed for this feature.

1. Review the proposed release diff against current main. PR #9 integrated #7/#8;
   PR #10 and its follow-up work remain separate review milestones. Require exact-head CI and preview
   checks; no automatic merge/deploy. Obtain separate release authorization.
2. Obtain explicit migration approval for dedicated LungLearn project
   `ajbwbvbvuskouiftvhzc`. Check actual schema version/constraint, take and restore-test
   an isolated backup, then apply `db/migrations/003_continuing_education.sql` as the
   schema owner after the version-2 schema. Never use RWN or the archived design.
3. Verify the runtime role still has only the intended privileges. Existing role
   policies already cover the same private records table; no new grants are needed.
4. On preview/staging, enable the flag and verify registration/login, both paid test
   entitlements, CE CRUD, two-user isolation, stale edits, renewal calculations,
   exports and expired-member read/delete. Test real pooled SQL concurrency/TLS.
5. Only after these checks and release approval, enable the production flag. Live
   Stripe remains disabled. CE availability is not approval to sell memberships.

Rollback: disable CEU_ORGANIZER_ENABLED first. Retain the additive schema and user
records; do not drop collections or reverse the constraint over existing CE data.
Redeploy the prior reviewed application only with compatible auth/security behavior.
A later re-enable must still expose saved records and export/delete functionality.
The migration is transactional and reapplicable in isolated tests; no hosted lock
or restore behavior is claimed. Certificate bytes are never uploaded by this tool.
