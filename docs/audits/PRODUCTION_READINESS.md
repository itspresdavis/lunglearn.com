# Current production readiness — 2026-11-30

**This is the current deployment-status source of truth. Older snapshots below are historical evidence.**

Fetched main remains `86b5e2fd100e51296a70c0833082ba1b7ae5bfd4`.
All open PRs were inspected before implementation: #10 at `8aa2650`, #11 at
`c192b4a`, and draft #12 at `553fff66ae014ea212fbc941346ea454efe64e69`.
Their exact-head CI passed (runs 82, 84 and 97). They remain unmerged.
New branch `codex/abg-reasoning-laboratory` starts at #12, preserving the stack.
No merge, production deployment, schema change, customer write or live billing occurred.

| Area | Implemented / local evidence | Hosted / release status |
| --- | --- | --- |
| ABG learning | Four fictional samples, 16 explained decisions, guided/independent feedback, review/restart, deeper canonical lesson and safe typed blocks | Clinical review pending; noindex. Not an eight-lesson comprehensive curriculum or NBRC bank |
| Acid-base engine | Consistency assessment, cautious classifications, structured compensation bands and independent numerical fixtures | Teaching model only. 0.03 tolerance is explicitly not a clinical cutoff; qualified reviewer must approve assumptions |
| Accounts | Existing custom PostgreSQL/session architecture preserved; 51 isolated HTTP checks pass, including synthetic user isolation | Public GET `/api/features` still returns accounts=false. Which secret/configuration is missing cannot be determined from this boolean |
| Account lifecycle | Existing registration/login/logout/MFA are locally tested | Email verification, password recovery, complete export/deletion and retention remain implementation work as well as provider-verification work. Not completed by this milestone |
| Database | Existing local SQL fixture/migration tests preserved | Exact Supabase project `ajbwbvbvuskouiftvhzc` still returns permission denied. Hosted schema/grants/TLS/pooling/backups/restore/capacity unverified. RWN untouched |
| Vercel | Public domain reachable; exact team/project queried by both slug and known team ID | Connector 404 for `prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH`; runtime logs/configuration/usage unavailable. This is an access limitation, not proof of a failed deployment |
| Billing / CE | Student $45/year and Professional $20/year foundations unchanged; local tests preserved | Test-only. Real Stripe lifecycle not verified. Migration 003 remains separately gated; CE disabled |
| Atlas / reading | PR #10–12 preserved; local atlas first frame, landmark selection/camera verified; partial 74-structure geometry unchanged | No universal browser/GPU/recovery certification or added anatomy assets |
| Accessibility / performance | Keyboard focus/feedback, mobile interaction and eight lab widths checked; route first-load JS 109 kB (103 kB shared), 256 generated pages | No WCAG conformance, real-user CWV, educational effectiveness or 100k-MAU claim |
| Operating cost | No new service, dependency, background job or network request in the lab | Actual bills/provider usage unavailable; no revised capacity/cost estimate claimed |

Local release checks: npm ci; format:check; lint; typecheck; 254 tests in 23 files;
build; 51 isolated account HTTP checks; 240 loopback public checks;
production dependency audit reports zero vulnerabilities. Final remote checks belong
to the exact PR head and are linked in its description. See LIVE_SITE_CRASH_TEST.md.

## Rollout and rollback for this milestone

Review #10 → #11 → #12 → this follow-up in dependency order. Rebase/retarget as
upstream PRs merge and rerun exact-head CI. Inspect an authorized preview before
requesting approval for a concrete production release. Keep clinical draft/noindex,
CE disabled and billing test-only. No new environment variable or migration is needed.
Rollback is a code deployment revert to the previous verified release; no data change
requires reversal. Existing main 86b5e2f remains the production reference.

Account enablement remains a separate release: configure `DATABASE_URL`,
`SESSION_SECRET`, `APP_ENCRYPTION_KEY` and site URL in the correct environment;
verify exact-project health, schema/runtime privileges, durable cross-instance sessions,
complete recovery/ownership workflows, log visibility and an actual isolated restore.
Do not enable accounts merely by changing the flag. Historical v2 provisioning evidence
is not current hosted certification. Do not apply migration 003 without separate approval.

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
