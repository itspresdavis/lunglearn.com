# Cardiopulmonary atlas milestone, 2026-11-30

Based on published main c2380e9, new feature/cardiopulmonary-circulation-atlas. Source commits c403f21 and c9d1e14.

- Expanded14existing cardiovascular records; added valid pulmonary-circulation/four-chamber guided modules, parallel vessel comparison, heart/coronary presets and cardiovascular directory filtering.
- Added original8-stage blood-flow schematic with relative oxygen legend, valve transitions, actual11mesh actions and accessible lightweight teaching. Context-aware record links retained.
- Added deterministic mean-value hemodynamics workspace with CO/PVR/SVR,3 fictional comparisons, units, input errors, limits and source/review information. No persistence, network service or patient prediction.
- Added search discovery and editorial inventory entries; preserved free access and draft/noindex safety. No new geometry, dependencies, services, migrations or environment variables.
- Fixed coronary layer expansion and explicit focus with prior hidden/clipped/depth settings, including same-target reselect. No renderer remount needed.
- Regression and browser evidence recorded in LIVE_SITE_CRASH_TEST/PRODUCTION_READINESS and canonical Deliverables. Clinical review remains outstanding.

## Previous milestone history

# Product polish and release completion, 2026-11-30

Same integrated PR15, based on bfb0705. No new PR stack, clinical content batch, geometry, service, dependency, schema, configuration or billing change.

- Student entry starts at a genuine foundations lesson and course outline, keeps direct ABG/mechanics access, and offers actual next reading from opt-in browser marks. Course directory remains fully searchable. Empty history stays in optional controls rather than another dashboard panel.
- Homepage uses the existing licensed asset with closer CSS framing, direct named-structure3D links, less repeated copy and a compact optional saving disclosure. Topic controls use two columns at intermediate widths.
- Search results after24 are now reachable using server-rendered Previous/Next links that preserve query/type. Invalid and stale page parameters fail safely. The explicit3D action now overrides saved lightweight mode.
- Primary section state and exact laboratory labels agree. Mobile drawer preserves prior inert/overflow, focuses the current destination, contains keyboard focus, restores its trigger on Escape and avoids stealing destination focus after navigation.
- Anatomy setup changes retain the session and current scene until Start; model picking is paused while settings are open. Summary presents actual first/latest responses by format, prioritizes missed items and offers remediation before long review. Guided modules have position indicators, direct landmarks and working continuation actions. Record and practice remediation links retain validated lesson/topic/view context.

Executed regression suite:452 tests/37files; format/lint pass. Local account67 and public252 HTTP checks pass. Build/types and final-head CI are recorded in the release manifest and delivery evidence. No qualified clinical approval or complete WCAG/device/scale certification is implied.

---

# Connected learning and respiratory mechanics, 2026-11-30

Source `c0621c3`, same PR15 release branch. Free access and closed checkout/uploads preserved.

- Atlas text/3D URL precedence, history and validated topic/lesson return context now agree across workspace, records and directory. No graphics rewrite or new geometry.
- Anatomy session identity/seed, same-session restart, supported topic sizes and per-format/hint/feedback reporting. Optional explicit browser Resume restores validated checkpoints; no cloud import.
- Shared opt-in browser adapter and return panel keep actual recent lessons/marks/goals/structures and bounded practice. Unknown/corrupt/newer versions cannot be replaced by ordinary save actions. Cross-tab reset does not resurrect idle checkpoints.
- New passive one-compartment ventilation lab: six inputs, three generated waveforms plus numerical table, three guided comparisons and four original versioned checks. Invalid inputs clear results. Clinical review/noindex preserved; equations/assumptions and review packet included.
- High-pressure case separates independent observations from guided prompts and post-action findings. Updated values now agree after incorrect decisions/retry. Clinical content version2, qualified review pending. Lesson language and feedback punctuation clarified.
- Same static public architecture, no service/dependency/schema/config purchase. Existing Zod Mini subpath reduces measured new saving overhead (homepage142→134 kB build figure). No scale/CWV certification.

Executed: npm ci; format/lint/types;404 tests/33 files; build260 pages; 67 isolated account checks; 252 public checks; production audit 0. Browser and release scope are in LIVE_SITE_CRASH_TEST.md and PRODUCTION_READINESS.md. New content is not human-approved and publication remains blocked by owner Vercel authentication.

---

# Free launch update — November 30, 2026

- Made all learning access free without upgrading recorded subscription entitlements.
- Removed new checkout creation and UI; known, obsolete and malformed checkout requests
  return410 before account/store/provider work. Historical signed webhooks and test
  cancellation portal remain secure and unchanged in scope.
- Opened CE editing to free accounts while preserving auth, owner scope, availability,
  validation, rate limits, optimistic revisions, export and deletion.
- Removed account/billing lookups and premium gates from public learning routes;
  retained static rendering, URLs and clinical review/noindex.
- Replaced pricing/upsells with free-access guidance across public and account pages.
  Empty registration subscription placeholders no longer appear as paid membership.
