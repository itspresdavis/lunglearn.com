# Cardiopulmonary atlas incremental review, 2026-11-30

Based on published c2380e9; source candidate9cba3a1. This is targeted semantic review plus automated regression, not completion of the outstanding whole-repository audit. Exact hashes/coverage are in TRANSFORMATION_SOURCE_COVERAGE.tsv.

- Confirmed product deficiency:14 cardiovascular meshes had limited teaching and weak discovery. Expanded records, focused presets, directory grouping,2tours and an8-stage sourced circuit explorer implement the missing teaching while retaining74mesh scope.
- Confirmed state defect: revealStructure added every layer even when the selected mesh was already visible, expanding a coronary-only selection to the entire cardiovascular set. It now retains a sufficient existing layer; regression verifies the3-segment coronary subset.
- Independent review reproduced obstructing display state across explicit structure/tour focus. A focus revision resets clipping/depth/opacity/explode/breath cue even for the same target, without changing the renderer mount effect. Browser retest required in release evidence.
- Presentation correction: the modeled LAD segment is a branch, so coronary preset wording no longer calls all3-segments trunks. Relative oxygenation palette does not equate artery with red/vein with blue.
- Numerical review: CO/PVR/SVR equations and independent examples checked; corrected ESC/ERS source locator to Table 11 and added explicit WU conversion provenance. No diagnostic cutoffs or patient-specific recommendations added.
- Publication:4 new clinical teaching units plus14 version 2records remain review pending/noindex. Missing geometry is explicitly schematic. All-free policy, billing closure and private account boundaries unchanged.

## Historical review evidence

# Incremental product-quality review, 2026-11-30

Reviewed the current PR15 integration and changed responsibilities listed with exact current hashes/line ranges in TRANSFORMATION_SOURCE_COVERAGE.tsv. This does not complete semantic review of the whole repository.

| Confirmed finding                                                        | Impact and correction                                                                        | Evidence                                                                                  |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Search discarded access to results beyond24                              | P2 discovery: addressable server-rendered pagination preserves rank/query/type               | search-page.ts; search/page.tsx; search-pagination.test.tsx; browser36-result query page2 |
| Explicit search3D action omitted view=3d                                 | P2 expectation mismatch with saved lightweight preferences                                   | search/page.tsx; URL regression                                                           |
| Practice/ABG labels and primary section state disagreed                  | P2 orientation: dedicated route mapping/breadcrumbs                                          | site-navigation.ts;18 focus/route tests                                                   |
| Drawer cleanup unconditionally restored menu focus and reset inert state | P2 keyboard navigation: preserve previous state and restore focus only on dismissal          | site-navigation.ts; synthetic focus tests and actual phone-layout Escape/navigation       |
| Active anatomy session had no reversible setup action                    | P2 repeat study: retained attempt/scene with pick suppression until Return or explicit Start | AnatomyPractice + small viewer adapter; actual model-selection→setup→return→submit        |
| Completion review buried next steps and actual learner answers           | Design opportunity: missed-first, per-format answer/rationale review                         | anatomy tests and completed3-item browser session                                         |
| New guided/remediation links could discard lesson context                | P2 continuity: use parent mode callbacks and validated contextual record builder             | atlas loader/viewer/tour/practice, contextual URL regressions                             |
| Empty study-history panels competed with actual lessons                  | Design opportunity: show actual continuation or collapsed opt-in settings                    | student-course-progress and compact GuestLearningDesk; browser completion→next lesson     |

No engine formulas,15 anatomy item versions, geometry, account data ownership, free-access gates or clinical review status were changed. Remaining provider/database lifecycle and qualified review requirements still apply. Native Chrome owner access to the actual Vercel project/preview recovered this pass; connector403/404 limitations do not imply a deployment outage.

---

# Current milestone: connected study and respiratory mechanics

Source c0621c373d62e3505ed8f31d60b663f180ba7445. This is an incremental semantic review; the entire repository has not received an exhaustive independent line-by-line clinical/security review. Earlier findings below remain historical evidence.

