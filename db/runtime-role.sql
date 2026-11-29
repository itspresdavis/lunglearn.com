-- OPTIONAL, REVIEW BEFORE APPLYING. Dedicated LungLearn project only.
-- Requires explicit production-migration approval. No passwords or LOGIN role here.
-- The operator creates a separate login securely and grants it this role.
BEGIN;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'lunglearn_runtime') THEN
    CREATE ROLE lunglearn_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
END $$;
GRANT USAGE ON SCHEMA lung_learn TO lunglearn_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON lung_learn.records, lung_learn.verification_files TO lunglearn_runtime;
DROP POLICY IF EXISTS backend_records ON lung_learn.records;
CREATE POLICY backend_records ON lung_learn.records TO lunglearn_runtime USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS backend_files ON lung_learn.verification_files;
CREATE POLICY backend_files ON lung_learn.verification_files TO lunglearn_runtime USING (true) WITH CHECK (true);
COMMIT;
-- Backend role has access to application records, but not migration tables or DDL.
-- User isolation is enforced by the server's authenticated owner-scoped operations.
-- This is NOT a Supabase auth.uid() policy; never give this role to a browser.
