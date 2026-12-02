# Current release manifest and production readiness

## Production-readiness candidate — 2026-12-02

The starting point was `1379d254dc2566bbf7f544ca7cba5e196829edf3` on `itspresdavis/lunglearn.com`. The candidate is on `codex/production-readiness-2026-12-02`. **Disposition: ready for isolated testing and qualified clinical review.** Production release remains gated on clinical approval, hosted dependency and rollback verification, and remaining audit work.

### Changes and evidence

| Area | Finding and change | Verification and outstanding work |
| --- | --- | --- |
| Calculators | The A–a gradient rounded its intermediate PAO₂. Several calculators accepted incomplete selections or could report misleading results at numerical limits. The candidate validates raw input, makes required selections and cylinder reserve explicit, and rounds after final arithmetic. Editing or resetting clears prior results. | [Calculator verification](CALCULATOR_VERIFICATION.md) records examples, exact arithmetic, source scope and results. Qualified clinical review is pending. |
| ABG and respiratory mechanics | The Winter’s formula comparison could use a rounded boundary. It now compares against full-precision limits. Guided and independent ABG practice show a completion summary and let learners revisit missed samples. | [ABG review packet](ABG_CLINICAL_REVIEW_PACKET.md) records the source check and browser flows. The current ventilation lab still models one passive breath from equilibrium. Its default 500 mL case yields 20 cm H₂O peak pressure, 0.5 s time constant and about 0.168 mL above equilibrium at end expiration under its stated assumptions. The proposed consecutive-breath model remains outside this candidate. |
| Practice and review | A delayed timer allowed an answer after the deadline. The runner now checks the deadline during interaction. Account save feedback requires an explicit server acknowledgement. | Real Chromium timing and simulated-response regressions compare baseline and candidate. Guest retries retain free access. The question bank and its clinical answer key still need independent claim-by-claim review. |
| Homepage, navigation and search | Long uninterrupted queries could widen a 320 px screen to 2,457 px. The candidate wraps these queries, improves keyboard navigation around the drawer and search results, and adds direct homepage links to educators and continuing education. | Multi-width Chromium and automated accessibility checks are scoped to tested views. Full assistive technology and physical-device testing remain outstanding. |
| Atlas | Context or model-load failures could retain a canvas and GPU allocations. Retrying reset the structure selection. Failure now tears down rendering resources, retry keeps the selected structure, and circulation controls expose the names shown on screen. | Chromium exercises working 3D, context loss, failed model download, retry and text fallback. Clinical review of anatomical identities and relationships remains open. |
| Patient and disease resources | Archived or otherwise non-readable records could still be found via direct URLs and some public listings. Those views now respect the editorial status while preserving the editorial inventory. Clinical publication also requires a valid source URL and a consistent, effective publication date. | Editorial regression suite covers direct links, metadata, public listings and private inventory. A new build is required for prerendered data. Provider cache invalidation and platform-wide withdrawal remain open. |
| Accounts | Registration could create an account and then fail to start its session if the separate sign-in throttle was exhausted. Registration and the initial session now complete in a single persistence operation. Auth forms provide pending feedback and navigate with the confirmed session. Repeated sign-in destinations fall back to the learning workspace. | Isolated SQL/API regression covers registration with the ordinary sign-in throttle active. Supabase project access was denied, so hosted account operation and database recovery remain unverified. |
| Other public and professional routes | Free lessons, topic paths, school and career information, references, pharmacology, simulated cases, educator resources, guest learning and the CEU finder were covered by existing regression tests or public-route checks. | Route availability and automated checks are the current evidence for these areas. Detailed functional, clinical, mobile and accessibility review remains open. The continuing education organizer, correction intake, and hosted accounts are unavailable in the tested configuration. The video catalog remains empty. |

### Existing PR reconciliation