| ID           | Classification                              | Exact source                                     | Correction / limitation                                                                                                                                                                                          |
| ------------ | ------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ATLAS-001    | Confirmed defect                            | `src/components/atlas-loader.tsx:251`            | Display choice did not update URL; explicit text/3D state and history-entry display now agree. URL 3D overrides saved/data-saving choice; unsupported graphics retain fallback.                                  |
| NAV-001      | Confirmed defect                            | `src/lib/topic-navigation.ts:43`                 | String query concatenation and atlas serialization lost learning context. URL-based internal links preserve queries/anchors, validate topic/geometry and whitelist actual lesson return paths.                   |
| PRACTICE-001 | Confirmed product defect                    | `src/lib/anatomy-practice.ts:122`                | Fresh mounts reused initial ordering; new attempt identity/seed is separate from reproducible generation. Same-session restart and new mixed practice are distinct.                                              |
| PRACTICE-002 | Confirmed reporting defect                  | `src/lib/anatomy-practice.ts:490`                | Mixed-format retries obscured what the first answer assessed. Separate format/hint/prior-feedback results and missed review preserve the original visual miss.                                                   |
| GUEST-001    | Implemented design opportunity              | `src/lib/guest-learning.ts:72`                   | Opt-in bounded versioned storage with strict envelope and feature codecs; malformed/unknown versions are preserved until explicitly reset, failures leave free education available.                              |
| GUEST-002    | Defect caught during review                 | `src/components/learning/guest-learning.tsx:204` | Ordinary completion could have replaced unknown-version browser data. Enable now only creates an absent document; labeled Start fresh is separate. Regression preserves old bytes.                               |
| CASE-001     | Confirmed educational defect                | `src/content/simulation-cases.ts:113`            | Opening revealed the cause. Learner observations now precede revealed findings; passive/constant-flow assumptions explicit. Wrong/retry observation mismatch caught and fixed without invented patient outcomes. |
| MODEL-001    | New implementation, clinical review pending | `src/lib/respiratory-mechanics.ts:134`           | Pure single-compartment equation/units/sampling separate from UI. Independently worked arithmetic, directionality, phase switches and invalid inputs tested; no clinical approval.                               |

Verification: 404 tests/33 files; 260 generated pages; 67 isolated SQL-backed account checks; 252 public checks; format/lint/types/audit pass. Review also found the initial browser-saving bundle pulled in classic Zod; the installed Mini API preserved strict validation while reducing measured homepage first-load JS from 142 to 134 kB in this implementation. This is a build metric, not real-user CWV.

Hosted Vercel/Supabase access remains blocked. No production, billing, auth-system or schema change. Anatomy geometry/content approval unchanged. Updated hashes/ranges in TRANSFORMATION_SOURCE_COVERAGE.tsv distinguish full, changed-responsibility and outstanding review.

---

# Free-launch follow-up — November 30, 2026

At source 85cf171, all shipped public content was already free; the real remaining
payment gate was CE create/edit. Removed that condition and preserved authentication,
owner scope, feature readiness, rate limits, strict validation and optimistic revisions.
New checkout and new enrollment uploads now return 410 without account/provider work.
Public-route testing identified that middleware initially intercepted these endpoints
with 503; exact-path exceptions fix the response while private APIs stay protected.

Removed obsolete public subscription offers, checkout UI and account/billing lookups
from learning routes. Stable URLs, clinical review/noindex and retained Stripe/customer
records remain. Exact empty registration placeholders no longer imply paid membership.
Historical plan reconciliation and private cancellation portal remain unchanged in scope.

Executed: 343 tests/29 files, 67 isolated SQL-backed account checks, 251 public checks,
format/lint/types/build, dependency audit 0. Guest markup is tested with synthetic premium
metadata and throwing account/store mocks; free-account CE create/edit/export/delete
and cross-user edit/delete rejection are tested through real local SQL/HTTP.
Coverage is focused, not a new claim of exhaustive full-source security certification.

---

# Integrated atlas and practice review — November 30, 2026

Main `86b5e2f` and open PR #10–14 exact heads/CI were reconciled before editing.
`release/atlas-learning-experience` starts from the complete integrated head
`c94c41a97329e423115f2dab420ad3c2775b00a5`, preserving previous implementations.
The existing stacked PRs have not been merged, closed or retargeted.

