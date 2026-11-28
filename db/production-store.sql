-- Apply to a dedicated Lung Learn database. Never apply to the RWN database.
-- Private schema: no access through the public/anon/authenticated Data API.
BEGIN;
CREATE SCHEMA IF NOT EXISTS lung_learn;
REVOKE ALL ON SCHEMA lung_learn FROM PUBLIC;
CREATE TABLE IF NOT EXISTS lung_learn.application_state (
  id smallint PRIMARY KEY CHECK (id = 1),
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS lung_learn.verification_files (
  id text PRIMARY KEY,
  ciphertext bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE lung_learn.application_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE lung_learn.verification_files ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA lung_learn FROM PUBLIC;
INSERT INTO lung_learn.application_state (id, data) VALUES (1, '{}') ON CONFLICT DO NOTHING;
COMMIT;