- Closed new enrollment uploads to avoid collecting unnecessary documents; existing
  evidence and billing records remain private and intact. No migration/provider mutation.
- Added real route/markup tests with legacy premium metadata, closed-checkout/no-provider
  tests, private-portal tests and free-user SQL-backed CE create/edit/isolation checks.

# Release evidence update — November 30, 2026

Source commit 131b023: 322 tests/28 files, 67 SQL-backed account checks, 247 public checks,
258 generated pages, format/lint/types/build and production audit 0 passed; CI 103 passed.
Local IAB verified complete anatomy practice, real mesh selection, text fallback,
guided history, camera controls and network/WebGL/context/storage failure recovery.
Phone sticky controls were rejected in rendered QA and removed. Final eight widths
have no practice overflow. See current readiness/crash-test records for boundaries.
PR #15 consolidates PRs #10–14 history. Protected preview sign-in blocks final hosted review
and publication despite the user's publication authorization. Nothing merged/deployed.

# November 30 — integrated atlas and practice release candidate

Branch `release/atlas-learning-experience`, preserving the complete PR #10–14
integration at `c94c41a97329e423115f2dab420ad3c2775b00a5`. Main remains `86b5e2f`.
The existing PRs are still open and retain their history. This entry records local
implementation, not a merged or published release.

- Replace vague home/topic instructions with direct learning actions and concrete
  descriptions. Keep the licensed static anatomy preview lightweight and expose
  atlas, lessons, practice and the existing ABG laboratory directly.
- Make `/atlas` the interactive workspace. Initialize on intentional navigation
  after checking data-saving/lightweight preferences; validate stable structure,
  mode and tour URLs. Individual anatomy records link to the same workspace instead
  of mounting another embedded renderer. Keep Explore, Guided study and Practice
  distinct, with essential viewport controls accessible and advanced settings secondary.
- Add 15 original versioned anatomy questions using seven genuine modeled structures.
  Five activity types, deterministic 5/10-question ordering without duplicates, explicit
  picks and submission, hints, selected-choice explanations, retry, first-response
  review and missed-item sessions. Preserve session state outside graphics remounts.
  Conceptual text alternatives keep education available without WebGL. Work is
  page-local and never described as cloud-saved.
- Replace the native saved-view prompt with an in-app form. Accurately call these
  saved selections and layers; validate and bound existing browser records instead
  of claiming camera/display state is stored. Preserve storage-error feedback.
- Add a public practice hub and fix timer drift with an elapsed deadline refreshed
  after background/visibility changes. Correct legacy distractor-rationale mapping
  when the stored rationale list omits the correct choice.
- Register anatomy practice in the editorial inventory and prepare its source-linked
  review packet. Every new question remains `clinical_review_required`, with no
  invented reviewer, approval, geometry or claim of comprehensive exam preparation.

Prior successful checkpoint: 322 tests / 28 files, 67 isolated SQL-backed account HTTP checks, passing
install/format/lint/types/build and a production dependency audit reporting zero
vulnerabilities. Final sequential reruns after renderer refinements, public-route and
final browser results are pending at this checkpoint.
See current readiness and browser records for updated release evidence and limitations.
No production database mutation, new dependency, paid infrastructure or live billing.

---

# November 30 — account security controls (not deployed)

Code `73ebd68`, branch `codex/account-security-controls`, based on PR #13 119bc7f.

- Add authenticated password change and sign-out-everywhere. Strict API/store input
  validation binds the target to the session token; current password and a fresh unused
  MFA code (when enabled) are checked within the locked SQL operation. Five attempts
  per user per 15 minutes, redacted audit records, existing password hashing, atomic
  credential/version updates. No migration or account-data deletion.
- Use existing session versions to revoke all older sessions and pending sign-ins.
  Preserve other users, saved notes and subscriptions. Reconnect/concurrent-write
  tests verify the local SQL behavior; do not claim hosted capacity or restore evidence.
- Improve account layout, keyboard errors, explicit consequences and sign-in notices.
  Remove unavailable account-entry loop; add workspace account link and accurate
  sign-in/sign-up header labels. Ordinary logout no longer redirects after HTTP failure
  or an unacknowledged 200 response; it remains retryable.
- Browser QA caught an overly broad connection-interruption caveat after a rejected
  password. Show it only for unknown outcomes; rejected credentials now show only the
  relevant error. No new dependencies, clinical claims, billing changes or feature-flag bypass.

Final: 274 tests / 24 files, 67 account HTTP checks, 241 public checks; installation,
format/lint/types/build and dependency audit pass. Eight-width account inspection,
phone Enter/error focus/revocation/relogin, native validation, light/dark and controlled
logout failure exercised. Password mutation is verified through synthetic HTTP/SQL;
no new credential was entered through browser automation. See current readiness and browser log.

