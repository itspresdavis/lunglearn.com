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
  ["node_modules/next/dist/bin/next", "start", "--port", "3102"],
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
}
try {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      if ((await fetch(origin)).ok) break;
    } catch {
      /* Server is starting. */
    }
    if (attempt === 59) throw new Error("Local server did not start");
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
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
      sourceHref: "/academy",
    },
  });
  await check("save lesson progress", "/api/study", {
    body: {
      action: "complete",
      lessonSlug: "foundations/cardiopulmonary-terminology",
    },
  });
  await check("read persisted study work", "/api/study", {
    verify: (data) =>
      data?.notes.length === 1 &&
      data.cards.length === 1 &&
      data.progress.length === 1,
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
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  server.kill("SIGTERM");
  await new Promise((resolve) => server.once("exit", resolve));
  await socket.stop();
  await db.close();
}
