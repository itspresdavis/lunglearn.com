import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

// Disposable PGlite databases only. This drill never connects to a hosted database.
const schema = await readFile(
  new URL("../db/production-store.sql", import.meta.url),
  "utf8",
);
const migration = await readFile(
  new URL("../db/migrations/003_continuing_education.sql", import.meta.url),
  "utf8",
);
const original = await PGlite.create();
const fixtures = [
  [
    "fixture-user",
    "users",
    { id: "fixture-user", email: "recovery@example.test" },
  ],
  [
    "fixture-note",
    "notes",
    { id: "fixture-note", ownerId: "fixture-user", title: "Synthetic note" },
  ],
  [
    "fixture-progress",
    "progress",
    {
      id: "fixture-progress",
      userId: "fixture-user",
      lessonSlug: "synthetic/lesson",
    },
  ],
];
const insert =
  "INSERT INTO lung_learn.records (id, collection, data) VALUES ($1, $2, $3::jsonb)";
const inspect =
  "SELECT collection, data, owner_id FROM lung_learn.records ORDER BY id";
let backup;
let backupMs;
let expected;
try {
  await original.exec(schema);
  await original.exec(migration);
  for (const [id, collection, data] of fixtures)
    await original.query(insert, [id, collection, JSON.stringify(data)]);
  expected = (await original.query(inspect)).rows;
  const started = performance.now();
  backup = await original.dumpDataDir("gzip");
  backupMs = Math.round(performance.now() - started);
  assert.ok(backup.size > 0);
} finally {
  await original.close();
}

const restoreStarted = performance.now();
const restored = await PGlite.create({ loadDataDir: backup });
const restoreMs = Math.round(performance.now() - restoreStarted);
try {
  assert.deepEqual((await restored.query(inspect)).rows, expected);
  const migrations = await restored.query(
    "SELECT version FROM lung_learn.schema_migrations ORDER BY version",
  );
  assert.deepEqual(migrations.rows, [{ version: 2 }, { version: 3 }]);
  const security = await restored.query(
    "SELECT relrowsecurity FROM pg_class WHERE oid = 'lung_learn.records'::regclass",
  );
  assert.deepEqual(security.rows, [{ relrowsecurity: true }]);
  await assert.rejects(
    restored.transaction(async (transaction) => {
      await transaction.query(insert, [
        "interrupted-note",
        "notes",
        JSON.stringify({ id: "interrupted-note", ownerId: "fixture-user" }),
      ]);
      await transaction.query(insert, [
        "duplicate-progress",
        "progress",
        JSON.stringify(fixtures[2][2]),
      ]);
    }),
    { code: "23505" },
  );
  assert.deepEqual((await restored.query(inspect)).rows, expected);
  console.log(
    JSON.stringify({
      backupBytes: backup.size,
      backupMs,
      restoreMs,
      recordsVerified: expected.length,
    }),
  );
} finally {
  await restored.close();
}