| Priority / confirmed finding          | Correction and files                                                                                                                                                                           | Evidence and limits                                                                                                                                                                                                                                                                       |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1 atlas entry friction               | `atlas/page.tsx`, `atlas-loader.tsx`, `atlas-location.ts`: direct workspace and automatic initialization, with explicit data-saving/lightweight exceptions; validated mode/tour/structure URLs | Direct URL and preference tests; existing routes preserved. Local IAB automatic initialization and 74-structure rendering passed; other browsers untested                                                                                                                                 |
| P1 disconnected anatomy records       | `atlas/[id]/page.tsx`, `atlas-records.tsx`, search: direct model actions target the shared workspace                                                                                           | Validated IDs use actual manifest geometry; no new or missing mesh fabricated                                                                                                                                                                                                             |
| P1 prototype identification activity  | `anatomy-practice.ts`, content and component: deterministic finite sessions, five question types, explicit fresh mesh selection, selected feedback, retry and summary                          | 19 focused tests; model reachability, hidden-layer reveal, duplicate/invalid IDs, initial default selection, first-response history, no-index and text alternatives. Local real mesh picking, concealed labels, full session and fallback were exercised; device coverage remains limited |
| P1 timer drift                        | `practice-timer.ts`, `exam-runner.tsx`: deadline-based remaining time, visibility/pageshow/focus refresh and guarded expiration                                                                | Focused delayed-callback/expiration tests; no claim that callbacks execute while the browser is suspended                                                                                                                                                                                 |
| P1 distractor explanation mismatch    | `question-feedback.ts`: map legacy rationale arrays that omit the answer key to the actual selected option                                                                                     | Regression tests cover answer-key position and invalid/correct-choice requests                                                                                                                                                                                                            |
| P2 misleading saved-view scope        | `atlas-selections.ts`, viewer: in-app save form, explicit selection/layer wording, bounded known IDs/layers and storage failures                                                               | Parser tests preserve the existing browser format. Camera/display-state persistence is not claimed                                                                                                                                                                                        |
| P2 product clarity                    | Home, path preview, topic paths, student/practice entrypoints and simulation wording: concrete actions replace vague slogans and implementation terminology                                    | Rendered verification is separate from source correctness. No new clinical approval or anatomy coverage claim                                                                                                                                                                             |
| P0 hosted account readiness unchanged | Public feature/configuration boundary preserved; PR #14 controls retained                                                                                                                      | Exact Vercel project lookup remains connector 404 under `anlos`; dedicated Supabase lookup permission-blocked. No substitute database, production migration or flag bypass                                                                                                                |

Coverage remains incremental. The new practice engine/content/component, tests and
editorial registration were read in full during implementation. Other touched modules
were reviewed around changed responsibilities; this does not certify every route,
stylesheet, database function or source line. Existing historical manifests remain
evidence of their recorded revisions only. TRANSFORMATION_SOURCE_COVERAGE.tsv updates
the new focused files with current hashes and ranges; do not infer exhaustive semantic
review from automated inventory totals or a passing build.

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

Local interaction/failure tests are recorded in LIVE_SITE_CRASH_TEST.md. One concrete
rendered regression, mobile sticky controls covering the start button, was corrected
by removing the overlay. No new dependency, schema, paid service or live billing.

Outstanding: complete hosted account/recovery/backup evidence; qualified review of
clinical drafts; real-browser/device/accessibility/performance coverage; broader
reviewed question content and longitudinal study history. Source-backed practice
material does not establish clinical validation or comprehensive NBRC preparation.

---

# Historical account security implementation review — November 30, 2026

Baseline: all open PRs #10–13 inspected; main 86b5e2f unchanged. PR #13 exact-head
119bc7f CI passed. New branch `codex/account-security-controls`, code `73ebd68`.

