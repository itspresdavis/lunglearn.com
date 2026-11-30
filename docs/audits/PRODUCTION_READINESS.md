# Current production readiness — 2026-11-30

**Current release source of truth. Historical snapshots below are not current hosted certification.**

Fetched main remains `86b5e2fd100e51296a70c0833082ba1b7ae5bfd4`. PRs #10–13
remain open: 8aa2650 → c192b4a → draft #12 553fff6 → #13 119bc7f. Their latest
inspected CI passed; #13 run 99 passed at the exact 119bc7f head.
`codex/account-security-controls` starts at #13; code commit `73ebd68` preserves
the entire stack. No merge, production deployment, schema mutation or live billing.

| Area | Implemented / locally tested | Hosted / remaining gate |
| --- | --- | --- |
| Account security | Current-password change, fresh unused MFA code when enabled, account-wide session/pending-login invalidation, per-user throttling, safe errors and usable account page | Not deployed. Public GET `/api/features` still returned accounts=false in this pass |
| Session persistence | 274 tests, including competing SQL password changes, reconnect persistence, other-user isolation, expiry and MFA replay rejection; 67 isolated SQL-backed account HTTP checks | PGlite fixture is not proof of hosted concurrency, backups or recovery. Existing authorized in-flight requests are not forcibly interrupted |
| Account lifecycle | Existing registration/login/logout/MFA preserved; logout now waits for explicit server acknowledgement | Email ownership verification, forgotten-password recovery, MFA recovery, complete account export/deletion and retention still require implementation and provider verification |
| Database | No migration, new collection, privileged browser access or new auth system | Dedicated Supabase `ajbwbvbvuskouiftvhzc` permission denied at the prior November 30 provider check. Not retried in this pass; schema/grants/TLS/pooling/backups/restore/capacity remain unverified. RWN untouched |
| Vercel | Existing stack and configuration preserved | Prior exact-project connector 404 for `prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH` under anlos; logs/configuration/usage unavailable. No new runtime-health claim |
| Billing / CE | Student $45/year, Professional $20/year and tested entitlement separation unchanged | Stripe test-only; actual provider lifecycle unverified. CE remains disabled, migration 003 separately gated |
| Education / atlas | PR #10–13 homepage, reading layouts, ABG lab and partial 74-structure atlas preserved | No new clinical material or approval. Draft/noindex stays; qualified ABG/asthma/COPD review remains pending |
| Accessibility / performance | Eight account widths, keyboard submission/focused errors, native empty-field validation, light/dark and local logout failure tested. Account first-load JS 109 kB, 257 generated pages | No WCAG certification, real-device/browser matrix, CWV or 100k-MAU claim |
| Cost | No new service, dependency, migration, background job or paid resource | No updated bill, revenue or measured capacity estimate |

## Verification and release

Executed: `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck`,
`npm test` (274 / 24 files), `npm run build`, `npm run test:accounts` (67),
`SMOKE_ORIGIN=http://127.0.0.1:3101 npm run test:public` (241), and
`npm audit --omit=dev --audit-level=high` (0 reported vulnerabilities).
Installation still warns about unsupported ESLint 9. Browser details and limitations:
[LIVE_SITE_CRASH_TEST.md](LIVE_SITE_CRASH_TEST.md). Exact-head remote checks are linked
in the follow-up PR; build success alone does not establish provider readiness.

Review #10 → #11 → #12 → #13 → this follow-up in order; retarget/rebase as upstream
merges and rerun exact-head CI. Inspect an authorized preview and obtain separate
production-release approval. No new environment variable or migration is required.
Rollback this code to PR #13 (119bc7f), which already enforces `authVersion`; preserve
records and changed password hashes. Never roll back to code that ignores session
versions, or restore old credential/session data as an ordinary UI rollback.