Design basis: [OWASP authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
and [session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html):
reauthenticate sensitive changes and invalidate sessions on the server. This is not
certification of the complete authentication lifecycle.

---

# November 30 — ABG reasoning laboratory (not deployed)

Branch `codex/abg-reasoning-laboratory` starts at PR #12 head 553fff6, preserving
PR #10 homepage/atlas, #11 learning repairs and #12 editorial reading layouts.

- Refactor acid-base evaluation into numerical validation, Henderson–Hasselbalch
  consistency, cautious pattern classification, compensation bands and explanations.
  Distinguish chemistry total CO2 from calculated bicarbonate. Expose the educational
  tolerance rather than inventing a clinical threshold; do not assign a primary label
  when values require reconciliation. Calculator shows interpretation first.
- Add free `/practice/abg`: four authored fictional samples, 16 explained decisions,
  guided feedback, independent delayed review/revision, complete summary/restart,
  accessible focus and native controls, responsive values and honest guest lifetime.
- Deepen the canonical ABG lesson to version 2 with typed equation/worked/process
  blocks, physiology, targeted checks and connected next learning. No raw HTML.
- Connect the lab to search, homepage blood-gas preview, topic navigation and calculators;
  register it in the clinical editorial inventory and retain noindex/review gates.
- Correct new-route header and document exact integrated baseline/provider blockers.
  No auth, billing, database, assets, dependencies or environment configuration changed.

Baseline: 213 tests / 22 files. Final: 254 / 23; 51 isolated account HTTP; 240 local
public checks; format/lint/types/build (256 generated pages) and production dependency
audit pass. Full commands and browser evidence: LIVE_SITE_CRASH_TEST.md and delivery.
Lab route is 2.65 kB, 109 kB first-load JS including shared chunks; this is a build
metric, not a Core Web Vitals result. No increase in infrastructure subscriptions.

The only initial test failure was a fixture resolver that needed to recognize the
new lab resource type. All canonical/free/existence assertions retained. Browser QA
caught misleading route/output labels; these were corrected. No known final failure.
This is a complete local teaching milestone, not a complete platform transformation.

---

# November 30 — learning usability repairs (not deployed)

Code commit 06f27e4 on codex/learning-feedback-repairs, stacked on PR #10.

- Separate calculator session state/calculation dispatch from rendering; invalidate
  old output on every edit; preserve formulas, steps, units and range validation.
- Add optional, shared question metadata and selected-distractor feedback; enrich
  two existing arithmetic checks and restore keyboard focus on retry.
- Replace immediate case advancement with deliberate feedback/continue, contextual
  assessment data, progress, history, final reflection and full restart. Guard
  scenario identity/invalid steps. No simulated clinical behavior added.
- Rank explicit topic relationships above incidental search prose; normalize
  medical abbreviations, phrases and subscript digits with token boundaries.
- Explain temporary guest practice, eliminate unavailable account-page loops,
  correct Professional Plus display and reconcile active/historical deployment docs.

Verification on this code: npm ci, format:check, lint, typecheck, npm test (210 tests,
21 files), production build (255 generated pages), local test:accounts (51 checks),
local test:public (239 checks), production dependency audit (0 vulnerabilities).
See LIVE_SITE_CRASH_TEST.md and canonical project delivery artifacts for browser evidence.

During implementation, typecheck caught a missing `reading` in a test fixture;
new entrypoint tests initially lacked the Next router mock and leaked availability
between tests. Fixtures were corrected with per-test reset; assertions preserved.
No known failing final checks. ESLint 9 deprecation remains a toolchain follow-up.
No production deploy, schema migration, customer write, paid infrastructure or live billing.

---

# Implementation milestone — 2026-11-30

Branch codex/signature-learning-experience from published 86b5e2f. Not merged or deployed.

1. Signature homepage: real licensed model plate, three audiences, server-resolved interactive learning-path preview and direct search. Keeps public navigation functional without registration.
2. Oxygenation: prerequisite links, quantity/units framing, takeaways, bounded keyboard experiment sharing existing formulas, two additional explained checks, version 2 correction history and specific OpenStax source. Clinical review/noindex retained.
3. Atlas: abort/timeout, initial-render readiness, in-page retry, explicit fallback, guided landmarks. Successful production rendering verified; earlier blanket “3D unavailable” conclusion is not supported.
4. Repairs: gas-exchange arrowheads, both-plan pricing breadcrumb, local-only smoke mutation probes.

Validation: npm ci; npm run format:check; npm run lint; npm run typecheck; npm test (171/19 files); npm run build (255 pages); npm run test:accounts (51 isolated SQL-backed HTTP checks); npm run test:public (239 checks using explicit loopback origin); npm audit --omit=dev --audit-level=high (0 reported). Hosted-target smoke guard rejected before any network request. Browser evidence and limitations: LIVE_SITE_CRASH_TEST.md.

No dependency additions, production migration, paid-resource creation, live billing or human clinical approval. Project remains incomplete. Full source coverage, hosted accounts/recovery/backups, paid feature readiness, content review, representative performance and cross-browser QA remain work.
