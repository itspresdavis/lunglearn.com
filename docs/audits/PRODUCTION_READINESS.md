# Current release manifest and production readiness

## Platform audit and integration candidate

The combined candidate is prepared for a controlled preview. The live site serves free guest materials. On December 3, 2026, its public feature endpoint reported accounts disabled and its correction page reported intake unavailable. All 15 anonymous hosted read checks passed. The same probe with correction intake required exited with that requirement unmet. GitHub `main` was `1379d254dc2566bbf7f544ca7cba5e196829edf3`. The serving commit still needs confirmation in the deployment dashboard. The named Vercel and Supabase checks returned permission denials. Hosted verification in this pass was read-only.

The audit starts at `9ee9937e9e6bb5e862b9be7b743f185e0f740b6e` (PR #36), which includes the earlier integration, Phase 2 and audience work in #33–35. The new draft is a single candidate against `main`. The earlier PRs remain a record of the individual workstreams. Review the release audit commits after the starting SHA to isolate this pass.

### Release gates

| Priority | What the audit found | Evidence that closes the gate |
| --- | --- | --- |
| P0 · Clinical publication | The catalog has 187 clinical records awaiting review and zero published with current approval. The controlled preview can still render drafts with visible status and noindex. The protected queue assigns the airway lesson v2 to P. Davis, RRT, with credential verification and the version-specific decision pending. | Release only the approved scope. Each clinical item needs contextual source verification, authorized human approval for the exact version, a dated credential check and a next review date. A public nonclinical pilot needs a scope that actually holds pending material out of distribution. [Airway review](AIRWAY_LESSON_REVIEW.md) · [Medical review workflow](../../MEDICAL_REVIEW_WORKFLOW.md) |
| P1 · Patient and learner corrections | The candidate preserves the resource pathname and can copy the displayed version when the queue is disabled. The live form cannot accept reports. Resolved correction messages currently remain stored. | Verify anonymous intake and operator retrieval with an isolated hosted database. Establish queue coverage and how operators handle and remove personal details entered by mistake. Test a report, receipt, triage decision and recovery under controlled conditions. [Operations](../operations.md) |
| P1 · Hosted release and recovery | Local synthetic database export and restore are tested. Hosted trust, serving commit, rollback and recovery are still unverified. | Verify the actual deployment source, exact protected preview, public configuration and rollback target. Test hosted database roles, TLS and a restore on an isolated target before enabling a dependent feature. [Deployment](../../DEPLOYMENT.md) |
| P1 · Educational coverage | Eight lessons across three courses, 13 patient guides, 20 exam-practice questions, 26 calculators, three cases and two labs form an introductory collection. Some staff disease entries still cite a general anatomy chapter for clinical management claims. | Complete and independently review one pathway at a time. Start with airway anatomy, then close remaining gaps in mechanics, oxygenation, blood gases and patient education. Each reviewed pathway needs stated outcomes, explanations, a worked example or guided task, explained practice and a claim-to-source map. [Curriculum](../CURRICULUM_MASTERPLAN.md) · [Earlier review packet](CLINICAL_REVIEW_HANDOFF.md) |
| P1 · Accessibility and confidence | Scoped Chromium testing covers narrow and wide layouts, keyboard behavior, light and dark appearance, lesson practice, phones’ text-first atlas and print samples. | Complete physical iOS Safari and Android checks, high zoom, screen-reader use and a supervised pilot with students, practicing RTs, educators, and patient or caregiver readers before claiming broad accessibility or teaching effectiveness. |
| Separate feature gate · Accounts, media and revenue | Guest reading and on-device progress work without an account. Hosted registration, synchronization, the CE organizer and educator records are gated. The public video catalog is empty. Checkout is closed and the app loads no ad network. | Validate password recovery, export, deletion, retention and hosted persistence before account activation. Video, billing and advertising have their own evidence and owner approval requirements. None is needed for a small free pilot. [Security](../../SECURITY.md) · [Video register](VIDEO_SOURCE_REGISTER.md) · [Advertising readiness](ADVERTISING_READINESS.md) |

### What changed in this candidate

| System | Confirmed gap and repair |
| --- | --- |
| Editorial | Public credit follows the existing version, evidence and expiry checks. A separate approval and publication state prevents label or credential drift. The protected inventory shows current publication counts, searches and filters records by group and status, and explains unmet requirements. |
| Content withdrawal | Explicitly archived or unpublished draft records previously remained reachable through some direct routes. The rules now apply at affected detail pages, metadata and static parameters, with library and related-link filtering. Clinical-review-required preview records retain their draft state. Withdrawal needs a source change, rebuild, and verification of the serving paths and caches. Embedded geometry and unregistered teaching such as the quick-reference page need their own policy. |
| Learner experience | My learning opens a new text practice or resumes/reviews a compatible saved session. An explicit 3D choice remains available. The error screen has a route back to the course library; CE link names and inline link indicators now match the visible controls. |
| Support | Help links carry the public pathname. When online intake is unavailable, readers can copy the page and known version without sending anything. Receipt, storage and reporting availability remain controlled by the backend. |
| Discovery | One canonical origin, a production www redirect, a separate preview crawler policy, four audience share cards and the anonymous educator landing in the sitemap. Public clinical drafts and private classrooms retain their noindex treatment. |
| Engineering | Node 22 setup and one verification command shared by developers and CI. Test fixtures use disposable loopback ports and databases. CI retains reports. The hosted probe makes credential-free GET requests, and remote database connections check server certificates and host names. |

### Source coverage and growth

The editorial registry started with 205 records, including 18 nonclinical career records eligible for indexing. It holds 412 bibliography entries across 109 distinct HTTPS URLs. Those counts measure inventory coverage. Claim-level evidence is recorded for scoped review packets, and the remaining material needs item-by-item source checks. The [source inventory](SOURCE_INVENTORY.tsv) hashes 451 tracked files at software commit `996489d01140b3dac2c10cde0634a83ab841ab35` and identifies the scope of this pass.

Once the approved public scope and correction intake are available, measure first-lesson completion, return to practice and time to triage corrections in a small pilot. Validate the canonical sitemap and indexing in Search Console, then share the approved lessons and handouts with relevant instructors and clinical educators. No ranking, usage, or acquisition funnel has been verified.

### Verification at this checkpoint

- The integrated `npm run verify` passed formatting, lint, typing, the production build, 824 tests in 82 files, 278 public HTTP checks, 67 isolated account checks, ten Chromium workflows, synthetic database recovery and the production dependency audit. The final per-page admin styling was retested separately, and CI runs the full command on the exact integration head.
- The public browser run checked 28 surfaces at 320, 390, 768 and 1440 px. All 138 checks, 143 distinct same-origin links, a real 404 recovery and the two tagged print exports passed. Axe reported zero findings across those surfaces in both themes. Browser coverage used Chromium and software WebGL. The report records the tested scope and build revision.
- An isolated account browser session exercised the protected editorial queue, including learner denial, reviewer access, pagination, filtering by title and type, and expanding evidence requirements. A native select overflow and three color-only text links were found during this walk-through. The final admin styles constrain the fields and underline the links.
- The first integrated verification stopped at formatting. The corrected run reached the build and completed the full suite. The first hosted probe in this workspace received no responses using the default Node connection. The same read-only probe with Node's environment proxy confirmed all 15 reads and the paused correction intake.
- Loopback workload probes on the shared machine sent up to 10 and 50 requested reads per second over two short stages. The baseline completed 100/100 and 461/500. The candidate sample completed 97/100 and 426/500 with 3 and 74 skipped by the harness concurrency cap and zero errors on sent reads. Concurrent build and browser work affected these samples. The cap is a signal to run an isolated staging load test. Hosted Core Web Vitals and capacity remain open.

---

## Earlier Phase 2 clinical review follow-up — December 3, 2026

Draft PR #34 remains the integration candidate. This follow-up starts from
`173c1ac7008c956a6cb516e5c833c9b895f37b9c`. The reviewable application source
is anchored at `f1c47dff3b9ff0ebddbfabc9d50a8c61ea62dd17`.

The protected editorial queue assigns the current review to **P. Davis, RRT**.
Credential verification and the case-by-case decisions remain pending. The
assignment changes neither the clinical approval records nor publication
eligibility. The [review handoff](CLINICAL_REVIEW_HANDOFF.md) gives exact
versions, original citations and the sign-off format.

- Asthma handout v4 states two independent triggers for immediate emergency
  help. The source ledger records the NHLBI callout and U.S. context.
- Quiet-breath figure v2 explains the external intercostals and distinguishes
  equal-pressure transition frames from a timed pause. The ventilation
  packet records an independent consecutive-breath derivation and clarifies
  the modeled airway pressure at set PEEP.
- The acid-base calculator now requires the user to identify the
  bicarbonate source before it displays an interpretation. Entering chemistry
  total CO₂ or an unknown source withholds interpretation. The worked
  examples identify the input source behind their interpretation.
- Calculator corrections preserve exact P/F cutoff and RSBI landmark ties, address near-zero A–a gradient equality, and use more
  specific formula sources and assumptions. The 2027 NBRC guide was checked
  against its official FAQ and outline. Eleven practice questions were
  versioned with corrected inputs, explanations, or source context.

Local Node 22 verification passed formatting, ESLint, TypeScript, production
build, 786 tests across 77 files, 278 public HTTP checks, eight Chromium
smoke workflows, 67 isolated account checks, and the production dependency
audit. An earlier integration run found one fixture that relied on implicit
ABG provenance. Its fictional arterial source is now explicit, with separate
tests for withheld interpretations. The browser check found overflow in the
new source selector at 320 px. The selector now fits, and the browser suite
checks the layout and result reset. The first smoke run used an exact text
match that included native select options. The corrected role-based locator
passed all eight workflows. Clinical review and hosted deployment
conditions remain as described below.

---

## Earlier Phase 2 integration candidate — December 3, 2026

Repository `itspresdavis/lunglearn.com`, branch `codex/phase-2-launch-2026-12-03`.
Starting point `1ef6224c18e2436a62cc51c7e404b6cfe1540c8c`, the verified head
of draft PR #33. Remote `main` remained
`1379d254dc2566bbf7f544ca7cba5e196829edf3` during inspection. Phase 2 is
prepared as a separate integration review based on PR #33. Disposition:
**ready for isolated testing and qualified review**.

### Feature readiness

| Area | Working functionality and evidence | Release state and dependencies |
| --- | --- | --- |
| Lesson and original figure | The mechanics-of-breathing lesson has a stable placement ID. A role-protected reviewer page contains a four-phase first-party schematic with written and printable equivalents, keyboard phase selection, pause and reset, and three recall checks. | Figure v1 and QB-01–05 are source-checked and awaiting qualified review. The public lesson keeps its existing written lesson. Both the lesson and figure must pass the publication gate before the figure can appear there. [Mechanics and figure packet](RESPIRATORY_MECHANICS_REVIEW_PACKET.md) |
| Video | The protected registry tracks 28 discovery records. An approved source can be loaded deliberately only after an uncached server check. The response binds the requested lesson, current lesson version, placement and approval, and grants a maximum 60-second lease. | Zero complete viewings, clinical approvals or public embeds. The browser fixture tested no pre-activation requests, origin-only referrer, fallback, disconnect, narrow view, expiry and withdrawal. Actual provider playback and captions are unverified. Deployment propagation and suspended tabs can extend global revocation latency. [Video source register](VIDEO_SOURCE_REGISTER.md) |
| Patient guide | Asthma v3 preserves the URL and sections, adds sourced plain-language answers, an accessible original airway comparison, a care-team checklist and a printable teach-back handout. Chromium produced a tagged three-page PDF. | The English draft stays noindex and awaits qualified review, especially urgent language AST-07. The linked Spanish resource is authored by MedlinePlus. There is no LungLearn translation approval or Spanish route. [Asthma review packet](PATIENT_ASTHMA_REVIEW_PACKET.md) |
| My Learning | Guests can resume a recognized lesson, mark reading complete, clear device history or download a versioned JSON summary. Local completion remains available when optional accounts are configured. The export excludes internal practice checkpoints and is created on the device. | Existing guest storage format is preserved. Browser smoke exercised opt-in, reload, next lesson, download, clearing and denied storage. An approved question-backed review session and guest SRS are separate work. |
| Ventilation laboratory | A bounded eight-breath comparison reuses the analytic passive volume-control model. It shows actual calculated pressure, flow and volume, with a sample table and controls for pause, reset and inspection. | Version 2 remains a clinical-review-required draft. Independent closed-form fixtures matched breaths 1, 8 and 120. The two synthetic cases retain about 9.329 mL and 290.891 mL above equilibrium after eight breaths. No device modes beyond the model are implied. [Mechanics packet](RESPIRATORY_MECHANICS_REVIEW_PACKET.md) |
| Correction intake | Anonymous reporting has durable matching receipts, idempotent retry, a rate limit and a protected owner review queue independent of student sign-in. In an isolated SQL-backed browser run, the write committed, the response was dropped, retry recovered the receipt, and the owner saw and closed one record. | No hosted intake was enabled. It requires the dedicated durable database, a securely configured operator credential, an assigned reviewer actively monitoring the queue and authorized staging checks. Attachment and common contact-detail checks do not guarantee that free text contains no private data. [Operations](../operations.md) |
| Advertising and scale | Network-free placement fixture, fail-closed policy tests, nine-route loopback read harness, and 0.5m/1m/2m page-view scenarios. | 18 career candidates and zero approved ad routes. No provider configuration, tracking or ad code executes. Only local throughput was sampled. [Advertising readiness](ADVERTISING_READINESS.md) · [Capacity plan](../capacity-plan.md) · [Cost model](../cost-model.md) |

The [source inventory](SOURCE_INVENTORY.tsv) records 425 file digests, excluding
the ledger itself. The workstream review is scoped to the changed behavior.
The publication inventory contains 205 records. Counts within it are
8 lessons, 13 patient guides, 20 exam practice questions and 26 calculators.
None of those four groups is currently indexable. The new recall activity is
separate from the board-prep catalog. One patient guide was revised, one new
schematic and three recall checks were authored for protected review, and
one consecutive-breath exercise was added. Phase 2 records targeted evidence
for QB-01–05, AST-01–07 and the consecutive-breath analytical checks. The
whole-platform claim inventory, the remaining 12 guide revisions and broader
curriculum/professional depth remain open. Existing free access, checkout
closure and clinical approvals are preserved.

### Pull request reconciliation

- **#33** remained a draft with both required engineering verification runs
  green. Its exact head was the local baseline. This branch preserves the
  calculator, ABG, atlas, practice, search, withdrawal and registration fixes.
- **#31** contributed the approval-gated player design, narrowed frame policy
  and candidate registry pattern. The original public catalog was empty.
  Browser fixtures verify behavior without an approved live video.
- **#32** had already contributed selected calculator work to #33. This phase
  applied only the passive volume-control recurrence idea and new checks.
  Pressure control and the broader curriculum patch remain outside this branch.
- **#17** remains conflicting. The existing independent exam guide covers the
  shared exam facts and keeps its noindex policy. The current official outline
  reconfirmed 185 questions, 160 scored, 25 pretest and four hours. The NBRC
  FAQ still lists the January 4, 2027 start, December 15, 2026 application
  deadline and limited CSE transition through December 31, 2027. Separate
  clinical question and calculator changes remain unmerged and require review.
  [NBRC FAQ](https://www.nbrc.org/rt/) · [Official outline](https://www.nbrc.org/doc/RT-DCO)
- **#11, #12, #13 and #14** were verified as ancestors of `main`. No existing
  pull request was closed, merged or rewritten.

### Local verification

Linux x64, Node 22.23.5, npm 11.19.1, Next.js 15.5.29, and system Chromium
156.0.8078.79 with software WebGL for the atlas suite. The final application
code is in `45852cd`. The release report commit records evidence for that
runtime.

| Command or workflow | Exact PR #33 baseline | Phase 2 candidate |
| --- | --- | --- |
| `npm ci`, formatting, ESLint, TypeScript | Pass | Pass |
| `npm test -- --maxWorkers=2` | 716 tests, 74 files | 758 tests, 76 files |
| `npm run build` | 277 generated pages | 278 generated pages |
| `npm run test:public` | 275 passed | 278 passed |
| `npm run test:accounts` | 67 isolated HTTP checks passed | 67 isolated HTTP checks passed |
| `npm run test:browser` | Original three passed | Seven passed |
| `node scripts/verify-local-recovery.mjs` | Synthetic export and restore passed | Synthetic export and restore passed |
| Production npm dependency audit | Zero reported vulnerabilities | Zero reported vulnerabilities |

The expanded browser suite adds ABG missed-case replay, ventilation edit and
reset, atlas simulated asset failure followed by real local model recovery
and context loss, and guest workspace continuity. It retains the original
search, deadline and account-save feedback checks. The save response,
blocked storage, optional account availability and failed atlas download
are deliberately injected. Correction retry and owner resolution use a
separate real isolated SQL-backed browser fixture. Scope also includes local
keyboard, scoped axe and print checks for the two education candidates.
Coverage excludes a full screen-reader, physical device, Safari and Firefox
matrix and sustained GPU endurance tests.

Intermediate visual inspection caught text links relying on color in the
reviewer figure and unstyled progress controls on the guest workspace.
Both were corrected and retested. An HTTP integration probe then found an
account-gate response on the video metadata route. The route now evaluates
its own editorial gate with accounts disabled. The public smoke check requires
an empty, uncached 404 for an unapproved placement and checks that unconfigured
correction routes stay closed. The dependency installation still emits
the existing ESLint 9 package deprecation notice.

### Performance and local capacity

Next production build first-load JS was 103 → 104 kB shared and 135 kB
on both homepages. The ordinary lesson was 137 → 139 kB and the ventilation
lab 114 → 116 kB. The new interactive My Learning route was 107 → 131 kB in
the build table. In the 390 px Chromium walk, encoded script bytes there
were 142,202 → 148,720 with ordinary link prefetch enabled. That route now
ships the opt-in progress, resume and download interactions. The ordinary
lesson loads optional supplement chunks only when a reviewed placement
actually renders. Public samples of home, the mechanics lesson, asthma and
My Learning at 390, 768 and 1440 px had no horizontal overflow, external
request, missing resource, uncaught error or atlas-model transfer.

The performance sample was recorded from the final visual build `f1f800f`
before the video middleware exemption, outside the measured request mix.
Each loopback load stage lasted six seconds with a 24-request concurrency
cap. The candidate delivered all 1,920 planned requests across four stages
with zero HTTP/connection errors or dropped arrivals. A baseline repeat
also had zero HTTP/connection errors, but the cap dropped some requests at
the two highest rates. An earlier baseline completed all requests at 100
req/s and dropped 11 at 160. Shared-machine load and run order varied.
Treat these as reproducible test conditions and observed samples, with no
claim of relative production performance.

| Target req/s | Baseline repeat delivered / planned | Baseline p95 | Candidate delivered / planned | Candidate p95 |
| ---: | ---: | ---: | ---: | ---: |
| 10 | 60 / 60 | 51 ms | 60 / 60 | 39 ms |
| 50 | 300 / 300 | 172 ms | 300 / 300 | 41 ms |
| 100 | 596 / 600 | 192 ms | 600 / 600 | 35 ms |
| 160 | 836 / 960 | 285 ms | 960 / 960 | 39 ms |

The candidate delivered 159.51 requests/s with p99 51 ms at the highest
short stage. The harness reads existing documents from localhost with
accounts off and does not act as a browser, CDN, or load-balanced fleet.
Long peak holds, bursts, hosted SQL writes, cost and provider quotas remain
unverified. The capacity plan separates those dependencies from the test.

Chromium also sampled three fresh 390 px contexts per path and build at
4× CPU throttling, 150 ms latency and 200,000 download bytes/s. Median
observed LCP went from 1,216 to 1,596 ms on the homepage and from 1,236 to
1,416 ms on the mechanics lesson. Candidate readings varied, up to 2,348
ms for the lesson. The slower medians are recorded as follow-up evidence.
These measures are lab proxies from one machine. Field p75 LCP, INP and
CLS remain unmeasured.

### Hosted gates and rollback

Public read-only probes returned HTTP 200 and reported `accounts: false`.
GitHub associated the prior main commit with a successful Vercel deployment
status. The authenticated Vercel project lookup returned 404 and direct
Supabase project access was denied. The actual production alias SHA, provider
logs, quotas, pool behavior, billing and recovery remain unverified. No schema
migration, ad activation, billing change or production deployment is part of
this candidate.

For a future authorized rollout, record the exact public deployment SHA,
verify the correction operator route in protected staging, assign a monitored
queue owner, and exercise rollback to an already verified free-access release.
If multimedia content must be withdrawn, keep its withdrawal in source even
when rolling back unrelated fixes. Retire stale preview aliases and verify the
canonical alias and reading fallback. Providers and owners must approve
production settings before changing them.

Next checkpoint: have a qualified respiratory reviewer open the quiet-breath
reviewer preview and the asthma v3 packet, record the exact-version review,
and complete the isolated hosted correction and restore gates before any
production release decision.

---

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
