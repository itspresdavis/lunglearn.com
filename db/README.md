# Database source of truth

`production-store.sql` is the only application schema. `runtime-role.sql` is an
reviewed provisioning step for a dedicated backend role. Both exact files were
applied with owner approval to LungLearn project `ajbwbvbvuskouiftvhzc` on
2026-11-29. Four tables have RLS enabled, schema version is 2, and the restricted
NOLOGIN role has runtime CRUD but no schema DDL or migration-table access.
A secure login, Vercel connection, backup and hosted account tests remain required.

`archive/001_initial.sql` preserves the abandoned relational design as history.
It is not a migration to apply, and must never be combined with the current schema.

The application currently owns password authentication and sessions. Supabase
provides isolated PostgreSQL hosting; adopting Supabase Auth would be a separate,
reviewed account migration. Disable Data API for this server-only application.
Never use an RWN project or place a service/database credential in public variables.