| Priority / confirmed finding | Source / correction                                                                                                                                                                                                                              | Evidence                                                                                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1 missing security controls | No password-change or revoke-all route existed. New `src/lib/account-security.ts`, `src/app/api/account/security/route.ts`, `src/server/store.ts:242` and `src/server/record-store.ts:145` implement token-bound, reauthenticated atomic updates | Strict identity-injection rejection, wrong password, MFA missing/replay, session expiry/pending/revoked, throttling, preservation of other users/data, SQL reconnect and competing changes |
| P1 false logout success      | Prior `sign-out-button.tsx` redirected after every fetch response, including 503. Lines 21–35 now require explicit acknowledgement and show retryable failure                                                                                    | Controlled local proxy 503 stays on /account with error; ordinary success goes home; malformed-200 client test                                                                             |
| P2 account usability         | `src/app/account/page.tsx` had no authenticated self-service security controls and unavailable entrypoint could lead back to disabled sign-in                                                                                                    | Named native forms, consequences, focusable alerts, phone layout, configured/unavailable render tests and browser flows                                                                    |
| P2 ambiguous error           | First draft showed interruption warning even for rejected credentials                                                                                                                                                                            | `security-controls.tsx` now distinguishes unknown outcomes from 401 and explicit rejection; browser wrong-password retest                                                                  |
| P0 operational unchanged     | Read-only public /api/features still returns accounts=false                                                                                                                                                                                      | No flag bypass. Prior exact-project Supabase/Vercel access denials remain external blockers, not newly verified provider health                                                            |

Review is incremental, not exhaustive. Coverage manifest records current hashes and
ranges of the touched modules. Store/record-store and other large modules are sampled;
no whole-repository security certification. Existing schema, custom authentication,
password policy, billing and clinical-publication gates are preserved. Outstanding:
email verification/recovery, MFA recovery, complete export/deletion/retention and
actual hosted backups/logs/persistence. This milestone does not solve those by adding a form.

Validation: 274 tests / 24 files; 67 isolated account HTTP and 241 public checks;
format/lint/types/build/audit. Browser evidence and known test limitations below in
LIVE_SITE_CRASH_TEST.md. No production mutation or simulated production attack.

---

# ABG implementation review — November 30, 2026

Baseline: clean fetched main 86b5e2f; all open PRs #10/11/12 inspected. Exact heads
8aa2650/c192b4a/553fff6 have successful CI. New branch
`codex/abg-reasoning-laboratory` starts from PR #12's 553fff6 integration, preserving
its eight-file editorial redesign and upstream work. No PR merged or production released.

| Priority / finding        | Evidence and location                                                                                              | Correction / status                                                                                                                                                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1 ABG coherence          | Prior acid-base.ts validated broad numeric bounds but did not compute the relation between pH, CO2 and bicarbonate | Separate validation, consistency, classification and compensation; pause labeling on educational discrepancy, preserve values and explain source/timing/rounding. 7.40/60/12 now shows implied 6.924 rather than a vague mixed/compensated label |
| P1 teaching depth         | Existing ABG lesson had three short teaching paragraphs and one check                                              | Canonical lesson v2 with ratio/physiology, worked compensation comparison, structured blocks and two targeted checks; four-case/16-decision lab. Not an eight-lesson completed curriculum                                                        |
| P1 learning continuity    | No free guided/independent ABG workspace existed                                                                   | Explicit state transitions, answer-specific feedback, revision, complete review/restart and temporary-work disclosure. Links from home topic preview/path/lesson/search/calculator                                                               |
| P2 result clarity         | Calculator displayed entered pH beneath “Calculated result”                                                        | Acid-base output now leads with “Educational interpretation” and reconciliation/limits; numeric calculators retain values/units                                                                                                                  |
| P2 navigation             | New route inherited fallback header “My learning” during browser QA                                                | Exact ABG laboratory header; no generic account destination                                                                                                                                                                                      |
| P0 operational, unchanged | GET /api/features false; exact Supabase permission denial; exact Vercel connector 404 with slug and team ID        | No readiness bypass or substitute project. Current hosted configuration/health/backups unknown. Local 51 account HTTP checks pass, not hosted certification                                                                                      |

Clinical source checking is recorded in ABG_CLINICAL_REVIEW_PACKET.md; Merck pages
were retrieved, Kidney360 metadata/indexed passages checked with full-text retrieval
blocked. No real reviewer or approval. New lab is included in the same editorial
inventory/sitemap eligibility pipeline; all affected clinical resources stay noindex.

Review coverage is incremental. TRANSFORMATION_SOURCE_COVERAGE.tsv records exact
hashes/ranges for this pass: 23 fully examined, 6 sampled, 268 inventory entries; old coverage is explicitly historical. New code and the
complete acid-base engine were examined; account configuration/runtime/session/http
were read, while large store/viewer and PR #12 source coverage remain sampled or
outstanding. This is not a completed semantic review of 27,000 lines or a full security audit.
No evidence justifies a new auth architecture or production availability claim.

