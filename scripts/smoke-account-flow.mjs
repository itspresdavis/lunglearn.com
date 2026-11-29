import { readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

// Isolated local fixture only. Never points at a hosted database or creates real accounts.
const db = await PGlite.create();
await db.exec(await readFile("db/production-store.sql", "utf8"));
const socket = new PGLiteSocketServer({
  db,
  host: "127.0.0.1",
  port: 55440,
  maxConnections: 3,
});
await socket.start();
const origin = "http://127.0.0.1:3102";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3102",
  ],
  {
    env: {
      ...process.env,
      NODE_ENV: "production",
      VERCEL: "",
      DATABASE_URL: "postgres://postgres:postgres@127.0.0.1:55440/postgres",
      ADMIN_EMAILS: "",
      SESSION_SECRET: randomBytes(32).toString("base64"),
      APP_ENCRYPTION_KEY: randomBytes(32).toString("base64"),
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
server.stdout.resume();
server.stderr.resume();
const results = [];
let cookie = "";
async function check(
  name,
  path,
  { status = 200, body, originHeader = origin, useCookie = true, verify } = {},
) {
  const response = await fetch(origin + path, {
    method: body ? "POST" : "GET",
    redirect: "manual",
    headers: {
      "content-type": "application/json",
      origin: originHeader,
      ...(useCookie && cookie ? { cookie } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => null);
  if (response.status !== status || (verify && !verify(payload)))
    throw new Error(
      `${name}: unexpected response ${response.status}: ${payload?.error ?? "no error detail"}`,
    );
  const nextCookie = response.headers.get("set-cookie");
  if (nextCookie) cookie = nextCookie.split(";")[0];
  results.push({ name, status: response.status, passed: true });
  return payload;
}
try {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null || server.signalCode !== null)
      throw new Error(
        "Local server exited before startup; build the application first.",
      );
    try {
      if ((await fetch(origin)).ok) break;
    } catch {
      /* Server is starting. */
    }
    if (attempt === 59) throw new Error("Local server did not start");
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  await check("runtime account configuration", "/api/features", {
    useCookie: false,
    verify: (data) => data?.accounts === true && Object.keys(data).length === 1,
  });
  const credentials = {
    email: "http-fixture@example.test",
    password: "synthetic-test-password-only",
  };
  await check("registration", "/api/auth/register", { body: credentials });
  await check("session and safe public user", "/api/me", {
    verify: (data) => Boolean(data?.user && !data.user.passwordHash),
  });
  await check("create note", "/api/study", {
    body: { action: "note", title: "HTTP fixture", body: "A saved test note" },
  });
  await check("create flashcard", "/api/study", {
    body: {
      action: "card",
      front: "Test prompt",
      back: "Test answer",
      sourceHref: null,
    },
  });
  await check("save lesson progress", "/api/study", {
    body: {
      action: "complete",
      lessonSlug: "foundations/cardiopulmonary-terminology",
    },
  });
  const saved = await check("read persisted study work", "/api/study", {
    verify: (data) =>
      data?.notes.length === 1 &&
      data.cards.length === 1 &&
      data.progress.length === 1,
  });
  await check("duplicate card preserves existing answer", "/api/study", {
    body: {
      action: "card",
      front: "Test prompt",
      back: "Different draft answer",
      sourceHref: null,
    },
    verify: (data) => data?.added === 0 && data.skipped === 1,
  });
  await check("duplicate does not replace saved answer", "/api/study", {
    verify: (data) =>
      data?.cards.length === 1 && data.cards[0].back === "Test answer",
  });
  const card = saved.cards[0];
  await check("review own flashcard", "/api/study", {
    body: { action: "review", cardId: card.id, grade: 3, expectedRevision: 0 },
    verify: (data) => data?.card.revision === 1,
  });
  await check("reject duplicate review revision", "/api/study", {
    status: 409,
    body: { action: "review", cardId: card.id, grade: 5, expectedRevision: 0 },
  });
  const practice = {
    action: "practice",
    attemptId: "94e519ad-187c-4c63-9a04-80c7ed1202b7",
    items: [
      {
        questionId: "q1",
        questionVersion: 1,
        selectedIndex: null,
        missed: false,
      },
    ],
  };
  await check("save versioned practice answers", "/api/study", {
    body: practice,
    verify: (data) => data?.ok && data.duplicate === false,
  });
  await check("retry practice without duplicate marks", "/api/study", {
    body: practice,
    verify: (data) => data?.ok && data.duplicate === true,
  });
  await check("reject changed practice retry", "/api/study", {
    status: 409,
    body: { ...practice, items: [{ ...practice.items[0], selectedIndex: 0 }] },
  });
  await check("reject stale question version", "/api/study", {
    status: 409,
    body: {
      ...practice,
      items: [{ ...practice.items[0], questionVersion: 999 }],
    },
  });
  await check("reject invalid answer index", "/api/study", {
    status: 400,
    body: { ...practice, items: [{ ...practice.items[0], selectedIndex: 20 }] },
  });
  await check("reject repeated question in a set", "/api/study", {
    status: 400,
    body: { ...practice, items: [...practice.items, ...practice.items] },
  });
  const practiceRows = await db.query(
    "SELECT data FROM lung_learn.records WHERE collection = 'practice'",
  );
  if (
    practiceRows.rows.length !== 1 ||
    practiceRows.rows[0].data.missed !== true
  )
    throw new Error("Practice scoring or duplicate protection failed");
  const ownerCookie = cookie;
  await check("register second learner", "/api/auth/register", {
    useCookie: false,
    body: {
      email: "other-http-fixture@example.test",
      password: credentials.password,
    },
  });
  await check("second learner has isolated study work", "/api/study", {
    verify: (data) =>
      data?.notes.length === 0 &&
      data.cards.length === 0 &&
      data.progress.length === 0,
  });
  await check("reject cross-user card mutation", "/api/study", {
    status: 404,
    body: { action: "review", cardId: card.id, grade: 5, expectedRevision: 1 },
  });
  await check(
    "practice attempt IDs are scoped to the signed-in learner",
    "/api/study",
    {
      body: practice,
      verify: (data) => data?.ok && data.duplicate === false,
    },
  );
  cookie = ownerCookie;
  await check("owner work unchanged by rejected mutation", "/api/study", {
    verify: (data) =>
      data?.cards[0].revision === 1 &&
      data.cards[0].repetitions === 1 &&
      data.notes.length === 1,
  });
  await check("reject malformed note", "/api/study", {
    status: 400,
    body: { action: "note", title: 123, body: "Invalid" },
  });
  await check("reject external bookmark", "/api/study", {
    status: 400,
    body: { action: "bookmark", title: "Unsafe", href: "//example.test" },
  });
  await check("reject cross-site write", "/api/study", {
    status: 403,
    originHeader: "https://example.test",
    body: { action: "note", title: "No", body: "No" },
  });
  await check("reject oversized body", "/api/study", {
    status: 413,
    body: { action: "note", title: "Large", body: "x".repeat(128001) },
  });
  await check(
    "learner cannot approve verification",
    "/api/admin/verification",
    {
      status: 403,
      body: {
        verificationId: "fixture",
        decision: "approved",
        evidenceHasDates: true,
      },
    },
  );
  const priorCookie = cookie;
  await check("logout", "/api/auth/logout", { body: {} });
  cookie = priorCookie;
  await check("revoked session denied", "/api/study", { status: 401 });
  await check("login", "/api/auth/login", {
    body: credentials,
    useCookie: false,
  });
  await check("saved work survives new session", "/api/study", {
    verify: (data) => data?.notes[0].title === "HTTP fixture",
  });
  await writeFile(
    "docs/quality/account-http-results.json",
    JSON.stringify(
      {
        testedAt: new Date().toISOString(),
        environment:
          "Local Next production build, ephemeral PGlite via loopback transport. Hosted TLS remains unverified.",
        results,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`${results.length} account HTTP checks passed`);
  if (process.env.LUNGLEARN_BROWSER_FIXTURE === "true") {
    console.log(
      "Local synthetic browser fixture ready at " +
        origin +
        "/sign-in. Press Ctrl-C to stop.",
    );
    await new Promise((resolve) => {
      process.once("SIGINT", resolve);
      process.once("SIGTERM", resolve);
    });
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await new Promise((resolve) => {
    if (server.exitCode !== null || server.signalCode !== null)
      return resolve();
    server.once("exit", resolve);
    server.kill("SIGTERM");
  });
  await socket.stop();
  await db.close();
}
