import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  accountsAvailable,
  closeStore,
  getStore,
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
      "SELECT data FROM lung_learn.application_state WHERE id = 1",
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

  it("fails closed on Vercel without a durable database", () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("VERCEL", "1");
    expect(accountsAvailable()).toBe(false);
  });
});
