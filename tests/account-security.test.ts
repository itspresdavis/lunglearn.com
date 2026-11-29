import { describe, expect, it } from "vitest";
import { Store, emptyDatabase } from "@/server/store";
import { decryptBytes, hotp } from "@/server/crypto";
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
