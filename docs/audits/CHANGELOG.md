# Engineering changelog

## 2026-11-29 — professional organizer integration (review only)

- Preserve #7 connected navigation and #8 two annual membership foundations.
- Add private CE course records, personal renewal target/tally, edits/deletion,
  search, bounded display and safe CSV/JSON exports. Membership expiry preserves
  read/export/delete. Validate ownership, revisions and recreated target identity.
- Add transactional migration 003, unique owner/entity indexes and opt-in flag;
  no production mutation. Reuse existing private PostgreSQL store and role policies.
- Remove unsupported cash/profit claims from finance. Correct stale account/billing
  architecture and clarify manual editorial overdue transitions.
- Verify 161 tests, 51 isolated HTTP checks, 239 public checks, build/types/lint/format
  and dependency audit. Browser validation exercises forms and responsive layouts;
  no claim of full WCAG conformance, hosted durability or production readiness.


## 2026-11-29 — connected learning and editorial design (PR #7, unmerged)

- Connect four core topics to existing free lessons, anatomy, calculators, questions and cases; resolve titles from canonical records and reject missing/paywalled definitions. Add top/bottom next-step context without claiming saved completion.
- Replace homepage feature panels with three audience choices, topic sequences and explicit review limitations. Apply shared navy/teal tokens, serif display headings and mobile layouts. Add patient jumps and direct professional references/calculator shortcuts.
- Include topic paths in internal search with draft labels and noindex metadata. Retain clinical review rules and all existing resource routes.
- Reproduce and fix practice completion offering impossible save retries when accounts are disabled; keep explanations and existing configured-account recovery. Remove unsupported fixed reading-time claims.
- Add ten regression tests. Final local suite: 134 tests / 13 files; 31 isolated account HTTP and 237 public checks. Build/types/lint/format pass; browser journeys, dark mode and narrow layouts checked. No full WCAG, educational efficacy or capacity certification.

## 2026-11-29 — fewer navigation detours (review branch)

- Reduce primary navigation from eleven links to six; preserve all destinations in labeled audience/resource groups and keep the active group open. Label the mobile guide and add a visible search submit button.
- Link directly into the first lesson from home, students and courses. Add course outlines, mobile section navigation and a next-step area beside lesson practice.
- Find abbreviated/subscript/hyphenated topics; rank exact titles, filter before limiting results, show review status and provide useful empty states. Correct truncated excerpts and singular result text.
- Add nine meaningful search/discovery regressions. Final local suite: 124 tests / 11 files; 232 public checks, build/types/lint/format pass. Desktop/phone keyboard and visual QA recorded in the master audit.
- No new dependencies, clinical approval, auth/billing changes or production publication. PR #6 below was already published as `2db1e84`; this is a separate follow-up.

## 2026-11-29 — respiratory atlas and clear feature availability (review branch)

- Add a task-oriented Start here guide, plain-language navigation and configuration-aware save explanations. Refresh public configuration once per mounted app layout so static lessons do not retain obsolete account availability; keep account API enforcement unchanged.
- Preserve the licensed 3D asset and add respiratory presets, inline existing teaching notes, landmark navigation, focused camera/zoom controls, synonym search and clear text-only coverage. Remove the unavailable model selector.
- Fix drag-selection, hidden selections, misleading hidden labels, front-view lighting, fullscreen rejection and image-attribution sizing. Render on demand instead of continuously at idle; remove redundant vertex copies to the center worker.
- Extend component/domain, middleware and HTTP regressions. Production build, format, lint, types and 115 tests passed; browser exercised desktop/mobile and preserved clinical noindex.
- No schema, billing, medical approval or production deployment in this slice. Roll back this UI slice to its parent PR #5 release if needed; do not roll back the earlier auth-security changes.

PR #5 (the two historical entries below) was subsequently merged and published as `9d7f8b13675d80b1784021eb2f3c42af63b9de95` with explicit user authorization.

## 2026-11-29 — reliable practice and clearer learning (unmerged follow-up)

- Replace silent quiz saves with acknowledged results, preserved answer review and sign-in/retry recovery. Repeated submissions use the same attempt ID; conflicting answers are rejected.
- Validate question versions and choice indices, compute results on the server and preserve version/choice metadata. Existing last-80-item retention remains; this is bounded deduplication, not permanent attempt history.
- Refine practice layout using existing tokens: readable choices, optional timing, question navigation, removable review marks, focus management and explicit selected/expected answers with existing references.
- Group the learning workspace by course with real completion counts and accurate unfinished/complete labels; fetch independent account collections in parallel.
- Add scoring/validation tests, an SQL retry/isolation regression and seven HTTP checks. Final suite: 107 tests / 9 files; 30 account HTTP checks. Formatting, lint, types and production build passed. Public smoke and dependency audit are recorded in the master audit.

No clinical content was newly approved, no billing changed, and no production deployment/migration occurred. See [readiness](PRODUCTION_READINESS.md) for API compatibility and rollback requirements.

## 2026-11-29 — account and study quality (unmerged)

- Harden MFA: consume time steps once, rate-limit across networks, revoke old sessions/challenges when an authenticator changes, and require a valid owned session for confirmation. Align SQL user/session lock ordering. Add adversarial in-memory and SQL-adapter tests.
- Fix manually written flashcards rejected by the request schema. Preserve duplicate-card drafts and accurately report deduplication instead of claiming a new save. Make review a single owner-scoped transaction with a revision precondition so duplicate/racing reviews cannot silently reschedule twice.
- Preserve unsaved note/card inputs on errors, add bounded requests, pending protection, load/retry/empty states and status announcements. Gate the study page on actual session/configuration. Add reauthentication in a separate tab and verify successful retry without losing the original draft. Improve study reading width, panel sizing and multiline note rendering.
- Remove implicit verification-file deletion from admin decisions; retain the existing explicitly enabled authenticated retention job. Add route authorization/retention tests.
- Add a standalone TypeScript CI gate and fix the existing partial Stripe fixture type mismatch. No production billing behavior or dependency version changed.
- Ensure the isolated account harness fails promptly and cleans up when its local server exits before startup.
- Expand HTTP tests to nullable cards, revision conflicts and cross-user isolation; explicitly smoke-check the now-dynamic study route. Add a loopback-only synthetic browser fixture mode (`LUNGLEARN_BROWSER_FIXTURE=true npm run test:accounts`; stop with Ctrl-C).
- Reconcile stale database status in capacity documentation. Record exact source coverage, limitations, readiness and next priorities in the master audit.

Initial slice verification: 101 unit/integration tests, 23 account HTTP checks, 230 public checks; format/lint/build/typecheck and production dependency audit passed locally. Browser checks cover card/review/note, failed-save preservation, new-tab sign-in recovery, desktop/phone layout and menu keyboard focus. See [audit](LUNGLEARN_MASTER_AUDIT.md) for exact commands and limitations.

This change has no SQL migration or production mutation. It is not the earlier merged free-access release. [Readiness](PRODUCTION_READINESS.md) describes mixed-version auth and rollback precautions, hosted blockers and human clinical review requirements.
