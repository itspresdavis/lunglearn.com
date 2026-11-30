# Transformation source review — 2026-11-30

Baseline: main 86b5e2fd100e51296a70c0833082ba1b7ae5bfd4, unchanged after fetch.
Branch: codex/signature-learning-experience. No production mutation or release.

This is a targeted implementation milestone, not an exhaustive completed audit.
TRANSFORMATION_SOURCE_COVERAGE.tsv records exact hashes, line counts and full/sampled/outstanding coverage for this pass. Earlier SOURCE_INVENTORY.tsv and PROFESSIONAL_LEARNING_SOURCE_REVIEW.tsv retain their historical coverage; they are not proof of current inspection.

| Priority | Confirmed finding and location | Resolution / evidence |
| --- | --- | --- |
| P0 external | Production /api/features returns accounts=false. src/lib/account-configuration.ts:3 requires DATABASE_URL, SESSION_SECRET and APP_ENCRYPTION_KEY; runtime-store.ts:82 uses this readiness condition. | Supabase get_project(ajbwbvbvuskouiftvhzc) still permission denied. Which production variable is absent/malformed cannot be determined from the public boolean. No bypass or substitute DB. Existing 51 isolated account HTTP checks pass. |
| P1 | atlas-viewer.ts baseline:283 uses a GLTF request without timeout/cancellation; error handling offers only refresh. | atlas-loading.ts bounds the download at 45 seconds and aborts on scene disposal; atlas-loader.ts remounts a clean viewer for retry. Local HTTP 503 fixture and successful retry exercised. |
| P1 | atlas-viewer.ts baseline:330 reports ready before its first render. | Visibility and first render now precede readiness. Context-loss stops scheduled work and offers retry. Real context-loss injection remains untested. |
| P1 usability | Homepage had no model preview or in-place view of a learning sequence. | Real licensed model preview; three audience links; PathPreview consumes server-resolved existing paths with direct context-preserving resource links. No extra content database. |
| P1 teaching | Oxygen lesson had one check, no explicit prerequisites, no experiment. curriculum.ts oxygen-content-and-delivery. | Version 2 adds prerequisites, explicit quantity distinctions, two checks, takeaways and keyboard-operable bounded arithmetic using existing calculator functions. Review/noindex retained. |
| P2 | diagrams.tsx baseline:129 references nonexistent SVG marker #arrow; return arrow had no head. | Explicit arrowhead polygons in both directions; no ID collisions or invented anatomy. |
| P2 safety | scripts/smoke-public.mjs accepts arbitrary origins but sends a POST write-rejection probe. | Reject non-loopback targets before reading build data or sending requests; rejection checked with production URL without network access. |
| P2 clarity | site-chrome.tsx pricing breadcrumb named only Student Plus. | Names memberships consistently with both annual plans. |

No new dependency, schema, authorization, entitlement, billing-mode or clinical-publication change. Tests: 171 unit/integration, 51 isolated account HTTP, 239 local public checks; lint/types/build/format and production dependency audit pass. Current lockfile resolves Next.js 15.5.29; build emits 255 static pages. npm reports ESLint 9 end-of-support; upgrading remains a separate compatibility change.

Unresolved: hosted auth/recovery/backups, full source/security coverage, remaining course depth, certified clinical review, persistent assessment history, actual Stripe lifecycle, cross-browser graphics and representative performance. Existing authentication architecture preserved. See PRODUCTION_READINESS.md and LIVE_SITE_CRASH_TEST.md.
