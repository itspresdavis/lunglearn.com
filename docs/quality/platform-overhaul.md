# Platform overhaul verification

Release prepared on 2026-11-28 from `codex/platform-quality-overhaul`.

## Checks

- Production Next.js build passed; 126 generated pages.
- 52 automated tests passed, including indexed persistence against a synthetic 100,000-owner fixture, owner isolation, validation, sessions, MFA, and finance aggregation.
- 15 HTTP account checks passed against an isolated PGlite database and the production build. See `account-http-results.json`.
- 108 public route checks passed. See `local-public-results.json`.
- ESLint passed with zero warnings; TypeScript, formatting and whitespace checks passed.
- Production dependency audit reported zero vulnerabilities.
- Browser checks: course search and filtering; lesson answer, feedback and retry; calculator input and result; mobile navigation, focus restoration and dark appearance; atlas model loading and opacity disclosure controls.
- Desktop 1440px and mobile 390px screenshots inspected against both design concepts; no horizontal overflow in the tested layouts. Comparison and intentional deviations: `../design/platform-v2/verification.md`.

## Visual artifacts

Canonical project home: `/Users/prestondavis/Projects/00-Active/Lung Learn`.

- `03 Deliverables/2026-11-28-platform-v2-desktop.png`
- `03 Deliverables/2026-11-28-platform-v2-mobile.png`
- Concepts: `02 Work/lunglearn.com/docs/design/platform-v2/overview.png` and `lesson.png`.

Live verification and the deployed commit are recorded in the project home's `RESUME.md` and deliverables after deployment.

## Limits

This is not certification for 100,000 monthly active users. Hosted PostgreSQL, production pool sizing, multi-instance load testing, monitoring, backups, retention and collection pagination remain deployment work; see `../capacity-plan.md`. The synthetic fixture and isolated HTTP checks do not prove hosted throughput or TLS connectivity.

Production account persistence and Stripe are not configured. Account writes fail closed, membership purchase is unavailable, and clinical drafts remain identified as drafts pending review. No unrelated organization's database was used.
