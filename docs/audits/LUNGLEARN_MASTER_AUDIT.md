# LungLearn engineering audit — 2026-11-29


## Current integration — professional learning and truthful operations

Branch `codex/professional-learning-integration`; based on #7 head `83e6f16` and
cleanly merged #8 head `86a6b03` as `5ec8001`. Both original PRs remain unmodified.
Source inventory and exact inspection scope: `PROFESSIONAL_LEARNING_SOURCE_REVIEW.tsv`.
This is a targeted implementation pass, not completion of the requested whole-repo
line-by-line security/clinical audit. Existing historical findings follow below.

| Severity | Verified evidence before changes | Resolution |
| --- | --- | --- |
| P0 | Public `/sign-in` still reports accounts/saved work unavailable; exact Supabase connector permission denial and exact Vercel project 404 reproduced. `runtime-store.ts:81` fails closed when unconfigured. | External configuration remains blocked. Local SQL/HTTP tests continue. No RWN access or substitute DB. |
| P1 | `src/app/professionals/page.tsx` had no private CE workflow; `store-model.ts`/`records_collection_check` had no CE records. | Added full local CE CRUD/target/export flow and migration 003, disabled by default. No claim of production availability or accreditation. |
| P1 | At #8 head, `src/app/admin/finance/page.tsx:27` constructs profit with hardcoded zero receipts/refunds/fees; rendered copy calls all-time expense subtraction operating profit and retains $5,000 goal. | Removed unsupported cash/profit figures; disclose unreconciled ledger, show recorded all-time expenses separately, use current $3,000 take-home planning goal. |
| P2 | `ARCHITECTURE.md:3,27,33` described file-backed production, future PostgreSQL and obsolete billing; `IMPLEMENTATION_STATUS.md` named a stale branch and student-only model. | Rewrote architecture from actual adapter/source, aligned status, deployment and two-plan details; archived designs remain historical. |
| P2 | `MEDICAL_REVIEW_WORKFLOW.md:24` implied automatic overdue state transition absent from `src/lib/editorial.ts`. | Corrected documentation: eligibility predicate blocks indexing when evaluated; editors must change source state and revalidate. Scheduler/display/cache work remains open. |

New-code review: strict validation at route and persistence boundary, no trusted
client ownership, session-authoritative membership, per-owner SQL locks and reads,
revision/target identity conflicts, rate and storage limits, no-store exports,
CSV formula escaping, no raw HTML/user URL execution, no file uploads or new services.
A removed/recreated target cannot be deleted by an older browser's revision alone.

Verification: 161 tests / 17 files, 51 SQL-backed HTTP checks, 239 public checks,
production build/types/lint/format and 0 production dependency vulnerabilities.
Browser scope and remaining external gates: see PRODUCTION_READINESS.md. New features
were tested with explicit synthetic accounts, not production users. No deployment,
production migration, live Stripe configuration or clinical approval performed.

## Previous delivery — connected learning and editorial design

PR #7, `codex/faster-learning-navigation`. This extends the previously tested `88df40d` navigation work; it is not deployed. The published baseline remains PR #6 / `2db1e84`. Review coverage in this pass: homepage, all three audience entrypoints, resources guide, course/lesson time labels, search/catalog, root layout, navigation, practice saving, topic definitions/resolution, shared tokens and responsive styles. All new/modified implementations were inspected; this is not a fresh exhaustive clinical or whole-repository certification.

| Priority | Verified problem (before this pass) | Implemented correction |
| --- | --- | --- |
| P1 | `src/app/page.tsx:15`, `src/app/students/page.tsx:14`, `src/app/professionals/page.tsx:58` at `88df40d`: separate directories, without a connected cross-resource study sequence. Professional entry required another directory before reaching a formula. | Four curated topic paths use existing free resources and canonical titles. Direct reference/calculator shortcuts, student sequences and patient category jumps. Topic context and next step appear above and below resources. |
| P1 | `src/components/practice/exam-runner.tsx:43,73,149` at `88df40d`: completing a public question posted to unavailable accounts and offered an ineffective retry. Reproduced in browser with q6. | Gate requests on shared account availability. Keep answer review and an availability explanation; preserve configured-service reauthentication/retry, conflicts and acknowledged success. Review heading receives focus independently of saving. |
| P2 | `src/app/academy/[course]/[slug]/page.tsx:280` at `88df40d` labeled the short ABG lesson a “35 minute read,” with no measured basis. | Replace fixed lesson-time claims across course, lesson and saved-learning surfaces with “Self-paced.” Keep author metadata intact. |
| P2 | Homepage/audience pages used mixed feature-panel hierarchies. | Coherent navy/teal tokens, restrained serif display hierarchy, flat numbered rows and responsive editorial layouts. Retain existing brand, Inter body text, icons, route URLs and functional shell. |