| PR | Decision |
| --- | --- |
| [#11](https://github.com/itspresdavis/lunglearn.com/pull/11), [#12](https://github.com/itspresdavis/lunglearn.com/pull/12), [#13](https://github.com/itspresdavis/lunglearn.com/pull/13), [#14](https://github.com/itspresdavis/lunglearn.com/pull/14) | All four heads are ancestors of the baseline. Their open, stacked PRs contain no changes to integrate relative to this baseline. |
| [#17](https://github.com/itspresdavis/lunglearn.com/pull/17) | Current main already includes the 2027 guide and outline counts. The official NBRC PDF resolved successfully. The branch conflicts with main and still contains separate authored clinical questions and calculator changes. Those require independent reconciliation and review. |
| [#31](https://github.com/itspresdavis/lunglearn.com/pull/31) | The proposed gated embed infrastructure ships zero reviewed video records. [Video source register](VIDEO_SOURCE_REGISTER.md) records the outstanding source and activation checks. |
| [#32](https://github.com/itspresdavis/lunglearn.com/pull/32) | Reconciled selected calculator changes against the current implementation and added independent regressions. Consecutive-breath simulation and associated curriculum edits remain separate. |

### Verification

Cloud Linux x64, Node 22.23.5, npm 11.19.1, Next.js 15.5.29, React 19.3.1,
TypeScript 6.0.3 and Chromium 156.0.8078.79. The baseline install used the
environment’s initial Node 24.22.3. Baseline execution and the candidate clean
install and checks used Node 22 as in CI.

| Command or check | Baseline | Candidate |
| --- | --- | --- |
| `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck` | All pass | All pass |
| `npm test` (candidate used `--maxWorkers=2`) | 662 tests in 73 files | 716 tests in 74 files |
| `npm run build` | Pass, 277 generated pages | Pass, 277 generated pages |
| `npm run test:public` against local production build | 275 pass | 275 pass |
| `npm run test:accounts` with isolated PGlite | 67 pass | 67 pass |
| `npm audit --omit=dev --audit-level=high` | Zero reported vulnerabilities | Zero reported vulnerabilities |
| `node scripts/verify-local-recovery.mjs` | No dedicated drill | Pass, synthetic export and restore |
| `npm run test:browser` | Chromium reproduced late-answer and incomplete save feedback issues. | Three loopback workflows pass. |

An intermediate run overlapped ongoing edits and hit an outdated sign-in helper
in one test. An initial formatting check caught calculator source formatting.
The completed candidate was checked again after both issues were resolved.

Broad Chromium sampling exercised 11 public views each at 320, 390, 768 and
1440 px. The baseline had two axe accessible-name violations in atlas text mode,
both corrected on the candidate. The initial search revision also introduced a
label mismatch for result cards. Removing the override restored the visible card
text to their accessible names. Coverage includes selected axe checks and keyboard
testing. It does not establish WCAG conformance or cover physical devices,
Safari, Firefox or a screen reader.

Baseline and integrated candidate build output report 103 kB of shared first-load
JavaScript and 135 kB for the homepage. The ABG route rose from 109 to 110 kB
with the new review workflow. In a three-load on-box Chromium sample, the
homepage transferred a median 141,337 and 141,383 encoded script bytes,
respectively. Loopback load times varied with concurrent work. These
samples do not establish real-user Core Web Vitals, sustained GPU memory
behavior, hosting capacity or production cost.

### Deployment and remaining gates

Read-only production probes returned HTTP 200 on 12 routes and reported `accounts: false`. Chromium confirmed the current homepage title and canonical URL and captured a 390 px reference image. GitHub recorded successful baseline CI and a successful Vercel deployment status for the baseline commit. The authenticated Vercel connector returned project-not-found for the team/project named in that status, and Supabase denied access to the dedicated project. Production environment configuration, runtime monitoring, deployment promotion and an isolated hosted restore test remain unverified. An independent PGlite drill created and restored a 4,465,053-byte synthetic backup, recovered all three fixture records and schema versions 2 and 3, checked the row-level security setting and verified transaction rollback after a duplicate write. The observed export and restore times were 0.9 s and 1.3 s in the last run on this machine. Hosted recovery-time and recovery-point objectives remain unmeasured. The candidate introduces no migrations or runtime dependencies. Playwright Core 1.65.2 is pinned as a development dependency for the browser smoke tests. Public education remains free, checkout remains closed, and ads are disabled. No clinical approval is recorded for the changed clinical material.

[Source inventory](SOURCE_INVENTORY.tsv) lists 401 candidate files with digests, excluding the inventory itself. The ledger records 56 files with targeted changes or verification, plus four current audit evidence files. The other entries carry earlier matching-digest evidence or inventory-only coverage. This milestone does not classify any remaining files as newly audited line by line. A complete line-by-line audit, whole-platform clinical claim counts and qualified review are still pending. The existing branch and deployment remain the rollback reference. After any future approved rollout, revert the candidate changes or redeploy a provider-verified prior release. There is no schema rollback for this candidate.

---

## Public launch trust candidate

2026-12-01. Baseline main `dafce89fb7943f22022870626a06ba0c09dd40e1`.
Verify the PR head, CI and actual deployment before treating this candidate as
live. No hosted database, environment variable, ad setting or billing record was
changed by this work.

- **Public education: partial; launch blocked for correction intake.** Free
  resources remain available without an account. The correction form now
  validates internal paths, strips query and fragment data, avoids duplicate
  submissions and requires an explicit acknowledgement. Production reporting
  is still disabled; no monitored fallback address or operational review
  service has been verified. Search and curated paths suppress archived or
  draft records on rebuilding, but direct URLs, other recommendations and CDN
  caches are not yet a complete emergency withdrawal mechanism.
- **Clinical review: awaiting human approval.** The approval gate now requires
  `reviewedVersion` to match the content `version`. A manual version increment
  remains necessary; this is not an automatic or cryptographic content-change
  detector. An inventory of publication records found 122 clinical education,
  35 anatomy identity and 26 formula records in `clinical_review_required`,
  with zero of those records indexable. Eighteen published career-fact records
  were indexable. These are inventory records, not a count of pages proven
  publication-ready or reviewed.
- **Accounts: disabled, hosted health unverified.** `ACCOUNTS_ENABLED` must be
  exactly `true` as well as having valid configuration before production
  accounts appear available. This is a release switch, not a health check.
  Signed test Stripe webhook and authorized retention endpoints remain governed
  by their own existing controls and require database configuration. Before
  enabling accounts, verify the dedicated project, complete account lifecycle,
  cross-user isolation, actual hosted persistence, monitoring and backup restore.
  On this pass the Supabase connector denied permission for dedicated project
  `ajbwbvbvuskouiftvhzc`; the Vercel connector returned project-not-found for
  `anlos/lunglearn.com`. These are access limitations, not proof of an outage.
  The owner must grant the appropriate read access to those exact projects, or
  provide the relevant non-secret configuration and recovery evidence through
  an authorized review. Do not use another organization's database.
- **AdSense: not ready; ads disabled.** The new policy module is not connected
  to a script or ad loader and has no approved paths. It is not a CMP, runtime
  kill switch, network-isolation proof or evidence of Google approval. Obtain an
  actual publisher ID and ownership-verification instructions from the owner's
  dashboard, then independently complete privacy/consent, route-isolation,
  manual placement and network testing before any approved ad delivery. No
  fabricated ads.txt or publisher identifier was added.
- **Privacy:** search API responses are `private, no-store`, and the privacy
  page now describes URL search terms, server-side tutor requests, separate
  browser preferences and the one-use bearer nature of legacy file links.
  Provider-side logging and compliance have not been certified.
- **Verification:** clean install, formatting, lint, typecheck, 615 tests in
  63 files, 273 generated pages, 67 isolated account HTTP checks, 271 local
  public-route checks and a production dependency audit reporting no known
  vulnerabilities. At 390px the reporting-unavailable and privacy views had no
  observed horizontal overflow or browser warnings. Physical devices, other
  browsers, assistive technologies and field Core Web Vitals were not tested.
- **Release and rollback:** The new account switch must remain disabled in
  production until readiness is established. Confirm the real deployment and
  environment metadata before release; reverting this change removes the extra
  switch, so ensure account configuration remains disabled if rolling back.
  Rollback target is `dafce89fb7943f22022870626a06ba0c09dd40e1`; no schema
  rollback is required.

## Historical cardiopulmonary learning candidate

Cardiopulmonary learning candidate, 2026-12-01, based on main
`a5d7099e333df87830c6a7b8a1b9f00d6202039c`. Verify the PR head, CI,
preview and production deployment before treating this candidate as live.

- Adds five original free circulation and hemodynamics questions, a connected
  study path and post-session explanations for the incorrect choices. The
  existing 12-item form retains its original question IDs. The new material is
  a draft awaiting qualified clinical review and remains noindex; citations
  and automated checks are not clinical approval or NBRC endorsement.
- Withholds a metabolic-alkalosis compensation estimate when its unrounded
  upper coefficient estimate exceeds the tool's conservative teaching display
  limit. The limit is not a diagnostic threshold. The acid-base calculator's
  editorial version and correction history are updated; review remains pending.
- The candidate adds no migrations, billing changes, provider configuration or
  new storage schema. Guest education remains free. Hosted account operation,
  correction intake and database restoration remain unverified or unavailable.
- Local verification: clean install, formatting, lint, typecheck, 559 tests in
  56 files, 273 generated pages, 271 public-route checks, 67 isolated account
  HTTP checks and no production dependencies reported by the high-severity
  audit. A browser at 390px exercised the topic path and wrong-answer review;
  those views showed no horizontal overflow or browser warnings. This is not a
  full accessibility, physical-device or cross-browser assessment.
- Rollback: revert this focused release or redeploy
  `a5d7099e333df87830c6a7b8a1b9f00d6202039c`. Exact test, preview and
  production evidence belongs in the release receipt after verification.

## Historical learning-navigation candidate

Learning navigation candidate, 2026-12-01, based on main
`7571bf751a0b78322a76f24db0ac5995a11b136b`. Confirm the exact PR head and
deployment before treating these changes as live. No medical content, review
status, billing, schema or provider configuration was changed.

- The homepage now leads to a choice of study topics, gives audience paths
  greater prominence, and keeps the anatomy atlas and free practice accessible.
  The mobile drawer exposes search and audience destinations directly.
- The lesson directory accepts ABG and other existing search aliases and offers
  a whole-library search when a lesson is not found. Lesson completion shows
  the named next topic activity separately from the next course lesson. Legacy
  paid-access tags no longer cause a free topic path to fail.
- Local production build: formatting, lint, typecheck, 549 tests in 54 files,
  266 generated pages, 264 public-route checks, 67 isolated account checks and
  the high-severity production dependency audit passed. On a 390px browser view,
  the topic selector, drawer-to-search, ABG filter, no-result fallback and
  lesson-to-trachea navigation worked; no overflow was observed at 320, 390 or
  1440px on tested views. Physical devices, full assistive-technology review and
  cross-browser testing remain outstanding. See the release receipt for hosted
  verification and screenshots.
- Clinical drafts still require qualified review. Accounts and correction
  submission remain unavailable in production; local account checks do not
  establish hosted database health or backup recovery. Roll back by reverting
  this release or redeploying `7571bf751a0b78322a76f24db0ac5995a11b136b`.

## Historical exam-practice candidate

Exam-practice candidate, 2026-12-01. This is a local candidate based on main
`ff49383ccb1bfda9b6e5ab3bfa67ad17d448fa26`; verify the exact PR, CI, preview,
and deployment before treating it as live. The free-learning entry below is
historical. No migration, live billing, account activation, or provider change is
part of this candidate.

- Adds an NBRC-sourced 2027 exam-format guide, guest retry for missed or
  unanswered items, and structural question-authoring checks. It does not claim
  that LungLearn offers a complete or clinically reviewed examination.
- Excludes withdrawn questions from public routes, search, topic practice, named
  forms and new scoring. Existing historical records remain untouched. This
  safeguard has not been extended to every other clinical resource type.
- Corrects an asthma-question distractor, records a version and source, and keeps
  qualified clinical review pending and the question noindex. The guide also
  stays noindex. Neither automated checks nor cited sources constitute approval.
- Scope of source review: the exam guide, authored question paths, practice
  runner, topic/search connections, scoring boundary and associated tests were
  examined for this milestone. Whole-repository line-by-line review is not
  complete. PR #17 remains separate and its clinical changes are not merged.
- Local checks: `npm ci`, formatting, lint, typecheck, 542 tests in 52 files
  (`npm test -- --maxWorkers=2`), 266-page production build, 264 public-route
  checks, 67 isolated PGlite account HTTP checks and a production-dependency
  audit with no known vulnerabilities.
  A first test run was interrupted after timeouts under concurrent build and
  lint load; the subsequent complete, lower-concurrency run passed. A real
  390px browser check exercised the guide and missed/unanswered retry, with no
  observed horizontal overflow or console warnings in those views.
- Accounts and hosted recovery remain independently unverified; the dedicated
  Supabase connector previously denied access. Local PGlite tests are not a
  hosted database or backup-restoration test. See the canonical release receipt
  for actual test and deployment evidence.
- Safe rollback: revert this focused release or redeploy
  `ff49383ccb1bfda9b6e5ab3bfa67ad17d448fa26`. It retains free educational access;
  no database rollback is expected.

Free-learning usability candidate, 2026-12-01. This entry describes a local candidate; check the exact PR head and Vercel production deployment before claiming publication. The earlier atlas and PR15 entries below are historical records.

- Baseline: `main` at `b2e810b62386d15a7a2b2a3ad5df446ad443ee0d`; last verified Vercel production deployment `DCKRWGDwsnggNmzq9NbHsYEiuHus` on lunglearn.com. Candidate branch: `feature/free-learning-planning`.
- The candidate adds seven free, short topic sessions using the ten existing respiratory questions; separates two credential-information questions; makes educator and correction-service unavailability explicit; handles repeated correction URL parameters; and replaces obsolete subscription assumptions in the private planner. It adds no clinical questions, ad trackers, subscriptions, migrations or production configuration.
- PR #17 remains an independent **draft** at `9bed64c767d5f7579e8658c727c3e52c520ed93e`. Its clinical questions and calculation changes require the review described in that PR. It is not included in this candidate.
- Local verification: clean install; formatting, lint, typecheck, 525 tests in 46 files, production build (265 generated pages), 67 isolated PGlite account HTTP checks, 263 loopback public checks, and production/full dependency audits reporting zero vulnerabilities. The lockfile refreshes dev-only `cross-spawn` from 7.0.6 to 7.1.2 for GHSA-ghv9-86vm-4v8m; Windows exploit behavior was not independently reproduced.
- Browser verification: local production-mode educator and repeated-parameter correction states; ventilation topic answer and explanation, follow-on lesson and guest save disclosure; responsive 390px interaction and no measured horizontal overflow in that view. No physical-device, full screen-reader or cross-browser certification is claimed. Owner-authenticated preview and deployed exact SHA must still be verified.
- Dedicated Supabase `ajbwbvbvuskouiftvhzc` returned a connector permission error on 2026-12-01. Account service remains disabled in production; connectivity, roles, schema, backup restoration and clinical correction intake are not verified or operational. No unrelated database was accessed.
- If the candidate passes exact-head CI and hosted preview review, merge and verify the Vercel production Git deployment under the owner's publication instruction. For rollback, revert the focused PR or redeploy `b2e810b62386d15a7a2b2a3ad5df446ad443ee0d`; that baseline retains free access. No schema rollback is needed.

## Historical cardiopulmonary atlas release record

Cardiopulmonary atlas candidate, 2026-11-30 Eastern (2026-12-01 UTC). This historical source-readiness record predates the current candidate above. Post-publication identity/screenshots are recorded in the canonical Lung Learn Deliverables and RESUME.md.

## Current identity

- Main/production before this milestone: `c2380e9938014d43307781d875ad1a3e2b6603d1`, production deployment `6spLPpzChvVCih94YyxonUU66W4k` last verified in the preceding release.
- Implementation candidate: `9cba3a1ce8c6c4193657cc390cb248277e763675`, branch `feature/cardiopulmonary-circulation-atlas`, based on current main. Final PR head also contains review documentation; use exact-head CI and deployment source for that SHA.
- PR15 is merged. Its work is preserved. Prior PR11–14 remain historical contained heads; do not merge them separately. This is one new focused PR against main, not a new stack.
- Vercel: team anlos / project lunglearn.com / project ID prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH / domain https://lunglearn.com. Native owner Chrome access previously worked; protected preview/production identity must be checked for this exact release.
- Supabase: only dedicated ajbwbvbvuskouiftvhzc; previous connector permission denial remains unresolved, no provider-health claim or unrelated DB access this atlas milestone.
- No migrations, new configuration, dependencies, services, billing activation, customer-record operations or geometry replacement.

## Readiness matrix

| Area | Implemented/local evidence | Hosted/clinical limit |
|---|---|---|
| Atlas anatomy |74unchanged meshes;14expanded cardiovascular v2records, heart/coronary presets and filter |Partial male thorax; no new lung/valve/capillary/female geometry |
| Circulation teaching |2 valid URL-driven tours;8-stage original circuit schematic; parallel vessels and unmodeled gaps |Qualified clinical approval pending; noindex preserved |
| Hemodynamics |CO/PVR/SVR,3 fictional comparisons, units, range errors, concise accessible announcements |Mean-value arithmetic only; no diagnostic thresholds, treatment or patient-response prediction |
| State/recovery |Direct focus reveals targets and resets obstructing transforms even for same selection, without renderer remount; lightweight lesson access |No new cross-browser/GPU-memory/CWV certification; earlier recovery evidence remains historical |
| Free access/privacy |All education remains free. New checkout and enrollment uploads closed; no clinical entries persisted |Historical billing/customer rights unchanged; accounts still separately gated |
| Verification |495 tests / 41 files; npm ci/format/lint/types/build260 pages;67 isolated SQL-backed HTTP account checks;257 public checks; production audit0 |Local PGlite is not hosted PostgreSQL, backups or account readiness. Exact preview/production receipt required before claiming deployed |

Local browser: actual74-structure render, parallel artery selection at one tour step, real vein selection from diagram, lightweight reload/chamber tour, same-RV depth0→4 recovery with one canvas, cardiovascular directory14 records, resistance2 → 4 → 2 comparisons, invalid inputs hiding outputs, mobile controls,8 viewport overflow checks. Warning/error captures empty. Physical Safari/Firefox/mobile devices/full screen reader conformance and actual user clinical effectiveness remain unverified.

## Release and rollback

Push this reviewed candidate, require exact-head CI plus Vercel ready, inspect the owner-authenticated preview identity and exercise its actual atlas/teaching controls. Preserve Deployment Protection. Under the existing publication authorization, merge only this focused PR, then verify the actual production source/domain and read-only interactions. Do not substitute preview build identity for the production Git build. No account, billing or DB activation is part of this release.

Rollback UI/content to `c2380e9938014d43307781d875ad1a3e2b6603d1` using production configuration, or revert this PR. It retains the all-free policy. No schema rollback, customer restore or session resurrection. Do not use86b5e2f as an equivalent fallback because it restores old paid-offer code.

Clinical-review packet and claim/source matrix: ATLAS_TECHNICAL_REVIEW.md. Exact changed file hashes/partial coverage: TRANSFORMATION_SOURCE_COVERAGE.tsv. Browser limitations: LIVE_SITE_CRASH_TEST.md. Canonical release receipt is the post-publication record, not a claim that blocked accounts are healthy.

## Historical PR15 readiness report (superseded identity)

# Current release manifest and production readiness

Pre-release verification updated 2026-11-30 Eastern (2026-12-01 UTC). This document describes the reviewed candidate and release gates, not a live deployment monitor. Check [PR15](https://github.com/itspresdavis/lunglearn.com/pull/15) and the Vercel deployment source for the exact current head and deployment. Final publication evidence is retained in the canonical Lung Learn Deliverables directory and RESUME.md.

## Identity and integration

- Repository: itspresdavis/lunglearn.com. Main before this release:86b5e2fd100e51296a70c0833082ba1b7ae5bfd4.
- One candidate branch:release/atlas-learning-experience /PR15. This polish milestone builds on bfb0705d59a8fa10f03cddf676d7c762319ac35f, retaining all prior PR10–14 work and free-launch policy. No duplicate PR stack.
- Native Chrome owner access recovered this pass. The actual anlos/lunglearn.com dashboard identifies production deployment FjDbGghyQST5jf9L6jmgMc1qF1oX at86b5e2f; branch preview opens in that signed-in session. Connector lookup remains unavailable; this is separate from browser access and site health.
- Vercel project:prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH /team anlos /domain lunglearn.com.
- Preview alias:https://lunglearncom-git-release-atlas-learning-experience-anlos.vercel.app. Do not weaken deployment protection. Require the dashboard's exact final-head source and interactions before release.
- Dedicated database:ajbwbvbvuskouiftvhzc. Connector permission remained denied on the last direct check; no unrelated project queried or substituted.
- No new migrations, variables, services, dependencies, paid purchases or clinical geometry in this milestone.

## Readiness matrix

| Area               | Implemented/local evidence                                                                                                                                                           | Remaining limit                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Free access        | All education free; historical premium metadata does not gate public education. New checkout and enrollment uploads410 even without accounts                                         | Preserve historical customer agreements, reconciliation and private billing portal                                                                                         |
| Student continuity | Actual first lesson/course outline; opt-in browser reading marks and canonical next lesson; empty controls collapsed                                                                 | Browser-local,40-lesson bound; reading marks are not mastery or cloud sync                                                                                                 |
| Navigation/search  | Reachable result pages, preserved query/type, explicit3D actions; clear section/breadcrumb state; mobile focus/inert lifecycle                                                       | Physical devices and full screen-reader evaluation remain outstanding                                                                                                      |
| Atlas/practice     | 74 modeled structures,15 original versioned items; mode/source/record URLs; reversible setup with retained real selection; missed-first per-format answer review and guided controls | Partial male geometry; no lung surfaces, pleura, alveolar/female meshes fabricated                                                                                         |
| Mechanics/ABG      | Existing model/laboratory/feedback preserved. Mechanics six controls,3 curves,3 comparisons,4 checks                                                                                 | Source-linked draft/noindex; qualified clinical approval still required; not patient prediction                                                                            |
| Accounts/data      | Existing password/session controls and67 isolated SQL-backed HTTP checks preserved                                                                                                   | Hosted accounts remain disabled. Email ownership, password/MFA recovery, export/deletion/retention, complete attempts, real TLS/schema/roles/backups/restore not certified |
| Costs              | Static education plus existing provider architecture; no new recurring service or runtime AI call                                                                                    | Actual provider costs/CWV/capacity not established                                                                                                                         |

## Executed local verification

npm ci; format:check; lint; typecheck;452 tests/37files; production build260 pages;67 isolated account HTTP checks (PGlite loopback, not hosted PostgreSQL);252 public HTTP checks/zero failures; production dependency audit0 reported vulnerabilities; diff check. Exact-head CI and Vercel status are linked in PR15. A Ready build is not a hosted interaction test.

Actual local production browser: phone-layout menu focus/Escape/destination; first lesson completion→real next lesson;36-result respiratory query→page2;74-structure model; guided direct steps→practice with source context; actual canvas pick→setup edit→Return→same selected structure/answer;3-question text completion with selected distractor feedback and missed-first summary; keyboard topic choice; homepage no page/button overflow across320/375/390/430/768/1024/1440/1920. See LIVE_SITE_CRASH_TEST.md and source coverage ledger for scope. No Safari/Firefox/physical device/full WCAG/CWV/scale claims.

## Authorized rollout

Publication is explicitly authorized. Owner Chrome authentication is usable, so the earlier login-only blocker is resolved for browser verification. No credentials are needed in chat and no protection should be disabled.

1. Verify exact final candidate CI/build and inspect its protected preview in the signed-in owner browser. Confirm free access, direct labs/atlas/navigation and clinical draft labels.
2. Release this single reviewed PR through the existing main-branch Vercel Git deployment. This produces a production-environment build rather than treating a preview promotion as the same tested artifact. Production configuration is unchanged; account/CE/provider gates stay closed.
3. Verify the resulting production deployment's source commit and domains in the actual Vercel dashboard. Run public HTTP checks and real production educational interactions, including ABG/mechanics/atlas, clinical noindex and checkout/upload410. Inspect available runtime errors. Do not infer database health from a homepage or feature flag.
4. Do not separately merge, close or retarget the old stack as another release. Any provider-level account activation/migration/live billing remains outside this interface release.

Existing configuration names only: DATABASE_URL, SESSION_SECRET, APP_ENCRYPTION_KEY, NEXT_PUBLIC_SITE_URL; CEU_ORGANIZER_ENABLED separately gated. No production secrets copied, printed or moved into preview.

## Recovery

For a polish regression, redeploy the tested bfb0705 candidate using the correct production environment; it retains free access, mechanics and authVersion/current credentials. An immediate rollback to the older86b5e2f production would also restore older paid-offer code, so do not use that as a free-policy-preserving fallback. Revert/redeploy interface changes; do not restore customer records, cancel agreements, undo session revocation or change database schema. No migration rollback is required. Existing browser learning schema is unchanged.

Dedicated hosted schema/role/backup verification, safe account lifecycle completion and qualified clinical review remain separate release gates. The general bank is still12 questions; the four lab checks and15 anatomy items are not a comprehensive examination product.
