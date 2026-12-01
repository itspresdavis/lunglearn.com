import { describe, expect, it } from "vitest";
import { Store, emptyDatabase } from "@/server/store";
import { decryptBytes, hotp } from "@/server/crypto";
import { accountSecuritySchema } from "@/lib/account-security";
import { schemas } from "@/server/request-schemas";

async function fixture() {
  let db = emptyDatabase();
  const store = new Store({
    read: () => db,
    write: (next) => {
      db = next;
    },
    readFile: () => null,
    writeFile: () => {},
    removeFile: () => {},
  });
  const credentials = {
    email: "security@example.test",
    password: "test-password-only",
    ip: "test",
  };
  const created = await store.register(credentials);
  if (!created.user) throw new Error("Fixture registration failed");
  const first = await store.login(credentials);
  const second = await store.login(credentials);
  if (!first.token || !second.token) throw new Error("Fixture login failed");
  store.beginMfa(created.user.id);
  const secret = decryptBytes(
    Buffer.from(db.users[0].mfaPendingSecret!, "base64"),
  );
  const now = Math.floor(Date.now() / 30_000) * 30_000;
  const code = hotp(secret, Math.floor(now / 30_000));
  expect(
    store.confirmMfa(created.user.id, code, first.token, now),
  ).toMatchObject({ ok: true });
  return {
    store,
    credentials,
    first: first.token,
    second: second.token,
    secret,
    now,
    db,
  };
}

describe("account security regressions", () => {
  it("invalidates other sessions when an authenticator is confirmed", async () => {
    const f = await fixture();
    expect(f.store.userForToken(f.first, f.now)?.mfa).toBe(true);
    expect(f.store.userForToken(f.second, f.now)).toBeNull();
  });
  it("accepts a TOTP only once across separate login challenges", async () => {
    const f = await fixture();
    const now = f.now + 30_000;
    const a = await f.store.login({ ...f.credentials, now });
    const b = await f.store.login({ ...f.credentials, now });
    if (!a.challenge || !b.challenge) throw new Error("Missing challenges");
    const code = hotp(f.secret, Math.floor(now / 30_000));
    expect(
      f.store.completeMfaLogin({
        challenge: a.challenge,
        code,
        ip: "test",
        now,
      }),
    ).toHaveProperty("token");
    expect(
      f.store.completeMfaLogin({
        challenge: b.challenge,
        code,
        ip: "other-network",
        now,
      }),
    ).toHaveProperty("error");
  });
  it("requires a current owned session before replacing an authenticator", async () => {
    const f = await fixture();
    const pending = await f.store.login({ ...f.credentials, now: f.now });
    if (!pending.challenge) throw new Error("Missing challenge");
    f.store.beginMfa(f.db.users[0].id);
    const nextSecret = decryptBytes(
      Buffer.from(f.db.users[0].mfaPendingSecret!, "base64"),
    );
    const code = hotp(nextSecret, f.now / 30_000);
    expect(
      f.store.confirmMfa(f.db.users[0].id, code, f.second, f.now),
    ).toHaveProperty("error");
    expect(f.db.users[0].authVersion).toBe(1);
    expect(
      f.store.confirmMfa(f.db.users[0].id, code, "unrelated-session", f.now),
    ).toHaveProperty("error");
    expect(
      f.store.confirmMfa(f.db.users[0].id, code, f.first, f.now),
    ).toMatchObject({ ok: true });
    expect(f.db.users[0].authVersion).toBe(2);
    expect(
      f.store.completeMfaLogin({
        challenge: pending.challenge,
        code,
        ip: "old-challenge",
        now: f.now,
      }),
    ).toHaveProperty("error");
  });
  it("limits authenticator attempts across different networks", async () => {
    const f = await fixture();
    const challenge = await f.store.login({ ...f.credentials, now: f.now });
    if (!challenge.challenge) throw new Error("Missing challenge");
    for (let index = 0; index < 6; index++) {
      expect(
        f.store.completeMfaLogin({
          challenge: challenge.challenge,
          code: "invalid",
          ip: `network-${index}`,
          now: f.now,
        }),
      ).toHaveProperty("error");
    }
    expect(
      f.store.completeMfaLogin({
        challenge: challenge.challenge,
        code: hotp(f.secret, f.now / 30_000 + 1),
        ip: "new-network",
        now: f.now + 30_000,
      }),
    ).toMatchObject({ status: 429 });
  });
  it("accepts a manually authored card without a source page", () => {
    expect(
      schemas.study.safeParse({
        action: "card",
        front: "Question",
        back: "Answer",
        sourceHref: null,
      }).success,
    ).toBe(true);
  });
});

