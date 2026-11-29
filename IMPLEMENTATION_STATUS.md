# Implementation status

Updated 2026-11-29. Source branch: `codex/free-access-student-plus`.
The previously deployed website is live at https://lunglearn.com. This branch's
changes are not production evidence; see the review and verification report in
`docs/quality/free-access-release.md`.

## Implemented

- Three entrypoints: patients/families, students, and healthcare professionals.
  Shared navigation, typography, themes, responsive reading and resource layouts.
- Essential education is free: all current lessons, anatomy, calculators,
  medication/disease references, basic questions/forms, cases, and educator tools.
- Only new individual plan: optional Student Plus, exactly USD $45/year. Test-only
  checkout, signed webhooks, current-subscription retrieval, durable deduplication,
  delayed-event protection, and cancellation-only portal validation. Legacy data
  is preserved; live keys are refused. Paid enhancements are not advertised as ready.
- Thirteen patient guides with printable layouts, care-team questions and official
  sources; twelve medication drafts total. No dosing or individualized care plans.
- Human review evidence, verified reviewer credentials, dates and future review
  deadlines are required for clinical/formula/anatomy publication. Formula tests
  alone no longer confer approval. The full editorial queue drives sitemap rules.
- Optional loading of Three.js and the 8 MB licensed thoracic model; text records
  remain free and available without WebGL. Structure selection supports a dropdown.
- Stronger billing boundaries, protected main branch, minimal CSP, authenticated
  retention endpoint (disabled), document minimization and study-write limits.
- Tutor uses local search only; learner text is not sent to a generative model.
- PostgreSQL record storage uses indexed owner-scoped queries, scoped transactions,
  uniqueness constraints, and a bounded connection pool. The authoritative schema
  and optional least-privilege backend role are separated from archived SQL.

## External infrastructure

Free Supabase organization LungLearn: `xlmawzpqlwmorrmznvap`.
New project LungLearn: `ajbwbvbvuskouiftvhzc`, Nano, us-east-2, Healthy in Chrome.
The owner completed password/project creation and approved both SQL files.
The application schema and restricted NOLOGIN backend role are now applied.
Read-only hosted checks confirmed four RLS tables, schema version 2, zero records,
runtime CRUD, and denial of schema DDL/migration-table access. No backup or
restore is certified. The empty-project advisor check preceded these migrations.
Supabase connector cannot access this organization/project; no RWN data was accessed.

Vercel target: anlos / lunglearn.com, `prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH`.
Its connector cannot access the known project. Production database wiring, secrets,
TLS/pooling behavior, account persistence, backup restoration and hosted load are
not independently verified. Production accounts fail closed when not configured.

## Still required

- Secure dedicated database login and protected database/session/encryption
  secrets; actual hosted account and recovery testing.
- Actual Stripe test account/product/portal/webhook setup and end-to-end renewals,
  failed payments and reconciliation. No live billing was changed or enabled.
- Real clinical reviewers and source-by-source review before clinical publication.
  Existing and new clinical resources remain drafts with noindex. No accreditation,
  examination endorsement, full-length reviewed exam, or clinical certification.
- Student Plus advanced exams, personalized plans and detailed performance analytics.
  Basic study notes, cards, practice feedback and classrooms remain available free.
- Self-service account deletion/export, lifecycle cleanup beyond verification files,
  large learner-collection pagination/quotas, and production monitoring/restore drills.
- Missing/female/diseased anatomical assets remain unavailable, with truthful labels.
  No fabricated diseased geometry, frame-rate benchmark, or 100k-MAU readiness claim.
- Advertising, sponsorship and jobs are policy/planning work, not installed systems.

See `DEPLOYMENT.md`, `docs/operations.md`, `docs/capacity-plan.md` and
`docs/cost-model.md` for operational gates, estimated costs and rollback.