Engineering: resource definitions fail at build time if a linked item is missing or paywalled; client context contains only titles/stages/paths. Unknown topic or unrelated pathname produces no trail. No arbitrary return URL, persistent completion claim, schema or entitlement change. New topic pages stay noindex; search explicitly labels their review status. Source content, formulas and licensed anatomy geometry are preserved.

Verification: `npm test` 134 tests / 13 files; `npm run test:accounts` 31 isolated HTTP checks; `npm run test:public` 237 local checks; build, lint, format and standalone types pass. Ten new regressions cover real-resource resolution, noindex, search review labels, context rejection/continuation and availability-aware practice feedback. Browser: topic → lesson → example calculator → question feedback → authored case; bottom continuation; menu Escape/focus; patient anchor; light/dark; homepage/audience/topic/practice layouts at nominal 390px and 320px without horizontal overflow. Captured console errors/warnings: none. Original source hubs verified for AARC guidelines, NHLBI lungs and MedlinePlus lung diseases. No new clinical advice or claim of review.

Design evidence: two generated full-surface concepts preceded implementation; code uses real HTML/CSS, not generated screenshots as UI. Paired image inspection checked (1) sidebar/toolbar proportion, (2) headline hierarchy, (3) three audience choices, (4) numbered topic rows and separators, (5) restrained colors/standards band, (6) sequence/sidebar split and (7) mobile stacking. Adjusted headline weight, search width, sequence spacing and professional shortcut count after inspection. Intentional deviations: preserve existing brand/icons and footer, flat accessible buttons, primary “Study by topic” label, explicit unsaved-position explanation, three related topics and real resource titles. The generated fake browser chrome/domain was never implemented. Quality is improved, not rated perfect or user-approved.

Evidence: canonical project `03 Deliverables/2026-11-29-connected-learning-*` includes file/hash manifest, concepts and provenance, screenshots, test/build logs and browser checks. No dependencies, paid services, production writes, merge or deployment in this pass. Remaining P0/P1 product gates: actual hosted accounts/recovery, qualified human clinical review and deeper reviewed resources; realistic staging workload, assistive-technology and first-time-user studies remain unverified.

## Earlier PR #7 increment — faster navigation and learning — November 29, 2026

Branch `codex/faster-learning-navigation`, based on published PR #6 / main `2db1e842bc2d29dba6d7b8fd53ecd9a2828b7b26`. This follow-up is review-only. PR #6 was subsequently published; the older sections below retain their historical findings.

| Priority | Confirmed finding and evidence | Correction |
| --- | --- | --- |
| P1 | `src/components/site-chrome.tsx:8`: eleven primary links mixed audiences and tools. At 390px the guide was an unexplained arrow, and the search form had no submit button. | Six task destinations; secondary audiences/resources grouped and automatically expanded for the current route. Visible Guide label, 44px search submit control, existing modal focus/Escape handling preserved. |
| P1 | `src/styles/platform.css` hides `.lesson-rail` below 960px. Browser confirmed no section navigation at 390px. Lesson continuation followed all related links and sources. | `src/app/academy/[course]/[slug]/page.tsx:101`: course outline with current location, mobile section disclosure, direct reading/practice anchors, next step near question feedback. Shared server-rendered section list; no new client bundle for lesson controls. |
| P1 | Home/student/course entrypoints required additional directory choices before reading a lesson. | Direct first-lesson links in home, students and academy; course jumps appear only for the currently visible course results. |
| P1 | `src/lib/search.ts:32`: literal matching missed ABG and CO₂ queries for expanded or hyphenated titles. Results were truncated before users could narrow resource type. | Token aliases and normalization preserve all-term matching; exact titles ranked higher. `src/app/search/page.tsx:19` filters the full bounded local catalog before displaying up to 24 hits. Counts, linked type filters, draft status and no-result suggestions provide orientation. API default result limit unchanged. |
| P2 | Rendered search had abrupt excerpts without a truncation marker when only the title matched. | Preserve a word boundary and ellipsis in fallback excerpts; regression test. Singular result copy corrected during browser QA. |