describe("account credential and session controls", () => {
  const replacement = "new-test-only-passphrase";
  async function plainFixture() {
    const db = emptyDatabase();
    const store = new Store({
      read: () => db,
      write: () => {},
      readFile: () => null,
      writeFile: () => {},
      removeFile: () => {},
    });
    const credentials = {
      email: "owner@example.test",
      password: "old-test-only-passphrase",
      ip: "fixture",
    };
    const other = {
      email: "other@example.test",
      password: "other-test-only-password",
      ip: "other",
    };
    await store.register(credentials);
    await store.register(other);
    const a = await store.login(credentials),
      b = await store.login(credentials),
      c = await store.login(other);
    if (!a.token || !b.token || !c.token)
      throw new Error("fixture login failed");
    return {
      store,
      db,
      credentials,
      other,
      a: a.token,
      b: b.token,
      c: c.token,
    };
  }
  it("changes only the token owner password and revokes every older session", async () => {
    const f = await plainFixture();
    const oldHash = f.db.users[0].passwordHash;
    f.store.addNote(f.db.users[0].id, "Saved learning", "Keep this");
    expect(
      await f.store.secureAccount(f.a, {
        action: "password",
        currentPassword: f.credentials.password,
        newPassword: replacement,
      }),
    ).toEqual({ ok: true });
    expect(f.db.users[0].passwordHash).not.toBe(oldHash);
    expect(f.db.users[0].passwordHash).not.toContain(replacement);
    expect(f.store.userForToken(f.a)).toBeNull();
    expect(f.store.userForToken(f.b)).toBeNull();
    expect(f.store.userForToken(f.c)?.user.email).toBe(f.other.email);
    expect(await f.store.login(f.credentials)).toHaveProperty("error");
    expect(
      await f.store.login({ ...f.credentials, password: replacement }),
    ).toHaveProperty("token");
    expect(f.store.notesFor(f.db.users[0].id)).toHaveLength(1);
    expect(JSON.stringify(f.db.audits)).not.toContain(f.credentials.password);
    expect(JSON.stringify(f.db.audits)).not.toContain(replacement);
  });
  it("revokes all sessions without changing password, membership or saved work", async () => {
    const f = await plainFixture();
    const hash = f.db.users[0].passwordHash;
    const subscription = structuredClone(f.db.subscriptions);
    f.db.users[0].mfaPendingSecret = "unconfirmed enrollment";
    expect(
      await f.store.secureAccount(f.a, {
        action: "revoke",
        currentPassword: f.credentials.password,
      }),
    ).toEqual({ ok: true });
    expect(f.db.users[0]).toMatchObject({
      passwordHash: hash,
      authVersion: 1,
      mfaPendingSecret: null,
    });
    expect(f.db.subscriptions).toEqual(subscription);
    expect(f.store.userForToken(f.b)).toBeNull();
    expect(await f.store.login(f.credentials)).toHaveProperty("token");
  });
  it("requires the current password even when another user's valid credentials are supplied", async () => {
    const f = await plainFixture();
    expect(
      await f.store.secureAccount(f.a, {
        action: "password",
        currentPassword: f.other.password,
        newPassword: replacement,
      }),
    ).toMatchObject({ status: 403 });
    expect(f.store.userForToken(f.b)).not.toBeNull();
    expect(await f.store.login(f.other)).toHaveProperty("token");
    expect(f.db.users.every((u) => !u.authVersion)).toBe(true);
  });
  it("rejects invalid, expired, pending and version-revoked sessions at the persistence boundary", async () => {
    const f = await plainFixture();
    const action = {
      action: "revoke" as const,
      currentPassword: f.credentials.password,
    };
    expect(await f.store.secureAccount("unknown", action)).toMatchObject({
      status: 401,
    });
    const session = f.db.sessions[0];
    const now = Date.now();
    session.expiresAt = new Date(now).toISOString();
    expect(await f.store.secureAccount(f.a, action, now)).toMatchObject({
      status: 401,
    });
    expect(f.store.userForToken(f.a, now)).toBeNull();
    const remaining = f.db.sessions.find((s) => s.userId === f.db.users[0].id)!;
    remaining.mfaPending = true;
    expect(await f.store.secureAccount(f.b, action)).toMatchObject({
      status: 401,
    });
    remaining.mfaPending = false;
    f.db.users[0].authVersion = 1;
    expect(await f.store.secureAccount(f.b, action)).toMatchObject({
      status: 401,
    });
  });
  it("rejects unchanged passwords and caps repeated verification attempts across sessions", async () => {
    const f = await plainFixture();
    expect(
      await f.store.secureAccount(f.a, {
        action: "password",
        currentPassword: f.credentials.password,
        newPassword: f.credentials.password,
      }),
    ).toMatchObject({ status: 400 });
    for (let i = 0; i < 4; i++)
      expect(
        await f.store.secureAccount(i % 2 ? f.a : f.b, {
          action: "revoke",
          currentPassword: "incorrect",
        }),
      ).toMatchObject({ status: 403 });
    expect(
      await f.store.secureAccount(f.b, {
        action: "revoke",
        currentPassword: f.credentials.password,
      }),
    ).toMatchObject({ status: 429 });
    expect(f.store.userForToken(f.a)).not.toBeNull();
    expect(
      await f.store.secureAccount(f.c, {
        action: "revoke",
        currentPassword: f.other.password,
      }),
    ).toEqual({ ok: true });
  });
  it("requires an unused current MFA code and invalidates outstanding challenges", async () => {
    const f = await fixture();
    const now = f.now + 30_000;
    const challenge = await f.store.login({ ...f.credentials, now });
    expect(
      await f.store.secureAccount(
        f.first,
        { action: "revoke", currentPassword: f.credentials.password },
        now,
      ),
    ).toMatchObject({ status: 403 });
    expect(
      await f.store.secureAccount(
        f.first,
        {
          action: "revoke",
          currentPassword: f.credentials.password,
          code: hotp(f.secret, f.now / 30_000),
        },
        now,
      ),
    ).toMatchObject({ status: 403 });
    const code = hotp(f.secret, now / 30_000);
    expect(
      await f.store.secureAccount(
        f.first,
        {
          action: "password",
          currentPassword: f.credentials.password,
          newPassword: replacement,
          code,
        },
        now,
      ),
    ).toEqual({ ok: true });
    expect(f.db.users[0].mfaEnabled).toBe(true);
    expect(
      f.store.completeMfaLogin({
        challenge: challenge.challenge!,
        code: hotp(f.secret, now / 30_000 + 1),
        ip: "test",
        now: now + 30_000,
      }),
    ).toHaveProperty("error");
    const next = await f.store.login({
      ...f.credentials,
      password: replacement,
      now,
    });
    expect(next).toHaveProperty("challenge");
    expect(
      f.store.completeMfaLogin({
        challenge: next.challenge!,
        code,
        ip: "test",
        now,
      }),
    ).toHaveProperty("error");
    expect(
      f.store.completeMfaLogin({
        challenge: next.challenge!,
        code: hotp(f.secret, now / 30_000 + 1),
        ip: "test",
        now: now + 30_000,
      }),
    ).toHaveProperty("token");
  });
  it("rejects ownership injection and invalid actions even when called directly", async () => {
    const f = await plainFixture();
    const input = {
      action: "revoke" as const,
      currentPassword: f.credentials.password,
      userId: f.db.users[1].id,
    };
    expect(accountSecuritySchema.safeParse(input).success).toBe(false);
    expect(await f.store.secureAccount(f.a, input)).toMatchObject({
      status: 400,
    });
    for (const newPassword of ["", "short", "a".repeat(257)])
      expect(
        accountSecuritySchema.safeParse({
          action: "password",
          currentPassword: "current",
          newPassword,
        }).success,
      ).toBe(false);
    expect(
      accountSecuritySchema.parse({
        action: "password",
        currentPassword: "  current  ",
        newPassword: "  intentional spaces  ",
      }),
    ).toMatchObject({
      currentPassword: "  current  ",
      newPassword: "  intentional spaces  ",
    });
  });
});