Verification: 254 tests / 23 files, 51 isolated account HTTP, 240 public-route checks,
format/lint/types/build and production dependency audit. New topic-kind integration
initially failed the existing canonical-resource test because its fixture resolver
had no lab branch; the resolver was extended with unchanged existence/free/title
assertions. No assertion was weakened. Browser findings and limitations are in
LIVE_SITE_CRASH_TEST.md. No production-load, CWV or 100k-MAU evidence is claimed.

Remaining high-value work: qualified review of this packet, complete account
verification/recovery/export/deletion plus dedicated hosted recovery evidence,
longitudinal attempt persistence, reviewed alkalosis/advanced cases, atlas geometry
and cross-browser/performance research. CSP/proxy trust were inspected but not changed
without hosted observation; a header assumption is not reported as a proven exploit.

---

# Usability repair review — 2026-11-30

Working branch: `codex/learning-feedback-repairs`; code commit `06f27e4`.
PR #10 was verified open at 8aa2650 with successful CI before editing. Its exact
28-file diff and existing relevant implementations were inspected; this follow-up
preserves all three commits and stacks on that branch. Main remains 86b5e2f.

| Issue          | Source and root cause                                                                                                                                             | Implemented correction                                                                                                                                                                                        | Verification                                                                                                                                                                  |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LL-001 P1      | calculator-form.tsx previously kept output independently from edited values. Live 180→170 cm reproduced stale 75.12 kg.                                           | calculator-session.ts reducer atomically invalidates all input edits; shared blank/nonnumeric validation precedes unchanged formula/range logic. Result/status includes units and reasoning.                  | Reducer tests across every declared input, PBW 75.12→66.02, sex, empty/NaN/range cases; browser Enter, errors and invalidation.                                               |
| LL-002 P1      | lesson-check.tsx had only a shared explanation and retry did not restore focus.                                                                                   | Shared backward-compatible question type; selected-choice rationale, reasoning, objective/version/link metadata; focused retry and live status. Two oxygen arithmetic checks enriched; lesson v3 stays draft. | Unit selected-distractor/legacy/invalid choice tests; browser wrong/correct/keyboard/unanswered/retry.                                                                        |
| LL-003 P1      | simulation-runner.tsx lacked restart and review staging; domain log omitted action label/step and accepted a different scenario's snapshot.                       | Review → feedback → explicit continuation, progress, contextual values, complete history, revisit summary, restart/library links and focus. Reject mismatched/invalid progress.                               | All three authored cases tested through wrong/correct/completion/restart; browser completion and keyboard/mobile feedback. No new physiological model or clinical validation. |
| LL-006 P1      | search.ts used substring matches and had no explicit-topic ranking tier.                                                                                          | Word-boundary matching, curated phrase/subscript normalization, canonical topic metadata before incidental prose; retain existing type filters.                                                               | All requested queries; actual ABG top five are lesson/path/case/calculator/question before general articles; browser filter to real calculator.                               |
| LL-007 partial | Public account flag false; provider access denied. Unavailable sign-in and sign-up linked to one another. Lesson checks did not explain their transient lifetime. | Remove unavailable form loop, keep free-library routes; explicit page-only practice disclosure. No readiness bypass or storage migration.                                                                     | Guest/configured render tests, 51 local account HTTP checks. Hosted recovery/persistence remains blocked.                                                                     |
| LL-009 P2      | README claimed schema not applied, ROADMAP pointed to abandoned migration, implementation/readiness headers described PR #9 as unmerged.                          | Current readiness section is authoritative; mark old snapshots historical; correct active schema and pending migration 003.                                                                                   | Source comparison with current git/PR/provider evidence; no production schema mutation.                                                                                       |
| P2 additional  | learn/page.tsx omitted professional_premium from its label conditional.                                                                                           | Show Professional Plus using existing plan definitions.                                                                                                                                                       | Render all four entitlements with empty real-data states.                                                                                                                     |

No authentication, authorization, billing entitlement or schema implementation changed.
No new clinical sources, reviewers or approvals were invented. Added feedback explains
arithmetic already present; all clinical review gates remain. Simulation distinctions
remain the existing authored fit/non-fit model; richer clinically reviewed outcome
categories, new cases and source-specific clinical validation are still outstanding.

