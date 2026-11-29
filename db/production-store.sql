-- Apply only to a dedicated Lung Learn database, using its owner role.
-- This private schema is accessed by the server, never by browser credentials.
BEGIN;
CREATE SCHEMA IF NOT EXISTS lung_learn;
REVOKE ALL ON SCHEMA lung_learn FROM PUBLIC;
CREATE TABLE IF NOT EXISTS lung_learn.records (
  id text PRIMARY KEY,
  collection text NOT NULL CHECK (collection IN (
    'users','sessions','subscriptions','verifications','audits','reports',
    'notes','bookmarks','flashcards','progress','practice','classrooms',
    'enrollments','assignments','inquiries','expenses','stripeEvents','rates','fileTokens'
  )),
  data jsonb NOT NULL,
  entity_id text GENERATED ALWAYS AS (data->>'id') STORED,
  owner_id text GENERATED ALWAYS AS (COALESCE(data->>'userId', data->>'ownerId', data->>'actorId')) STORED,
  lookup_key text GENERATED ALWAYS AS (COALESCE(data->>'email', data->>'tokenHash', data->>'code', data->>'key', CASE WHEN jsonb_typeof(data) = 'string' THEN data #>> '{}' END)) STORED,
  classroom_id text GENERATED ALWAYS AS (data->>'classroomId') STORED,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS records_owner ON lung_learn.records (collection, owner_id);
CREATE INDEX IF NOT EXISTS records_entity ON lung_learn.records (collection, entity_id);
CREATE INDEX IF NOT EXISTS records_lookup ON lung_learn.records (collection, lookup_key);
CREATE INDEX IF NOT EXISTS records_classroom ON lung_learn.records (collection, classroom_id);
CREATE INDEX IF NOT EXISTS records_recent ON lung_learn.records (collection, created_at DESC, id);
CREATE UNIQUE INDEX IF NOT EXISTS records_unique_lookup ON lung_learn.records (collection, lookup_key)
  WHERE collection IN ('users','sessions','classrooms','fileTokens','stripeEvents');
CREATE UNIQUE INDEX IF NOT EXISTS records_subscription ON lung_learn.records (owner_id) WHERE collection = 'subscriptions';
CREATE UNIQUE INDEX IF NOT EXISTS records_progress ON lung_learn.records (owner_id, (data->>'lessonSlug')) WHERE collection = 'progress';
CREATE UNIQUE INDEX IF NOT EXISTS records_enrollment ON lung_learn.records (owner_id, classroom_id) WHERE collection = 'enrollments';
CREATE INDEX IF NOT EXISTS records_retention ON lung_learn.records ((data->>'deleteAfter')) WHERE collection = 'verifications' AND data->>'ciphertextRemoved' = 'false';
CREATE TABLE IF NOT EXISTS lung_learn.verification_files (
  id text PRIMARY KEY,
  ciphertext bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Preserve and migrate any earlier single-row deployment, once, transactionally.
CREATE TABLE IF NOT EXISTS lung_learn.application_state (
  id smallint PRIMARY KEY CHECK (id = 1), data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS lung_learn.schema_migrations (version integer PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now());
LOCK TABLE lung_learn.application_state IN ACCESS EXCLUSIVE MODE;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM lung_learn.schema_migrations WHERE version = 2) THEN
    INSERT INTO lung_learn.records (id, collection, data)
      SELECT gen_random_uuid()::text, collection.key, entry.value
      FROM lung_learn.application_state state,
        LATERAL jsonb_each(state.data) collection,
        LATERAL jsonb_array_elements(collection.value) entry;
    INSERT INTO lung_learn.schema_migrations (version) VALUES (2);
  END IF;
END $$;
ALTER TABLE lung_learn.records ENABLE ROW LEVEL SECURITY;
ALTER TABLE lung_learn.application_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE lung_learn.verification_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE lung_learn.schema_migrations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA lung_learn FROM PUBLIC;
COMMIT;
