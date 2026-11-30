-- Dedicated LungLearn only. Additive migration; owner approval required before production.
-- Apply after production-store.sql. Existing records and grants are preserved.
BEGIN;
ALTER TABLE lung_learn.records DROP CONSTRAINT records_collection_check;
ALTER TABLE lung_learn.records ADD CONSTRAINT records_collection_check CHECK (collection IN (
  'users','sessions','subscriptions','verifications','audits','reports',
  'notes','bookmarks','flashcards','progress','practice','classrooms',
  'enrollments','assignments','inquiries','expenses','stripeEvents','rates','fileTokens',
  'ceEntries','cePlans'
));
CREATE UNIQUE INDEX IF NOT EXISTS records_ce_entry ON lung_learn.records (owner_id, entity_id) WHERE collection = 'ceEntries';
CREATE UNIQUE INDEX IF NOT EXISTS records_ce_plan ON lung_learn.records (owner_id) WHERE collection = 'cePlans';
INSERT INTO lung_learn.schema_migrations (version) VALUES (3) ON CONFLICT DO NOTHING;
COMMIT;
-- Application rollback: unset CEU_ORGANIZER_ENABLED. Keep stored records and this
-- additive constraint/index change; removing collections would require data deletion.