Account enablement remains separately gated on correct `DATABASE_URL`, `SESSION_SECRET`,
`APP_ENCRYPTION_KEY`, `NEXT_PUBLIC_SITE_URL`; exact-project identity, schema/runtime
privileges, cross-instance durable sessions, ownership/recovery workflows, observable
errors and an actual isolated backup restoration. A configured flag is not readiness.
Historical v2 provisioning is not current certification. Migration 003 requires separate approval.

## Previous milestone: PR #10 (open, not deployed)

Branch codex/signature-learning-experience adds homepage/path previews, oxygenation lesson v2 and atlas recovery/guided landmarks. Local format/lint/types/build, 171 tests, 51 account checks, 239 public checks and dependency audit pass. Eight-width home/lesson checks and isolated atlas recovery are documented in LIVE_SITE_CRASH_TEST.md. No migration or environment change is needed for these code changes.

Production remains published main 86b5e2f. Its public accounts flag is false. The dedicated Supabase project ajbwbvbvuskouiftvhzc still denies connector access; exact missing production configuration and database health remain unknown. CE organizer stays disabled; Stripe remains test-only. This milestone does not cure account/recovery/backup/clinical-review blockers. New source draft is noindex and awaits a qualified reviewer. Deployment requires explicit authorization after PR/CI review. Rollback the code deployment if needed; no data rollback applies to this milestone.

# Historical snapshot — 2026-11-29 (superseded release status)

**Not production-complete.** Current review branch is
`codex/professional-learning-integration`, preserving PR #7 (`83e6f16`) and PR #8
(`86a6b03`). The published baseline remains main `2db1e84` / PR #6. Neither this
integration nor migration 003 has been deployed/applied to production.

## Verified versus blocked

| Area | Evidence | Remaining release gate |
| --- | --- | --- |
| Accounts | Local SQL + HTTP registration/login/logout, MFA replay/revocation and ownership tests pass. Live sign-in rechecked in browser: unavailable. | Dedicated hosted configuration, real sessions/restart test, recovery, complete account export/deletion. |
| Database | Existing real SQL-wire tests plus new CE concurrent-edit/owner-isolation/migration tests in disposable PGlite. | Connector denies project `ajbwbvbvuskouiftvhzc`. Hosted grants, TLS, pool behavior, backups and actual restore are not certified. No substitute database. |
| Security | Strict CE contracts at API and store boundaries, same-origin checks, membership checks, per-owner indexed queries/locks, revision + target identity guards, 500-record cap, rate limits, private no-store responses and spreadsheet-safe CSV. | Full independent penetration testing and hosted cross-instance concurrency remain unverified. PGlite serializes internally. |
| Memberships | Preserved $45 annual Student Plus and $20 annual Professional Plus test-mode integration; student includes professional, professional excludes student exam premium. Local billing tests pass. | Real Stripe test checkout, portal, webhooks, failed payments, refunds, renewals and reconciliation; no live key or live sales. |
| Professional organizer | Local create/read/edit/delete, personal renewal target, tally, search, bounded display and CSV/JSON export. Read/export/delete works after membership expiry. | Migration 003 approval, configured accounts, preview/provider verification. `CEU_ORGANIZER_ENABLED` defaults false. No certificate uploads, accredited credit or verified jurisdiction rules. |
| Student education | Existing free courses, practice scoring, versioned marks, notes, cards and topic navigation preserved. | Durable hosted access, full attempt history, transparent mastery/diagnostics and substantial original human-reviewed question bank. |
| Patient education | Free public guides, print/source links and review labels preserved. | All clinical drafts still need qualified review. No new clinical approval in this pass. |
| Editorial | Source-controlled workflow and publication/indexing tests preserved. Documentation now accurately distinguishes index blocking from automatic status changes. | Real reviewers, credential evidence, source verification, overdue/withdrawn display and cache policy. No database CMS or automated clinical approval. |
| Finance | Test subscriptions excluded; monthly equivalents distinguished from cash. Removed unsupported zero-cash profit calculation and stale $5,000 goal. Existing two-plan hypothetical planner targets $3,000 take-home. | Actual payment/refund/fee ledger, dated monthly expenses, actual ads/sponsors, retention/churn/CAC and tax review. |
| Advertising/sponsors | No trackers or ads enabled. | Publisher approval, privacy/consent/placement controls, ad suppression and real sponsor administration are not implemented. |
| Performance | Production build passes; shared first-load JS 103 kB; organizer 137 kB including shared chunks. Atlas stays optional. No new dependencies. | Real-user Core Web Vitals and representative staging load/cost measurements. No 100k-MAU claim. |
| Accessibility | Targeted browser keyboard/form/focus and responsive checks; meaningful labels/status/error states. | No full WCAG conformance claim, screen-reader certification or external user study. |
| Deployment | Local build and regression evidence; original PR #7/#8 checks successful before integration. | Review exact integration-head CI and preview, then separate release approval. Vercel connector returns 404 for the specified project. |

