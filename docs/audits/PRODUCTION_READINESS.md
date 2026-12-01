# Current policy: free access for everyone — November 30, 2026

The owner changed the launch model after the atlas milestone: all available learning
resources and personal learning tools are free. No new subscription is offered, including
Stripe test checkout. Historical plan identifiers/prices, billing records, verified webhooks
and cancellation-only test portal are retained for reconciliation, not sales. No customer
agreement, charge, renewal or production record has been changed or canceled automatically.

Public learning routes no longer depend on session or billing lookups, including historical
premium-tagged resources. CE editing requires a valid account and operational service,
but no membership. Existing ownership, roles/MFA, limits, conflict handling and clinical
noindex/review gates remain. New enrollment documents are neither required nor accepted;
existing evidence retains its private read, review and retention controls.

Lean launch: no new service, dependency, migration, paid purchase, advertising script,
background job or runtime generative-AI call. Public learning remains static/deterministic;
3D download remains optional outside the deliberate atlas workspace. Keep accounts and CE
health gates disabled in production until hosted account/recovery/backup validation. Existing
unbounded personal-study collections and educator write limits still need a separate capacity
and abuse-control pass before broader account enablement. No scale/cost certification.

This update is part of the existing release/atlas-learning-experience candidate, PR #15.
Source commit `85cf1713cf36fffad72b820d7f48bf088cca24a9`: `npm ci`, format/lint/types, 343 tests/29 files,
production build (259 generated pages), 67 isolated SQL-backed account HTTP checks,
251 public checks and production dependency audit (0 reported vulnerabilities) pass.
The public smoke test first caught the broad account middleware returning 503 before
closed endpoints could return 410. Exact-path exemptions fixed it; final HTTP checks pass.
No protected account endpoint was opened. Independent targeted diff review found no
additional important issue. Exact final-head CI is linked in PR #15.

IAB: free-access page reviewed on desktop and 390px phone; final no-overflow checks at
320/375/390/430/768/1024/1440/1920; direct lesson works, the retained short-form-premium
URL permits guest answers/review, and disabled organizer has an honest unavailable state.
Local app console had no warnings/errors in exercised flows. Hosted sign-in remains
blocked; no production publication, account enablement or payment operation occurred.
Previous $45/$20 model descriptions below are historical and do not describe current offers.
Protected Vercel preview still requires owner sign-in; no production publication claimed.

---

# Current release candidate — 2026-11-30

**Current readiness source of truth. This describes the integrated development candidate, not a production deployment.**

Fetched main remains `86b5e2fd100e51296a70c0833082ba1b7ae5bfd4`. PRs #10–14 were
inspected as open with successful CI at their exact heads. The integrated starting
head is `c94c41a97329e423115f2dab420ad3c2775b00a5`. Branch
`release/atlas-learning-experience` preserves that history and is one coherent
release candidate; the existing PRs have not been merged, closed or retargeted.

| Area                      | Implemented and local evidence                                                                                                                                                                                     | Hosted or remaining gate                                                                                                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Product entry             | Direct lesson, atlas and practice actions; clearer home/topic copy; licensed static anatomical preview                                                                                                             | Local rendered review passed within the documented IAB scope; protected preview remains inaccessible. The homepage does not load the full model                                                        |
| Atlas                     | Automatic initialization after deliberate atlas navigation, respecting saved lightweight mode, Save-Data and reduced-data preferences; validated structure/mode/tour URLs; Explore, Guided study and Practice      | 74 named structures in a partial adult male thoracic reference. No new lung-surface, pleural, microscopic alveolar or female geometry; no complete-atlas claim                                         |
| Anatomy practice          | 15 original versioned questions, finite seeded 5/10-question sessions, five activity types, explicit selection/submission, explanations, hints, first-response summaries, missed-item review and text alternatives | Source verification completed; qualified clinical review pending. No durable account history. Guest work remains on this page, with session state retained across graphics retry/lightweight switching |
| Public practice           | Deadline-based elapsed-time calculation, background/visibility refresh, one-time expiration, selected-distractor feedback mapping and a coherent practice hub                                                      | Finite original inventory is not comprehensive NBRC preparation. Browser/runtime tests do not establish clinical effectiveness                                                                         |
| Accounts                  | PR #14 password changes, current-password/fresh-MFA reauthentication and session invalidation preserved; 67 isolated SQL-backed HTTP checks pass                                                                   | Public accounts remain unavailable at the last check. Email ownership verification, forgotten-password/MFA recovery, complete export/deletion and retention are still incomplete                       |
| Database                  | Existing server-side PostgreSQL architecture preserved; no schema or production record mutation                                                                                                                    | Dedicated project `ajbwbvbvuskouiftvhzc` inspection remains permission-blocked. Actual grants, schema, pooling, backup/restore and hosted capacity are unverified. No unrelated project substituted    |
| Vercel                    | Local production build, lint, types and formatting pass                                                                                                                                                            | Exact project `prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH` under slug `anlos` returns connector 404. Runtime configuration/logs/usage are not certified; this is an access limitation, not proof of an outage    |
| Billing                   | Student Plus $45/year; Professional Plus $20/year; existing entitlement distinction preserved                                                                                                                      | Test-only. Provider checkout/webhook/portal lifecycle and live-sale release gates remain unresolved; no live billing enabled                                                                           |
| Clinical publishing       | New practice activity is in the editorial inventory; unreviewed/noindex controls preserved                                                                                                                         | No human approval or reviewer credentials invented. Review packets support, but do not replace, qualified review                                                                                       |
| Accessibility/performance | Semantic native controls, focus/feedback states and text alternatives; no new dependency or paid service                                                                                                           | Browser scope is IAB only. Physical devices, Safari/Firefox/Android, full screen-reader/WCAG assessment, CWV, GPU/memory and scale evidence remain incomplete                                          |

