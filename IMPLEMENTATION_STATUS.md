# Implementation status

Updated 2026-11-30. [Production readiness](docs/audits/PRODUCTION_READINESS.md) is
the current release source of truth. Main is 86b5e2f. PRs #10–13 remain open
(#12 draft); `codex/account-security-controls` starts at #13 head 119bc7f.
Code 73ebd68 adds authenticated password change, fresh-MFA confirmation, all-session
revocation and truthful logout failure handling. Prior homepage/reading/ABG work is
preserved. 274 tests, 67 local account HTTP and 241 public checks pass. None of this
follow-up is deployed; hosted accounts remain unavailable and recovery incomplete.
Local checks are not hosted reliability or qualified clinical approval.

## Implemented

- Three entrypoints: patients/families, students, and healthcare professionals.
  Shared navigation, typography, themes, responsive reading and resource layouts.
- Essential education is free: all current lessons, anatomy, calculators,
  medication/disease references, basic questions/forms, cases, and educator tools.
- Optional individual plans: Student Plus, exactly USD $45/year, and Professional Plus, exactly USD $20/year. Student Plus includes professional enhancements; Professional Plus excludes student premium. Test-only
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

- Professional organizer: create/edit/delete self-reported courses, a personal renewal
  target, bounded/searchable records and CSV/JSON exports. Read/export/delete survives
  membership expiry. Requires approved migration 003 and CEU_ORGANIZER_ENABLED=true;
  both are unconfigured in production. No accredited credit or uploads promised.
- Admin finance now reports unreconciled cash/profit as unavailable; it does not
  substitute zero receipts or all-time expenses for a monthly profit ledger.

## External infrastructure

Free Supabase organization LungLearn: `xlmawzpqlwmorrmznvap`.
Dedicated project LungLearn: `ajbwbvbvuskouiftvhzc`. Previous dashboard inspection reported Nano, us-east-2 and healthy; current Supabase connector denies access. Health, backups and current credentials are not re-certified.
The owner completed password/project creation and approved both SQL files.
Historical November 29 evidence records the approved application schema and restricted NOLOGIN backend role as applied.
Those read-only hosted checks reported four RLS tables, schema version 2, zero records,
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
