# Free-access implementation and verification

Source: `itspresdavis/lunglearn.com`, branch `codex/free-access-student-plus`.
Base: `a45e17fc8418b741a7952dcf816b8f62b4dd9a3e`. Prepared 2026-11-29.
Canonical checkout: `/Users/prestondavis/Projects/00-Active/Lung Learn/02 Work/lunglearn.com`.

## Scope and phase status

A: baseline verified: 52 tests, formatting, lint, production build. Source and known
Vercel identity inspected. This is a substantive implementation, not a claim that
every line or every provider setting has received an exhaustive independent audit.

B: defensive code improvements and local SQL tests; new isolated free Supabase
project created; approved production schema and restricted role applied and checked.
Secret wiring, hosted accounts, backups and recovery remain incomplete.
C: public free-access policy and $45 annual test-billing implementation. Legacy data
preserved; no live Stripe actions. Enhanced paid features remain explicitly planned.
D: three audience paths, consistent navigation, patient reading layouts, mobile
behavior, printable guides and opt-in atlas loading.
E: 13 patient guides and 4 additional medicine drafts. No invented clinical reviewer;
all require qualified human review before publication/indexing.
F: shared publication inventory, safer sitemap eligibility, annual cost/revenue
model, local-only tutor, retention runbook and main-branch protection.
G: local regression/build/HTTP/browser verification; hosted account and Stripe
verification still required before claiming a complete paid production service.

## Rechecked prior issues

| Issue | Verified source/current evidence | Result |
| --- | --- | --- |
| Accounts/saved work unavailable | Production runtime refuses temporary disk; new schema now applied | Blocked pending secure connection and hosted tests |
| Clinical resources unreviewed/noindex | Source reviewer fields null; formula exception found | Formula/anatomy exceptions closed; dated human review required; drafts stay noindex |
| Monthly/professional legacy plans | Pricing, access gates, terms, Stripe mapping | New sales restricted to annual test Student Plus; legacy stored identifiers retained |
| Conflicting DB documentation | Historical SQL contrasted with runtime record adapter | Old design moved under db/archive; single authoritative schema documented |
| Backups/capacity uncertified | New project has no certified backup/restore; schema now applied | Explicitly unverified; restore/load runbook and cost model supplied |
| Verification retention unscheduled | Pending deleteAfter was null; no job | 30-day pending cutoff, bounded authenticated job prepared; disabled until approval |
| Main unprotected | GitHub protection 404 and empty rulesets at baseline | Now requires PR, up-to-date verify check, resolved conversations; admins included; force pushes/deletion disabled |

Main does not require a second approving reviewer because no second maintainer has
been established. Add a qualified reviewer requirement when one is designated.

## Security changes and limits

- Test/live Stripe separation, price/currency/quantity checks, authenticated and
  same-origin checkout, request throttling, signed bounded webhooks, durable event
  replay protection and customer/subscription binding. No browser redirect grants access.
- Cancellation portal must disable plan updates and cancel at the paid period end.
- Test revenue excluded; annual prices divided by 12 for monthly-equivalent reporting.
- Production account configuration now checks required secrets before presenting
  accounts as available. Password entropy and actual secret storage remain operational.
- CSP restricts base URL, objects, framing and form destinations. This is a limited
  hardening policy, not a complete nonce-based script CSP.
- No external generative request with learner text; no unnecessary enrollment
  documents for free/Student Plus. Legacy review data and access workflows remain.
- Optional backend role can access runtime records but cannot create tables or read
  schema migration tables. Server authorization still enforces cross-user isolation;
  this is not a Supabase Auth migration or end-user RLS certification.
- Local security tests do not certify actual provider grants, TLS, MFA administration,
  disaster recovery, large-scale concurrency, or every possible attack path.

## Remaining clinical review

Review each patient guide, medicine monograph, lesson, anatomy record, calculator
interpretation, practice explanation and simulation against its cited sources.
Validate drug/product specificity and interactions, emergency language, patient
reading level, anatomy identity and missing assets. Confirm source licensing for
any future excerpts/diagrams. Record genuine credentials and dated approval evidence.
No reviewed coverage or comprehensive medication library is claimed by this release.

## Deployment and rollback

See `DEPLOYMENT.md` and `docs/operations.md`. The owner-approved production SQL was
applied to the new empty LungLearn project; no paid upgrade was executed.
Code can be reviewed/deployed independently with accounts and test billing
left unavailable. Do not enable live sales or remove clinical noindex for traffic.
Further schema changes and a billing launch require separate authorization. Retain the last
verified Vercel deployment; rollback this code without dropping data. If separately
migrating from the old snapshot adapter, restore matching code and backup together.

## Verification record

- Baseline: 52 tests passed. Updated suite: 89 tests passed across five files,
  including real SQL-wire integration on isolated PGlite. No production load tests.
- Local public HTTP: 230 checks passed. Isolated account HTTP: 15 checks passed.
- Formatting, zero-warning lint and production build passed (250 static pages).
  CI must still be checked for the exact review head; local build log:
  /tmp/lunglearn-release-build.log.
- npm audit reports zero known vulnerabilities in all 467 resolved dependency entries.
- Browser: desktop at 1280×900; patient guide at 390×844 with scrollWidth=390,
  readable review notice, noindex metadata, and functioning patient/student links.
- The mobile menu opened with focus on its first link and closed after navigation.
  This is a manual smoke check, not a complete WCAG certification.
- Clinical pages/sitemap revalidate review eligibility hourly. Time-based expiry is
  eventually reflected through ISR, not an instantaneous global cache purge.
- Actual Stripe API, renewal clock, webhook delivery and production database flows
  remain unverified. Print CSS is implemented; exported PDF pagination is not certified.


## Approved hosted migration evidence

Target: `ajbwbvbvuskouiftvhzc`, isolated free LungLearn organization. Both transactions
returned success on 2026-11-29. Applied SHA-256:

- `db/production-store.sql`: `ab611ded5c008b1361e6749992b0d03419ccd80dde4100631060777c4de23322`
- `db/runtime-role.sql`: `f815d669609c8747890290e67755dd464d4677cc29273bf5997ae5455ac903c0`

Read-only checks: RLS true on records, verification_files, application_state and
schema_migrations; version 2; zero application records. Role is NOLOGIN, non-superuser,
no CREATEDB/CREATEROLE/BYPASSRLS; runtime CRUD true, schema CREATE and migration-table
SELECT false. This is not end-user RLS or hosted session/pooling verification.
A secure backend login and Vercel secrets remain necessary. No customer recovery
is inferred from an empty new database. No RWN project was modified.

Exact changed-file manifest: `docs/quality/free-access-files.txt`.