Follow-up review: 33 files fully examined, 5 sampled, 260 inventoried including prior coverage.
Coverage: TRANSFORMATION_SOURCE_COVERAGE.tsv carries exact current hashes and line
ranges for this incremental review and preserves prior review attribution. This is
not an exhaustive whole-repository review. Unexamined large store/atlas/study modules
remain explicitly outstanding or sampled; do not infer full security assurance.

Next coherent milestones: source-verified ABG curriculum/lab; asthma/COPD visual
teaching templates; atlas educational expansion. Exact-project hosted recovery and
backup verification require restored provider access. These are not completed here.

---

# Transformation source review — 2026-11-30

Baseline: main 86b5e2fd100e51296a70c0833082ba1b7ae5bfd4, unchanged after fetch.
Branch: codex/signature-learning-experience. No production mutation or release.

This is a targeted implementation milestone, not an exhaustive completed audit.
TRANSFORMATION_SOURCE_COVERAGE.tsv records exact hashes, line counts and full/sampled/outstanding coverage for this pass. Earlier SOURCE_INVENTORY.tsv and PROFESSIONAL_LEARNING_SOURCE_REVIEW.tsv retain their historical coverage; they are not proof of current inspection.

| Priority     | Confirmed finding and location                                                                                                                                                                       | Resolution / evidence                                                                                                                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P0 external  | Production /api/features returns accounts=false. src/lib/account-configuration.ts:3 requires DATABASE_URL, SESSION_SECRET and APP_ENCRYPTION_KEY; runtime-store.ts:82 uses this readiness condition. | Supabase get_project(ajbwbvbvuskouiftvhzc) still permission denied. Which production variable is absent/malformed cannot be determined from the public boolean. No bypass or substitute DB. Existing 51 isolated account HTTP checks pass. |
| P1           | atlas-viewer.ts baseline:283 uses a GLTF request without timeout/cancellation; error handling offers only refresh.                                                                                   | atlas-loading.ts bounds the download at 45 seconds and aborts on scene disposal; atlas-loader.ts remounts a clean viewer for retry. Local HTTP 503 fixture and successful retry exercised.                                                 |
| P1           | atlas-viewer.ts baseline:330 reports ready before its first render.                                                                                                                                  | Visibility and first render now precede readiness. Context-loss stops scheduled work and offers retry. Real context-loss injection remains untested.                                                                                       |
| P1 usability | Homepage had no model preview or in-place view of a learning sequence.                                                                                                                               | Real licensed model preview; three audience links; PathPreview consumes server-resolved existing paths with direct context-preserving resource links. No extra content database.                                                           |
| P1 teaching  | Oxygen lesson had one check, no explicit prerequisites, no experiment. curriculum.ts oxygen-content-and-delivery.                                                                                    | Version 2 adds prerequisites, explicit quantity distinctions, two checks, takeaways and keyboard-operable bounded arithmetic using existing calculator functions. Review/noindex retained.                                                 |
| P2           | diagrams.tsx baseline:129 references nonexistent SVG marker #arrow; return arrow had no head.                                                                                                        | Explicit arrowhead polygons in both directions; no ID collisions or invented anatomy.                                                                                                                                                      |
| P2 safety    | scripts/smoke-public.mjs accepts arbitrary origins but sends a POST write-rejection probe.                                                                                                           | Reject non-loopback targets before reading build data or sending requests; rejection checked with production URL without network access.                                                                                                   |
| P2 clarity   | site-chrome.tsx pricing breadcrumb named only Student Plus.                                                                                                                                          | Names memberships consistently with both annual plans.                                                                                                                                                                                     |

No new dependency, schema, authorization, entitlement, billing-mode or clinical-publication change. Tests: 171 unit/integration, 51 isolated account HTTP, 239 local public checks; lint/types/build/format and production dependency audit pass. Current lockfile resolves Next.js 15.5.29; build emits 255 static pages. npm reports ESLint 9 end-of-support; upgrading remains a separate compatibility change.

Unresolved: hosted auth/recovery/backups, full source/security coverage, remaining course depth, certified clinical review, persistent assessment history, actual Stripe lifecycle, cross-browser graphics and representative performance. Existing authentication architecture preserved. See PRODUCTION_READINESS.md and LIVE_SITE_CRASH_TEST.md.
