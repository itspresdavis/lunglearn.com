# Database source of truth

`production-store.sql` is the version-2 application schema baseline.
`migrations/003_continuing_education.sql` is a separately gated additive step,
not yet authorized or verified on production. `runtime-role.sql` is a
reviewed provisioning step for a dedicated backend role. Historical November 29 evidence reports that the two baseline files were
applied with owner approval to LungLearn project `ajbwbvbvuskouiftvhzc` on
2026-11-29. That inspection reported four RLS tables, schema version 2, and a restricted
NOLOGIN role with runtime CRUD but no schema DDL or migration-table access.
A secure login, Vercel connection, backup and hosted account tests remain required.

`archive/001_initial.sql` preserves the abandoned relational design as history.
It is not a migration to apply, and must never be combined with the current schema.

The application currently owns password authentication and sessions. Supabase
provides isolated PostgreSQL hosting; adopting Supabase Auth would be a separate,
reviewed account migration. Disable Data API for this server-only application.
Never use an RWN project or place a service/database credential in public variables.

Current hosted status: [Production readiness](../docs/audits/PRODUCTION_READINESS.md).
Connector access is denied; historical observations are not a current health certification.