Coverage: shared shell, home, student entry, academy library, lesson route/content controls, search page/API/domain/catalog, referenced curriculum/publication metadata, relevant styling and tests. No claim of a new whole-repository audit. Clinical text and approval rules, geometry, auth, billing and database boundaries are unchanged. Verified unreferenced `nav-divider` styles removed after a source reference search.

Validation: 124 tests / 11 files; production build, types, lint and format checks; 232 local public-route checks. Browser: home → lesson, mobile section jump → answer feedback → next lesson, course outline/current item, course filtering/empty recovery, ABG type filters and existing simulation discovery, mobile menu/Escape/focus, desktop light/dark and 320/390px widths without overflow in tested pages. No captured app console errors or framework overlay. Dedicated Browser plugin absent; used the available CUA in-app Playwright interface. These are usability checks, not WCAG or measured learning-speed certification. Build remains statically rendered for home/course/lesson pages; shared first-load JS 103 kB.

Evidence lives in the canonical project’s `03 Deliverables/2026-11-29-navigation-*` artifacts. No production deployment, migrations, customer changes or new dependencies in this slice. Account availability, qualified clinical review, hosted restore tests and representative capacity testing remain unresolved.

## Current usability slice — November 29, 2026

Branch `codex/respiratory-atlas-usability`, based on published main `9d7f8b13675d80b1784021eb2f3c42af63b9de95` (PR #5). Earlier audit sections below describe that now-published release. This new slice is review-only and makes no production, database or billing changes.

Confirmed and corrected:

- P1 discovery: `src/components/site-chrome.tsx` sent “Study desk” to an unavailable account journey with no general explanation of tool availability. `/resources`, home/student onboarding and persistent “Start here” navigation now describe tasks, public access, device-only saves, unavailable accounts and test-only membership.
- P1 feedback: `src/components/learning/study-actions.tsx` offered save buttons even without account configuration. A shared availability context renders an explanation first; `/api/features` refreshes static-page configuration at runtime without exposing credentials or querying customer records. Other account APIs remain blocked when unconfigured. Configuration is not a database health certification.
- P1 atlas usability: `src/components/atlas-viewer.tsx` initialized almost every layer and presented an unavailable female-model control. Respiratory presets, adjacent existing teaching notes, named landmarks and explicit geometry coverage replace that confusion. No anatomy was fabricated or newly clinically approved.
- P1 selection: the former pointer-down picker selected meshes during orbit gestures, while name selection could remain hidden. Pointer-up distance checks distinguish selection from dragging; reveal resets hiding/clipping/depth/opacity for the selected structure. Tests cover gesture thresholds and real-asset selection invariants.
- P2 visualization: front lighting was behind the anterior camera; fixed lighting and bounds-aware camera framing, keyboard zoom/focus, translucent breathing context and consistent labels improve inspection. Hidden structures no longer retain labels. Fullscreen failure is handled, and saved selections explicitly describe device-only/selection-and-layers scope.
- P2 performance: the previous perpetual animation loop and redundant center-copy worker were replaced by invalidation-driven rendering. Explicit schematic motion remains opt-in; no measured FPS or capacity claim. Geometry, attribution, noindex and existing licensing are preserved.
- P1 anatomy discovery: `src/components/atlas-records.tsx` adds synonym search, respiratory/all/text-only filters and clear mesh availability. `src/styles/atlas.css` uses existing light/dark tokens and narrow-screen layouts.

Verification: 115 tests across 10 files, 31 isolated account HTTP checks, 232 unconfigured public checks, production build, formatting, lint and typecheck. A configured local browser fixture confirmed that statically built save controls become available after the runtime configuration refresh; the unconfigured fixture showed explanations instead. Targeted local HTTP/browser evidence is recorded in the canonical project’s `03 Deliverables/2026-11-29-atlas-*` artifacts. Browser validation uses CUA's in-app browser (desktop 1440px and mobile 390px), not a separate Browser plugin. No full WCAG, clinical accuracy or hosted account certification is implied.

Remaining: no lung-surface, pleural or microscopic alveolar geometry in the licensed subset; no female model. Existing anatomy notes remain human-review drafts. Real-device touch, screen-reader and hosted performance testing remain necessary. Production account configuration and restore verification remain unresolved.

## Historical account/practice scope and evidence

Source: `itspresdavis/lunglearn.com`, canonical checkout `/Users/prestondavis/Projects/00-Active/Lung Learn/02 Work/lunglearn.com`.
Branch: `codex/account-study-quality`, based on main `f836c5dbc0dfff5f968eedaffefbe65b8b4c00bd`.
This is a completed account-security, study-persistence and practice-experience slice, **not a claim that the full master assignment is complete**. No production writes, migrations, billing changes, merge, or deployment were performed in this slice. RWN was not accessed.

[SOURCE_INVENTORY.tsv](SOURCE_INVENTORY.tsv) inventories relevant tracked source/configuration/test files with hashes, line counts and explicit review depth. Account, session, SQL repository, request boundaries, study, admin/retention, search and editorial implementations were inspected. Other content and specialist educational tools remain inventoried rather than fully clinically or line-by-line reviewed. Automated route coverage is not semantic content review.

Resolved stack: Next 15.5.29, React 19.3.1, TypeScript 6.0.3, postgres 4.1.1, Stripe 23.2.0, Three 0.187.0, Zod 4.6.7, Vitest 5.1.1. No framework or dependency upgrade was made. The app uses custom password/session authentication and server-side PostgreSQL, not Supabase Auth.

## Confirmed findings and corrections

Line references in this table refer to the base commit unless marked “current.” Reproduce old source with `git show f836c5d:<path>`.

| Priority | Evidence / root cause | Implemented correction | Verification |
| --- | --- | --- | --- |
| P1 security | `src/server/store.ts:336` MFA confirmation kept older password-only sessions valid; session lookup did not verify ownership/current validity | Add an account authentication version; confirmation requires a current owned session, advances the version, preserves only the confirming session, invalidates older sessions/challenges | Fail-first regression; in-memory and SQL-adapter tests |
| P1 security | `src/server/store.ts:291` checked TOTP validity without recording consumption; separate challenges could reuse a code | Persist last accepted counter; serialize user/session checks; enforce account-wide attempts in addition to IP throttling | Replay across distinct challenges/networks rejected; concurrent SQL-adapter calls yield one success |
| P1 reliability | `src/server/request-schemas.ts:48` rejected `sourceHref: null`, which the manual-card form sends | Accept nullable local source URL | Fail-first schema test, actual HTTP creation and browser card creation |
| P1 reliability | `src/components/study-desk.tsx:206` note submit cleared fields after any response; fetch/load failures lacked recoverable state | Clear only after success, preserve failed drafts, announce status/errors, retry and new-tab sign-in recovery, tolerate disabled browser storage | HTTP/client failure tests; browser sign-out → rejected save → sign-in in new tab → successful retry with original draft |
| P1 reliability | `src/components/study-desk.tsx:171` treated a deduplicated card response as a successful new save | Check added count, explain the duplicate and retain its unsaved answer | HTTP deduplication/answer-preservation checks and browser duplicate → corrected front → save |
| P1 integrity | `src/app/api/study/route.ts:106` reviewed a card using a read followed by a separate update; repeated UI clicks could advance more than once | Owner-scoped transactional review, revision precondition and HTTP 409 conflict; pending UI guard | Competing SQL-adapter reviews: one accepted, one conflict, one repetition; cross-user HTTP 404; browser double-click yields one review |
| P1 retention | `src/app/api/admin/verification/route.ts:48` invoked file purge after every review, bypassing disabled cron policy | Remove implicit purge; dedicated authenticated, explicitly enabled cron is the only API execution path | Route tests: reviewer decision never purges; missing credential/disabled policy reject; enabled valid cron invokes purge |
| P2 UX | `src/app/study/page.tsx:24` always mounted write forms, including signed-out/unconfigured deployments | Dynamic server session/availability gate; honest loading/empty states; readable notes, constrained line width, form limits and mobile layout | Signed-out browser gate; no-database public smoke; 390px/1440px checks; note and review flow |
| P2 quality gate | `tests/free-access-billing.test.ts:30` partial Stripe fixture assertion failed standalone TypeScript; CI lacked explicit `tsc` | Correct typed metadata/list fixture; add `npm run typecheck` after build in CI | Standalone failure reproduced, corrected check passes; production Stripe behavior unchanged |
| P2 documentation | `docs/capacity-plan.md:4` still said schema was absent after the prior approved migration | Distinguish historical schema installation from still-missing application connection/current access | Reconciled with prior release evidence and current connector failures |

TOTP replay prevention follows [RFC 6238 section 5.2](https://www.rfc-editor.org/rfc/rfc6238.html#section-5.2). This is a defensive source review, not an independent penetration-test certification.

## Baseline and final verification

- `npm ci`: clean installation, 0 reported vulnerabilities; optional fsevents install-script warning did not fail installation.
- Baseline `npm test`: 89 tests / 5 files passed.
- First reproductions: 3 regressions failed before corrections (stale session, reused code, nullable manual-card source).
- One local browser-fixture startup was attempted before a rebuild completed; it failed to start. The smoke harness now detects early server exit and cleans up without waiting for an already-exited child. The final completed-build run passed.
- Final `npm test`: **107 tests / 9 files passed**. Includes formula, editorial, billing policy, SQL isolation, concurrency and security tests.
- `npm run format:check`, `npm run lint`, `npm run build`, `npm run typecheck`, `git diff --check`: passed locally.
- `npm run test:accounts`: **30 checks passed** against a local production build and ephemeral PGlite via loopback. [Results](../quality/account-http-results.json).
- `npm run test:public`: **230 checks passed**, including the now-dynamic study page. [Results](../quality/local-public-results.json).
- `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities reported. This is not proof of absence of vulnerabilities.
- Browser: actual UI card creation/review, repeated click, multiline notes, failed-save preservation and successful reauthentication/retry; mobile navigation keyboard wrap and Escape focus restoration. DOM checks: one H1, no unlabelled study inputs, no horizontal overflow at 390px/1440px. No captured console errors/warnings during the study checks. No full screen-reader or WCAG conformance audit, automated axe scan, or field Core Web Vitals measurement was performed.
- Local screenshots: project `03 Deliverables/2026-11-29-study-quality-desktop.png`, `2026-11-29-study-quality-mobile.png`; failure evidence `2026-11-29-study-draft-preserved.png`. These are synthetic local accounts, not production screenshots.
- Fresh production GETs: homepage, sign-in, study and asthma guide returned 200; private pages/clinical draft retained noindex. Sign-in explicitly says accounts/saved work are not available yet. [Read-only evidence](live-readonly-check.json).

## Practice and learning follow-up

Source baseline for these findings: `e3b2a67`. The repository was clean before this continuation.

| Severity | Confirmed problem | Implemented correction | Evidence |
| --- | --- | --- | --- |
| P1 reliability | `src/components/practice/exam-runner.tsx:32` ignored the practice POST response; failed/unsigned saves disappeared silently | Bounded request with saving/saved/error states; retain the completed answer review; new-tab sign-in and explicit retry | Browser: unsigned finish → 401 → sign in → retry, all eight answers/explanations retained |
| P1 integrity | `src/server/store.ts:869` appended duplicate attempts; `/api/study` trusted client `missed` booleans and stored no question version | Owner-scoped attempt ID deduplication under the existing SQL operation lock; server derives scoring from validated choice and current editorial version; changed retries/stale versions return 409 | Fail-first SQL test reproduced duplicate behavior; concurrent retry yields one mark; other-user ID remains independent; 7 additional HTTP checks |
| P2 learning UX | Answer review omitted selected/expected answers; bookmark could not be removed; first/last navigation remained active | Side-by-side labeled answer facts, explanations and source disclosures; review toggles, question navigator, boundary-disabled controls, optional timer, semantic radio group and focus transitions | Desktop/phone interaction; selected answer persists on back/next; marking toggles; review focus; unanswered review |
| P2 claims/performance | `/learn` labeled the first incomplete lesson “Continue” and all incomplete lessons “Not started”; independent queries ran serially | “Next unfinished lesson” and “Not marked complete”; grouped course progress from actual completion records; independent reads use Promise.all | Browser shows one recorded completion among three foundation lessons and unchanged next unfinished lesson |

The optional practice fields (`attemptId`, `questionVersion`, `selectedIndex`) preserve historical records; no SQL migration is needed. Retry deduplication is bounded by the existing last-80-item retention, **not a permanent exactly-once ledger**. Very old attempts can be accepted after eviction. Repeated reference sections use unique IDs and context-appropriate headings. Question versions must be incremented when a stem, choice, answer key or explanation changes; historical content snapshots and long-term analytics are not implemented. Confidence and review marks are page-local; the interface says so. Page reload still clears in-progress answers.

The existing q8 examination-format fact was checked against the [official NBRC page](https://www.nbrc.org/rt/) on 2026-11-29 (185 items, 160 scored, four hours, January 2027 outline). No examination items were copied, no clinical approval was granted, and no question content was changed. This source check does not verify all site claims. Draft/noindex and non-endorsement messages remain intact.

Additional commands: `npx vitest run tests/production-store.test.ts` (new regression failed before correction), `npx vitest run tests/practice-submission.test.ts tests/production-store.test.ts` (24 passed), then the full release checks above. Final browser evidence is in [practice-browser-checks.json](practice-browser-checks.json). No new dependency or framework change.

## Previously reported issues rechecked

1. **Production accounts unavailable: unresolved.** Live notice confirmed. Correct Vercel/Supabase connector access still denied; no current hosted persistence certification.
2. **Clinical drafts unreviewed/noindex: preserved.** Local publication eligibility tests pass; live asthma noindex confirmed. No reviewer invented or content approved.
3. **Legacy plans: current public model already free + annual $45 Student Plus.** Existing customer/history types remain intentionally retained. No live billing changes.
4. **Conflicting DB designs: archived relational SQL remains explicitly unused.** Corrected stale capacity status; use `db/production-store.sql` plus restricted role, not `db/archive/001_initial.sql`.
5. **Backups/capacity: unverified.** Local 100,000-owner fixture tests indexed access, not MAU/concurrency/restore capacity.
6. **Retention: policy/job remains disabled.** Closed the newly identified admin-route bypass; scheduling and lifecycle policy remain outstanding.
7. **Main protection: current GitHub read verified.** Required strict `verify` check, PRs, admin enforcement, conversation resolution, no force-push/delete. Required approving review count is still 0; independent review is not enforced.

## Remaining prioritized work

- P0 launch blocker: securely activate and validate accounts in the isolated LungLearn infrastructure, with recovery of any earlier customer data investigated separately. Current connector access does not permit certification. Do not relax the fail-closed configuration.
- P1: account verification/recovery, MFA recovery, export/deletion, session/rate/audit lifecycle policy, hosted restore drill and real PostgreSQL multi-session races.
- P1: actual Stripe test checkout/portal/webhook delivery, renewal/failure/refund reconciliation and reviewed premium value before sales.
- P1 clinical: qualified review with dated evidence; source updates; validate automatic expiry/invalidation before the first approved clinical publication. `src/components/prose.tsx:73` displays stored status, so future overdue published records need presentation aligned with eligibility.
- P1 reliability: `src/components/account/mfa-panel.tsx:21`/`:44` still need guarded pending/network states. Practice persistence is now acknowledged and retryable; full attempt history, archived question versions and in-progress resume remain outstanding.
- P2: owner-scoped pagination/quotas; `src/app/api/educators/route.ts:19` fetches assignments/enrollments separately per classroom. Batch before large classroom deployments.
- P2: search synonyms, audience/review-status display; complete manual accessibility, dark-mode, anatomy/device and educational-tool validation; field performance and isolated staging load tests.

## Local journey assessment

Provisional engineering judgment, not survey results or certification. Scale: 1 blocked; 2 partial; 3 useful with known gaps; 4 verified representative behavior; 5 broad representative evidence.

| Completed local journey | Correctness | Learning utility | Usability | Accessibility | Performance | Security | Maintainability | Evidence |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Sign in → create note/card → review → recover session → return | 4 | 3 | 4 | 3 | 2 | 3 | 4 | 4 |
| Practice → answer review → sign-in/retry → course next step | 4 | 3 | 4 | 3 | 2 | 3 | 4 | 4 |

The study flow has browser/HTTP/SQL evidence; education is learner-authored, mobile/keyboard coverage is limited, no real-user latency data exists, and hosted security/recovery remains unverified. Patient/professional/educator journeys were preserved and smoke-checked, not newly completed or assigned unsupported scores.