## Verification commands

- `npm ci`: success; 0 vulnerabilities reported at installation. npm warns about the
  unsupported ESLint 9 release; no framework/toolchain upgrade was forced.
- `npm run format:check`, `npm run lint`, `npm run typecheck`: pass.
- `npm test`: 161 tests in 17 files pass.
- `npm run build`: pass, 255 static pages generated; private organizer is dynamic.
- `npm run test:accounts`: 51 isolated HTTP checks pass, including 20 new CE checks.
- `npm run test:public`: 239 checks pass, including organizer unavailable/noindex and disabled API.
- `npm audit --omit=dev --audit-level=high`: 0 reported vulnerabilities.

Initial implementation verification caught a TypeScript union-return inference error
and a duplicate fixture variable; both were fixed before the successful runs. No
assertions were weakened. SQL/HTTP fixtures contain synthetic accounts only.
See `docs/quality/account-http-results.json`, `local-public-results.json` and the
canonical project's `03 Deliverables/2026-11-29-professional-*` artifacts.

## Rollout and rollback

Follow [DEPLOYMENT.md](../../DEPLOYMENT.md), especially the separately gated CE
rollout. Required server configuration names: `DATABASE_URL`, `SESSION_SECRET`,
`APP_ENCRYPTION_KEY`, `NEXT_PUBLIC_SITE_URL`; test billing adds
`STRIPE_BILLING_MODE`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
`STRIPE_PRICE_STUDENT_PLUS_ANNUAL`, `STRIPE_PRICE_PROFESSIONAL_PLUS_ANNUAL`,
`STRIPE_TEST_PORTAL_CONFIGURATION`. Never commit their values.

The integration PR includes both pending branches; review it as the combined
proposal, and do not merge superseded heads independently without reconciling them.
No existing PR is automatically closed or merged. Production approval in this latest
assignment is required separately, including approval of migration 003.

With `CEU_ORGANIZER_ENABLED=false`, the new feature cannot query its collections.
After an approved migration and preview verification, enable explicitly. Rollback by
disabling this flag and preserving records/additive schema. Do not drop collections
or roll back authentication to code that ignores session versions. Hosted backups
and a real restore drill are still required; an isolated fixture is not a backup.

## Business and capacity

See [cost model](../cost-model.md) for assumptions, source links and exclusions.
Earlier engineering allowances: $45–75 at 1k MAU, $75–175 at 10k, $165–440 at 50k,
$370–920 at 100k with the assumed CDN tier; alternative 100k on-demand allowance
$610–1,160. These are not invoices, guarantees or measured capacity. Reviewer,
legal, support and tax costs remain additional. Actual invoices are unavailable.

The existing interactive scenario shows a hypothetical $3,035.50 monthly take-home
for 800 student + 1,200 professional members, 40k ad pageviews at $5 RPM, $300 costs,
zero churn, stated Stripe fees and 35% tax reserve. None of those users/ad earnings
is claimed to exist. Ad infrastructure and customer demand remain unproven.
