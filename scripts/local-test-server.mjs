import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { stripVTControlCharacters } from "node:util";

/** Start the built Next.js app on a port chosen by the local OS. */
export async function startLocalTestServer(overrides = {}) {
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      "0",
    ],
    {
      env: {
        ...process.env,
        NODE_ENV: "production",
        NEXT_TELEMETRY_DISABLED: "1",
        VERCEL: "",
        VERCEL_ENV: "",
        ACCOUNTS_ENABLED: "false",
        CEU_ORGANIZER_ENABLED: "false",
        CORRECTION_INTAKE_ENABLED: "false",
        RETENTION_ENABLED: "false",
        DATABASE_URL: "",
        ...overrides,
      },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  let origin;
  let output = "";
  let startupError;
  let closed = false;
  const stopped = new Promise((resolve) =>
    server.once("close", () => {
      closed = true;
      resolve();
    }),
  );
  server.on("error", (error) => {
    startupError = error;
  });
  server.stdout.setEncoding("utf8").on("data", (chunk) => {
    process.stdout.write(chunk);
    if (origin) return;
    output = (output + stripVTControlCharacters(chunk)).slice(-4096);
    // Next prints the bound address after the OS assigns a port.
    origin = /Local:\s+(http:\/\/127\.0\.0\.1:\d+)\s*\r?\n/.exec(output)?.[1];
  });

  const stop = async () => {
    if (closed) return;
    server.kill("SIGTERM");
    const force = setTimeout(() => server.kill("SIGKILL"), 5000);
    try {
      await stopped;
    } finally {
      clearTimeout(force);
    }
  };

  try {
    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
      if (startupError) throw startupError;
      if (closed || server.exitCode !== null || server.signalCode !== null)
        throw new Error("Next exited before startup. Run npm run build first.");
      if (origin) {
        const response = await fetch(origin, {
          method: "HEAD",
          redirect: "manual",
          signal: AbortSignal.timeout(2000),
        }).catch(() => null);
        if (response?.ok) return { origin, stop };
      }
      await delay(150);
    }
    throw new Error(
      "The local Next server did not become ready within 30 seconds.",
    );
  } catch (error) {
    await stop();
    throw error;
  }
}