## Current verification checkpoint

Verified source commit `131b02330072cd156a74c21d98b085c9566b7be8`.
Executed `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck`,
`npm test` (**322 / 28 files**), `npm run build` (**258 generated pages**),
`npm run test:accounts` (**67 isolated SQL-backed HTTP checks**),
`SMOKE_ORIGIN=http://127.0.0.1:3101 npm run test:public` (**247 checks, 0 failures**),
and `npm audit --omit=dev --audit-level=high` (**0 reported vulnerabilities**).
Exact-source GitHub CI run [103](https://github.com/itspresdavis/lunglearn.com/actions/runs/46546276874)
passed. A temporary local type-check/build overlap caused missing generated `.next/types`;
the sequential rerun passed. No assertions were removed. Install retains the existing
unsupported-ESLint-9 warning. Final evidence-only head is recorded in PR #15.

Local IAB browser QA verifies direct atlas loading, guided selection/history, a complete
5-question session, missed review, retry, concealed answers, real mesh picking,
keyboard feedback and text fallback. Network 503 and actual WebGL context loss recover
through Retry; unavailable WebGL permits text practice; storage failures are disclosed.
The mobile sticky-stage experiment blocked controls and was removed before release.
Final practice layout has no horizontal overflow at 320/375/390/430/768/1024/1440/1920.
See LIVE_SITE_CRASH_TEST.md for exact scope and screenshots.

[PR #15](https://github.com/itspresdavis/lunglearn.com/pull/15) is the consolidated
candidate against main. Vercel reported its source preview Ready, but opening the
preview redirects to Vercel sign-in. CLI is signed out and connector lookup remains 404. Protected-preview interaction and production promotion are **blocked on owner
sign-in**, not missing publication approval: the user's final instruction authorizes
publishing after verification. No merge or production deployment has occurred.
Public `/api/features` was rechecked and still returns `accounts:false`.

## Integration, release and rollback

Use this complete branch as the review candidate against main. It contains PRs
#10–14 through their integrated ancestor, followed by this atlas/practice milestone.
One candidate avoids treating the five dependent previews as five independent
production releases. Preserve the old PRs and history until the owner explicitly
chooses how to reconcile them; no automatic close, retarget or merge is recorded.

Before promotion, record the exact final commit, pass its CI/public/browser checks,
review the actual authorized preview and confirm which account, clinical and billing
gates remain disabled. No new migration, environment variable, credential or paid
resource is required for this interface milestone. Publishing these interface changes
does not certify hosted accounts or authorize live billing or schema changes.

If the interface release regresses, restore the previous known deployment and
preserve application data. A release rollback must keep code that honors account
`authVersion` and current credential hashes; never restore old credentials or roll
back to authentication that ignores revoked session versions. For an atlas-only code
rollback, the integrated starting head `c94c41a` retains PR #14 security behavior.
Database and billing state require their own recovery procedures, not a UI rollback.

---

# Previous milestone: account security controls — 2026-11-30

**Historical account-security snapshot. Use the integrated release-candidate section above for current readiness.**

Fetched main remains `86b5e2fd100e51296a70c0833082ba1b7ae5bfd4`. PRs #10–13
remain open: 8aa2650 → c192b4a → draft #12 553fff6 → #13 119bc7f. Their latest
inspected CI passed; #13 run 99 passed at the exact 119bc7f head.
`codex/account-security-controls` starts at #13; code commit `73ebd68` preserves
the entire stack. No merge, production deployment, schema mutation or live billing.

| Area                        | Implemented / locally tested                                                                                                                                                           | Hosted / remaining gate                                                                                                                                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Account security            | Current-password change, fresh unused MFA code when enabled, account-wide session/pending-login invalidation, per-user throttling, safe errors and usable account page                 | Not deployed. Public GET `/api/features` still returned accounts=false in this pass                                                                                                                                |
| Session persistence         | 274 tests, including competing SQL password changes, reconnect persistence, other-user isolation, expiry and MFA replay rejection; 67 isolated SQL-backed account HTTP checks          | PGlite fixture is not proof of hosted concurrency, backups or recovery. Existing authorized in-flight requests are not forcibly interrupted                                                                        |
| Account lifecycle           | Existing registration/login/logout/MFA preserved; logout now waits for explicit server acknowledgement                                                                                 | Email ownership verification, forgotten-password recovery, MFA recovery, complete account export/deletion and retention still require implementation and provider verification                                     |
| Database                    | No migration, new collection, privileged browser access or new auth system                                                                                                             | Dedicated Supabase `ajbwbvbvuskouiftvhzc` permission denied at the prior November 30 provider check. Not retried in this pass; schema/grants/TLS/pooling/backups/restore/capacity remain unverified. RWN untouched |
| Vercel                      | Existing stack and configuration preserved                                                                                                                                             | Prior exact-project connector 404 for `prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH` under anlos; logs/configuration/usage unavailable. No new runtime-health claim                                                            |
| Billing / CE                | Student $45/year, Professional $20/year and tested entitlement separation unchanged                                                                                                    | Stripe test-only; actual provider lifecycle unverified. CE remains disabled, migration 003 separately gated                                                                                                        |
| Education / atlas           | PR #10–13 homepage, reading layouts, ABG lab and partial 74-structure atlas preserved                                                                                                  | No new clinical material or approval. Draft/noindex stays; qualified ABG/asthma/COPD review remains pending                                                                                                        |
| Accessibility / performance | Eight account widths, keyboard submission/focused errors, native empty-field validation, light/dark and local logout failure tested. Account first-load JS 109 kB, 257 generated pages | No WCAG certification, real-device/browser matrix, CWV or 100k-MAU claim                                                                                                                                           |
| Cost                        | No new service, dependency, migration, background job or paid resource                                                                                                                 | No updated bill, revenue or measured capacity estimate                                                                                                                                                             |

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

| Area                   | Evidence                                                                                                                                                                                                                                      | Remaining release gate                                                                                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accounts               | Local SQL + HTTP registration/login/logout, MFA replay/revocation and ownership tests pass. Live sign-in rechecked in browser: unavailable.                                                                                                   | Dedicated hosted configuration, real sessions/restart test, recovery, complete account export/deletion.                                                                                       |
| Database               | Existing real SQL-wire tests plus new CE concurrent-edit/owner-isolation/migration tests in disposable PGlite.                                                                                                                                | Connector denies project `ajbwbvbvuskouiftvhzc`. Hosted grants, TLS, pool behavior, backups and actual restore are not certified. No substitute database.                                     |
| Security               | Strict CE contracts at API and store boundaries, same-origin checks, membership checks, per-owner indexed queries/locks, revision + target identity guards, 500-record cap, rate limits, private no-store responses and spreadsheet-safe CSV. | Full independent penetration testing and hosted cross-instance concurrency remain unverified. PGlite serializes internally.                                                                   |
| Memberships            | Preserved $45 annual Student Plus and $20 annual Professional Plus test-mode integration; student includes professional, professional excludes student exam premium. Local billing tests pass.                                                | Real Stripe test checkout, portal, webhooks, failed payments, refunds, renewals and reconciliation; no live key or live sales.                                                                |
| Professional organizer | Local create/read/edit/delete, personal renewal target, tally, search, bounded display and CSV/JSON export. Read/export/delete works after membership expiry.                                                                                 | Migration 003 approval, configured accounts, preview/provider verification. `CEU_ORGANIZER_ENABLED` defaults false. No certificate uploads, accredited credit or verified jurisdiction rules. |
| Student education      | Existing free courses, practice scoring, versioned marks, notes, cards and topic navigation preserved.                                                                                                                                        | Durable hosted access, full attempt history, transparent mastery/diagnostics and substantial original human-reviewed question bank.                                                           |
| Patient education      | Free public guides, print/source links and review labels preserved.                                                                                                                                                                           | All clinical drafts still need qualified review. No new clinical approval in this pass.                                                                                                       |
| Editorial              | Source-controlled workflow and publication/indexing tests preserved. Documentation now accurately distinguishes index blocking from automatic status changes.                                                                                 | Real reviewers, credential evidence, source verification, overdue/withdrawn display and cache policy. No database CMS or automated clinical approval.                                         |
| Finance                | Test subscriptions excluded; monthly equivalents distinguished from cash. Removed unsupported zero-cash profit calculation and stale $5,000 goal. Existing two-plan hypothetical planner targets $3,000 take-home.                            | Actual payment/refund/fee ledger, dated monthly expenses, actual ads/sponsors, retention/churn/CAC and tax review.                                                                            |
| Advertising/sponsors   | No trackers or ads enabled.                                                                                                                                                                                                                   | Publisher approval, privacy/consent/placement controls, ad suppression and real sponsor administration are not implemented.                                                                   |
| Performance            | Production build passes; shared first-load JS 103 kB; organizer 137 kB including shared chunks. Atlas stays optional. No new dependencies.                                                                                                    | Real-user Core Web Vitals and representative staging load/cost measurements. No 100k-MAU claim.                                                                                               |
| Accessibility          | Targeted browser keyboard/form/focus and responsive checks; meaningful labels/status/error states.                                                                                                                                            | No full WCAG conformance claim, screen-reader certification or external user study.                                                                                                           |
| Deployment             | Local build and regression evidence; original PR #7/#8 checks successful before integration.                                                                                                                                                  | Review exact integration-head CI and preview, then separate release approval. Vercel connector returns 404 for the specified project.                                                         |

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
