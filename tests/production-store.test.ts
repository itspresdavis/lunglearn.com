import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { POST as submitCorrection } from "@/app/api/reports/route";
import {
  GET as reviewCorrections,
  POST as closeCorrection,
} from "@/app/api/ops/corrections/route";
import { POST as registerAccount } from "@/app/api/auth/register/route";
import { decryptBytes, hotp } from "@/server/crypto";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  accountsAvailable,
  closeStore,
  getStore,
  getFinanceSummary,
} from "@/server/runtime-store";

// These exercise the real SQL adapter over the PostgreSQL wire protocol.
// Hosted pooling, TLS, and multi-instance load still require a staging test.
describe("durable production store", () => {
  let db: PGlite;
  let server: PGLiteSocketServer;
  const password = "test-only-strong-password";
  let userId: string;
  let token: string;

  beforeAll(async () => {
    db = await PGlite.create();
    await db.exec(await readFile("db/production-store.sql", "utf8"));
    await db.exec(await readFile("db/runtime-role.sql", "utf8"));
    await db.exec(
      await readFile("db/migrations/003_continuing_education.sql", "utf8"),
    );
    server = new PGLiteSocketServer({
      db,
      host: "127.0.0.1",
      port: 55439,
      maxConnections: 3,
    });
    await server.start();
    vi.stubEnv(
      "DATABASE_URL",
      "postgres://postgres:postgres@127.0.0.1:55439/postgres",
    );
    vi.stubEnv("SESSION_SECRET", "integration-test-session-secret");
    vi.stubEnv("APP_ENCRYPTION_KEY", "integration-test-encryption-secret");
  }, 30_000);

  afterAll(async () => {
    await closeStore();
    await server?.stop();
    await db?.close();
    vi.unstubAllEnvs();
  });

  it("limits the runtime role to application tables, with RLS enabled", async () => {
    const rls = await db.query<{ relrowsecurity: boolean }>(
      "SELECT relrowsecurity FROM pg_class WHERE oid = 'lung_learn.records'::regclass",
    );
    expect(rls.rows[0].relrowsecurity).toBe(true);
    await db.exec("SET ROLE lunglearn_runtime");
    try {
      await expect(
        db.query("SELECT id FROM lung_learn.records LIMIT 1"),
      ).resolves.toBeDefined();
      await expect(
        db.query("SELECT * FROM lung_learn.schema_migrations"),
      ).rejects.toThrow(/permission denied/);
      await expect(
        db.exec("CREATE TABLE lung_learn.unauthorized (id int)"),
      ).rejects.toThrow(/permission denied/);
    } finally {
      await db.exec("RESET ROLE");
    }
  });

  it("persists accounts and sessions across independent store instances", async () => {
    const registration = await getStore().register({
      email: "learner@example.test",
      password,
    });
    if (!registration.user) throw new Error("Registration failed");
    userId = registration.user.id;
    const login = await getStore().login({
      email: "learner@example.test",
      password,
      ip: "test",
    });
    if (!("token" in login) || !login.token) throw new Error("Login failed");
    token = login.token;
    await closeStore();
    expect((await getStore().userForToken(token))?.user.id).toBe(userId);
  });

  it("persists concurrent notes without overwriting other requests", async () => {
    await Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        getStore().addNote(userId, `Note ${i}`, "Saved body"),
      ),
    );
    expect(await getStore().notesFor(userId)).toHaveLength(6);
    expect(await getStore().notesFor("another-user")).toHaveLength(0);
  });

  it("rejects a duplicate registration without damaging the original", async () => {
    expect(
      await getStore().register({ email: "LEARNER@example.test", password }),
    ).toHaveProperty("error");
    expect(await getStore().users()).toHaveLength(1);
  });

  it("commits exactly one anonymous correction before acknowledgement and permits retry at the rate limit", async () => {
    const secret = "t".repeat(43);
    const payload = {
      id: randomUUID(),
      category: "accuracy",
      href: "/atlas?mode=guided#explore",
      message: "Check the label in the circulation figure.",
    };
    const submit = (body = payload) =>
      submitCorrection(
        new Request("http://localhost/api/reports", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": "192.0.2.88",
          },
          body: JSON.stringify(body),
        }),
      );
    const queue = (method = "GET") =>
      new Request("http://localhost/api/ops/corrections", {
        method,
        headers: {
          authorization: `Bearer ${secret}`,
          "content-type": "application/json",
        },
        ...(method === "POST"
          ? { body: JSON.stringify({ id: payload.id }) }
          : {}),
      });
    vi.stubEnv("CORRECTION_INTAKE_ENABLED", "true");
    vi.stubEnv("CORRECTION_REVIEW_SECRET", secret);
    try {
      for (const response of await Promise.all([submit(), submit()])) {
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
          ok: true,
          receipt: payload.id,
        });
      }
      expect(
        (await submit({ ...payload, message: "This is a different report." }))
          .status,
      ).toBe(409);
      for (let index = 0; index < 7; index += 1)
        expect((await submit({ ...payload, id: randomUUID() })).status).toBe(
          200,
        );
      expect((await submit({ ...payload, id: randomUUID() })).status).toBe(429);
      expect((await submit()).status).toBe(200);

      const records = await db.query<{
        data: { userId: string | null; href: string };
      }>(
        "SELECT data FROM lung_learn.records WHERE collection = 'reports' AND entity_id = $1",
        [payload.id],
      );
      expect(records.rows).toHaveLength(1);
      expect(records.rows[0]?.data).toMatchObject({
        href: "/atlas",
        userId: null,
      });

      vi.stubEnv("CORRECTION_INTAKE_ENABLED", "false");
      const open = await (await reviewCorrections(queue())).json();
      expect(open.reports).toHaveLength(8);
      expect(open.reports[0]).toMatchObject({ id: payload.id, href: "/atlas" });
      expect(open.reports[0]).not.toHaveProperty("userId");
      expect((await closeCorrection(queue("POST"))).status).toBe(200);
      expect((await closeCorrection(queue("POST"))).status).toBe(200);
      expect(await getStore().listReports("resolved")).toEqual([
        expect.objectContaining({ id: payload.id, status: "resolved" }),
      ]);
      const audits = await db.query(
        "SELECT data FROM lung_learn.records WHERE collection = 'audits' AND data->>'action' = 'report_resolved' AND data->>'detail' = $1",
        [payload.id],
      );
      expect(audits.rows).toHaveLength(1);
    } finally {
      vi.stubEnv("CORRECTION_INTAKE_ENABLED", "");
      vi.stubEnv("CORRECTION_REVIEW_SECRET", "");
    }
  });

  it("registers and starts a durable session independently of the sign-in failure budget", async () => {
    const ip = "192.0.2.121";
    const credentials = { email: "signup@example.test", password };
    const store = getStore();
    const now = new Date().toISOString();
    await db.query(
      `INSERT INTO lung_learn.records (id, collection, data)
       SELECT gen_random_uuid(), 'rates', jsonb_build_object('key', $1::text, 'at', $2::text)
       FROM generate_series(1, 10)`,
      [`login:${ip}`, now],
    );
    const submit = () =>
      registerAccount(
        new Request("http://localhost/api/auth/register", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": ip,
          },
          body: JSON.stringify(credentials),
        }),
      );

    const response = await submit();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    const sessionToken = response.headers
      .get("set-cookie")
      ?.match(/^ll_session=([^;]+)/)?.[1];
    if (!sessionToken)
      throw new Error("Registration did not return a session.");
    expect(await store.userForToken(sessionToken)).toMatchObject({
      user: { email: credentials.email, role: "learner" },
    });
    expect(await store.login({ ...credentials, ip })).toMatchObject({
      status: 429,
    });
    const duplicate = await submit();
    expect(duplicate.status).toBe(400);
    expect(duplicate.headers.get("set-cookie")).toBeNull();
  });

  it("records a retried practice attempt once and rejects changed answers", async () => {
    const attemptId = "94e519ad-187c-4c63-9a04-80c7ed1202b7";
    const items = [
      {
        questionId: "q1",
        topic: "Mechanics",
        missed: true,
        questionVersion: 1,
        selectedIndex: 0,
      },
    ];
    const results = await Promise.all([
      getStore().recordPractice(
        userId,
        items,
        "2026-11-29T12:00:00.000Z",
        attemptId,
      ),
      getStore().recordPractice(
        userId,
        items,
        "2026-11-29T12:00:01.000Z",
        attemptId,
      ),
    ]);
    expect(results).toEqual(
      expect.arrayContaining([
        { ok: true, duplicate: false },
        { ok: true, duplicate: true },
      ]),
    );
    const records = await db.query<{
      data: { userId: string; questionVersion: number; selectedIndex: number };
    }>(
      "SELECT data FROM lung_learn.records WHERE collection = 'practice' AND data->>'attemptId' = $1",
      [attemptId],
    );
    expect(records.rows).toHaveLength(1);
    expect(records.rows[0].data).toMatchObject({
      userId,
      questionVersion: 1,
      selectedIndex: 0,
    });
    expect(
      await getStore().recordPractice(
        userId,
        [{ ...items[0], selectedIndex: 1, missed: false }],
        undefined,
        attemptId,
      ),
    ).toMatchObject({ status: 409 });
    expect(
      await getStore().recordPractice(
        "another-user",
        items,
        undefined,
        attemptId,
      ),
    ).toEqual({ ok: true, duplicate: false });
    expect(await getStore().latestMiss(userId)).toMatchObject({
      at: "2026-11-29T12:00:00.000Z",
    });
  });

  it("persists private CE records, serializes conflicting edits and preserves unrelated data", async () => {
    const id = "1466ca70-83e8-4d74-b79a-d1ac199e1e73";
    const entry = {
      title: "SQL course fixture",
      provider: "Fixture provider",
      completedOn: "2026-01-02",
      credits: 1.25,
      category: "General",
      documentation: "My certificate",
      expiresOn: null,
      notes: "",
    };
    expect(
      await getStore().changeContinuingEducation(userId, {
        action: "save",
        id,
        expectedRevision: 0,
        entry,
      }),
    ).toEqual({ ok: true });
    await closeStore();
    expect(
      (await getStore().continuingEducationFor(userId)).entries[0],
    ).toMatchObject({ ...entry, revision: 1 });
    expect(
      (await getStore().continuingEducationFor("intruder")).entries,
    ).toEqual([]);
    expect(
      await getStore().changeContinuingEducation("intruder", {
        action: "delete",
        id,
        expectedRevision: 1,
      }),
    ).toMatchObject({ status: 404 });
    const results = await Promise.all(
      [1, 2].map((credits) =>
        getStore().changeContinuingEducation(userId, {
          action: "save",
          id,
          expectedRevision: 1,
          entry: { ...entry, credits },
        }),
      ),
    );
    expect(results.filter((result) => "ok" in result)).toHaveLength(1);
    expect(
      results.filter((result) => "status" in result && result.status === 409),
    ).toHaveLength(1);
    expect(await getStore().notesFor(userId)).toHaveLength(6);
    expect(
      await getStore().changeContinuingEducation(userId, {
        action: "plan",
        id,
        expectedRevision: 0,
        plan: {
          label: "Personal target",
          startsOn: "2026-01-01",
          renewsOn: "2026-12-31",
          requiredCredits: 10,
          source: "Synthetic rules fixture",
        },
      }),
    ).toEqual({ ok: true });
    await db.exec(
      await readFile("db/migrations/003_continuing_education.sql", "utf8"),
    );
    expect(
      (await getStore().continuingEducationFor(userId)).plan?.requiredCredits,
    ).toBe(10);
    expect(
      await getStore().changeContinuingEducation(userId, {
        action: "delete",
        id,
        expectedRevision: 2,
      }),
    ).toEqual({ ok: true });
    expect((await getStore().continuingEducationFor(userId)).entries).toEqual(
      [],
    );
  });

  it("persists shared rate limits", async () => {
    expect(await getStore().consumeRate("integration-rate", 1, 60_000)).toBe(
      true,
    );
    expect(await getStore().consumeRate("integration-rate", 1, 60_000)).toBe(
      false,
    );
  });

  it("stores encrypted verification bytes outside the application snapshot", async () => {
    const bytes = Buffer.from("%PDF-1.4 test fixture");
    const result = await getStore().submitDocument({
      userId,
      bytes,
      ip: "test",
    });
    if (!("id" in result)) throw new Error("Upload failed");
    const files = await db.query<{ ciphertext: Uint8Array }>(
      "SELECT ciphertext FROM lung_learn.verification_files WHERE id = $1",
      [result.id],
    );
    expect(Buffer.from(files.rows[0].ciphertext).equals(bytes)).toBe(false);
    const state = await db.query<{ data: unknown }>(
      "SELECT data FROM lung_learn.records WHERE collection = 'verifications'",
    );
    expect(JSON.stringify(state.rows[0].data)).not.toContain("%PDF");
  });

  it("never grants an administrator role from an unverified signup email in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_EMAILS", "owner@example.test");
    const result = await getStore().register({
      email: "owner@example.test",
      password,
    });
    expect(result.user?.role).toBe("learner");
    vi.stubEnv("NODE_ENV", "test");
  });

  it("revokes a session across new instances", async () => {
    await getStore().logout(token);
    expect(await getStore().userForToken(token)).toBeNull();
  });

  it("scopes flashcards and preserves another learner's records", async () => {
    await getStore().addFlashcards(
      userId,
      [{ front: "Airway", back: "Learning fixture", sourceHref: "/academy" }],
      "2026-11-28",
    );
    const card = (await getStore().flashcardsFor(userId))[0];
    expect(
      await getStore().reviewFlashcard(
        "other-user",
        card.id,
        3,
        "2026-11-28",
        0,
      ),
    ).toMatchObject({ status: 404 });
    const concurrent = await Promise.all([
      getStore().reviewFlashcard(userId, card.id, 3, "2026-11-28", 0),
      getStore().reviewFlashcard(userId, card.id, 5, "2026-11-28", 0),
    ]);
    expect(concurrent.filter((result) => "ok" in result)).toHaveLength(1);
    expect(
      concurrent.filter(
        (result) => "status" in result && result.status === 409,
      ),
    ).toHaveLength(1);
    expect((await getStore().flashcardsFor(userId))[0].repetitions).toBe(1);
    expect(await getStore().notesFor(userId)).toHaveLength(6);
  });

  it("serializes MFA replay checks and revokes old sessions in SQL", async () => {
    const credentials = {
      email: "mfa-sql@example.test",
      password,
      ip: "mfa-fixture",
    };
    const registration = await getStore().register(credentials);
    if (!registration.user) throw new Error("MFA fixture registration failed");
    const uid = registration.user.id;
    const first = await getStore().login(credentials);
    const old = await getStore().login(credentials);
    if (!first.token || !old.token) throw new Error("MFA fixture login failed");
    await getStore().beginMfa(uid);
    const row = await db.query<{ data: { mfaPendingSecret: string } }>(
      "SELECT data FROM lung_learn.records WHERE collection = 'users' AND entity_id = $1",
      [uid],
    );
    const secret = decryptBytes(
      Buffer.from(row.rows[0].data.mfaPendingSecret, "base64"),
    );
    const now = Math.floor(Date.now() / 30_000) * 30_000;
    expect(
      await getStore().confirmMfa(
        uid,
        hotp(secret, now / 30_000),
        first.token,
        now,
      ),
    ).toMatchObject({ ok: true });
    expect(await getStore().userForToken(old.token, now)).toBeNull();
    const next = now + 30_000;
    const a = await getStore().login({ ...credentials, now: next });
    const b = await getStore().login({ ...credentials, now: next });
    if (!a.challenge || !b.challenge) throw new Error("MFA challenges missing");
    const code = hotp(secret, next / 30_000);
    const results = await Promise.all([
      getStore().completeMfaLogin({
        challenge: a.challenge,
        code,
        ip: "network-a",
        now: next,
      }),
      getStore().completeMfaLogin({
        challenge: b.challenge,
        code,
        ip: "network-b",
        now: next,
      }),
    ]);
    expect(results.filter((result) => "token" in result)).toHaveLength(1);
    expect(results.filter((result) => "error" in result)).toHaveLength(1);
  });

  it("makes progress and classroom membership idempotent", async () => {
    await Promise.all(
      Array.from({ length: 5 }, () =>
        getStore().completeLesson(userId, "foundations/test"),
      ),
    );
    expect(await getStore().progressFor(userId)).toHaveLength(1);
    const room = await getStore().createClassroom(userId, "Test classroom");
    await Promise.all(
      Array.from({ length: 4 }, () =>
        getStore().joinClassroom("class-member", room.code),
      ),
    );
    expect(await getStore().enrollmentsFor(room.id)).toHaveLength(1);
    expect((await getStore().classroomsFor("class-member"))[0].id).toBe(
      room.id,
    );
    expect(
      await getStore().createAssignment(
        "class-member",
        room.id,
        "Unauthorized",
        "/academy",
        null,
      ),
    ).toHaveProperty("error");
    await getStore().createAssignment(
      userId,
      room.id,
      "Read",
      "/academy",
      null,
    );
    expect(await getStore().assignmentsForClassroom(room.id)).toHaveLength(1);
  });

  it("deduplicates webhook events without dropping unrelated subscriptions", async () => {
    await Promise.all(
      Array.from({ length: 4 }, () =>
        getStore().applyStripeEvent({
          id: "evt-test",
          type: "updated",
          userId,
          plan: "standard",
          status: "active",
          priceCents: 1000,
          billingInterval: "month",
        }),
      ),
    );
    expect((await getStore().subscriptionFor(userId))?.status).toBe("active");
    const result = await db.query(
      "SELECT id FROM lung_learn.records WHERE collection = 'stripeEvents' AND lookup_key = 'evt-test'",
    );
    expect(result.rows).toHaveLength(1);
  });

  it("rejects older, mismatched-customer, and replaced-subscription events", async () => {
    const created = await getStore().register({
      email: "billing-order@example.test",
      password,
    });
    if (!("user" in created) || !created.user)
      throw new Error("Fixture registration failed");
    const uid = created.user.id;
    const event = {
      type: "customer.subscription.updated",
      userId: uid,
      plan: "student_plus" as const,
      status: "active" as const,
      billingMode: "test" as const,
      billingInterval: "year" as const,
      customerId: "cus_fixture",
      subscriptionId: "sub_current",
      periodEndsAt: "2030-01-01T00:00:00Z",
      created: 100,
    };
    await getStore().applyStripeEvent({ ...event, id: "evt-current" });
    expect(
      await getStore().applyStripeEvent({ ...event, id: "evt-current" }),
    ).toMatchObject({ duplicate: true });
    expect(
      await getStore().applyStripeEvent({
        ...event,
        id: "evt-old",
        created: 99,
        status: "past_due",
      }),
    ).toMatchObject({ ignored: true });
    expect(
      await getStore().applyStripeEvent({
        ...event,
        id: "evt-wrong-customer",
        created: 101,
        customerId: "cus_other",
      }),
    ).toMatchObject({ ignored: true });
    expect(
      await getStore().applyStripeEvent({
        ...event,
        id: "evt-old-sub",
        created: 102,
        subscriptionId: "sub_previous",
        status: "canceled",
        periodEndsAt: null,
      }),
    ).toMatchObject({ ignored: true });
    expect(await getStore().subscriptionFor(uid)).toMatchObject({
      status: "active",
      stripeSubscriptionId: "sub_current",
      stripeEventCreated: 100,
    });
  });

  it("removes only due verification ciphertext in the retention batch", async () => {
    const now = Date.parse("2026-11-29T00:00:00Z");
    const pending = await getStore().submitDocument({
      userId,
      bytes: new TextEncoder().encode("%PDF-1.7 synthetic fixture"),
      ip: "retention-fixture",
      now,
    });
    if (!("id" in pending)) throw new Error("Upload fixture failed");
    expect(
      await getStore().purgeVerificationFiles(now + 29 * 86400000),
    ).toMatchObject({ removed: 0 });
    const fresh = await getStore().submitDocument({
      userId,
      bytes: new TextEncoder().encode("%PDF-1.7 fresh fixture"),
      ip: "fresh-retention",
      now: now + 30 * 86400000,
    });
    if (!("id" in fresh)) throw new Error("Fresh upload failed");
    expect(
      (await getStore().purgeVerificationFiles(now + 31 * 86400000)).removed,
    ).toBeGreaterThanOrEqual(1);
    const retained = await db.query(
      "SELECT id FROM lung_learn.verification_files WHERE id = $1",
      [fresh.id],
    );
    expect(retained.rows).toHaveLength(1);
    const files = await db.query(
      "SELECT id FROM lung_learn.verification_files WHERE id = $1",
      [pending.id],
    );
    expect(files.rows).toHaveLength(0);
  });

  it("isolates learner queries in a 100,000-owner fixture using the owner index", async () => {
    await db.exec(`INSERT INTO lung_learn.records (id, collection, data)
      SELECT 'scale-' || i, 'notes', jsonb_build_object('id','note-' || i,'userId','fixture-' || i,'title','Fixture','body','Synthetic test record','updatedAt','2026-11-28T00:00:00Z') FROM generate_series(1,100000) i;
      ANALYZE lung_learn.records;`);
    const plan = await db.query<{ "QUERY PLAN": string }>(
      "EXPLAIN SELECT data FROM lung_learn.records WHERE collection = 'notes' AND owner_id = 'fixture-50000'",
    );
    expect(JSON.stringify(plan.rows)).toContain("records_owner");
    expect(await getStore().notesFor("fixture-50000")).toHaveLength(1);
    await getStore().addNote(
      "fixture-50000",
      "New note",
      "Appended independently",
    );
    expect(await getStore().notesFor("fixture-50000")).toHaveLength(2);
    expect(await getStore().notesFor("fixture-50001")).toHaveLength(1);
    const count = await db.query<{ count: number }>(
      "SELECT count(*)::integer AS count FROM lung_learn.records WHERE collection = 'notes' AND id LIKE 'scale-%'",
    );
    expect(count.rows[0].count).toBe(100000);
  }, 30_000);

  it("can reapply the schema without importing legacy records again", async () => {
    await db.exec(await readFile("db/production-store.sql", "utf8"));
    expect(await getStore().notesFor(userId)).toHaveLength(6);
  });

  it("aggregates finances independently of the 1,000-row review limit", async () => {
    await db.exec(`INSERT INTO lung_learn.records (id,collection,data)
      SELECT 'subscription-fixture-' || i, 'subscriptions', jsonb_build_object('id','sub-' || i,'userId','subscriber-' || i,'plan','standard','status','active','priceCents',999) FROM generate_series(1,1200) i;`);
    await getStore().setExpense(
      "Infrastructure",
      5000,
      "Synthetic fixture",
      true,
    );
    const totals = await getFinanceSummary();
    expect(totals.activeStandard).toBe(1201);
    expect(totals.recurringCents).toBe(1200 * 999 + 1000);
    expect(totals.actualExpenseCents).toBe(5000);
  });

  it("serializes competing password changes and invalidates sessions across connections", async () => {
    const credentials = {
      email: "security-sql@example.test",
      password,
      ip: "security-sql",
    };
    const user = await getStore().register(credentials);
    const first = await getStore().login(credentials),
      second = await getStore().login(credentials);
    if (!user.user || !first.token || !second.token)
      throw new Error("security SQL fixture failed");
    await getStore().addNote(user.user.id, "Persisted", "Keep learning");
    const alternatives = ["replacement-sql-first", "replacement-sql-second"];
    const results = await Promise.all(
      alternatives.map((newPassword) =>
        getStore().secureAccount(first.token!, {
          action: "password",
          currentPassword: password,
          newPassword,
        }),
      ),
    );
    expect(results.filter((result) => "ok" in result)).toHaveLength(1);
    expect(
      results.filter((result) => "status" in result && result.status === 401),
    ).toHaveLength(1);
    await closeStore();
    expect(await getStore().userForToken(first.token)).toBeNull();
    expect(await getStore().userForToken(second.token)).toBeNull();
    expect(await getStore().notesFor(user.user.id)).toHaveLength(1);
    const winner = alternatives[results.findIndex((result) => "ok" in result)];
    const login = await getStore().login({ ...credentials, password: winner });
    if (!login.token) throw new Error("updated password did not persist");
    expect(
      await getStore().secureAccount(login.token, {
        action: "revoke",
        currentPassword: winner,
      }),
    ).toEqual({ ok: true });
    await closeStore();
    expect(await getStore().userForToken(login.token)).toBeNull();
    expect(await getStore().notesFor(userId)).toHaveLength(6);
  });

  it("fails closed on Vercel without a durable database", () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("VERCEL", "1");
    expect(accountsAvailable()).toBe(false);
  });
});
