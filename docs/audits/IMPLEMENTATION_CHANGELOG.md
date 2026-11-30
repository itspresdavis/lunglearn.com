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
