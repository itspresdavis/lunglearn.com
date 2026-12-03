import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const run = promisify(execFile);
const script = fileURLToPath(
  new URL("../scripts/check-hosted-public.mjs", import.meta.url),
);

async function check(intakeEnabled: boolean, ...options: string[]) {
  const requests: string[] = [];
  const server = createServer((request, response) => {
    const path = request.url ?? "/";
    requests.push(`${request.method} ${path}`);
    if (request.headers.cookie || request.headers.authorization) {
      response.writeHead(400).end();
    } else if (path === "/api/features") {
      response
        .writeHead(200, { "cache-control": "no-store" })
        .end(JSON.stringify({ accounts: false }));
    } else if (path === "/api/ops/corrections") {
      response
        .writeHead(intakeEnabled ? 401 : 503, {
          "cache-control": "private, no-store",
        })
        .end();
    } else if (path === "/admin/editorial") {
      response
        .writeHead(307, { location: "/sign-in?next=/admin/editorial" })
        .end();
    } else if (path === "/robots.txt") {
      response.end("User-agent: *\nDisallow: /admin\n");
    } else if (path === "/sitemap.xml") {
      response.end("<urlset></urlset>");
    } else {
      response.setHeader("content-type", "text/html");
      response.end(
        `<h1>Lung Learn</h1>${
          path !== "/report"
            ? ""
            : intakeEnabled
              ? "<form><button>Send report</button></form>"
              : "<h2>Online reporting is not available yet</h2>"
        }`,
      );
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Missing fixture port");
    const result = await run(process.execPath, [
      script,
      `http://127.0.0.1:${address.port}`,
      ...options,
    ]).then(
      ({ stdout }) => ({ code: 0, stdout }),
      (error) => ({ code: error.code, stdout: error.stdout }),
    );
    return { ...result, report: JSON.parse(result.stdout), requests };
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

describe("read-only hosted deployment check", () => {
  it("accepts the declared configuration and leaves the sign-in redirect unfollowed", async () => {
    const result = await check(
      true,
      "--expect-accounts=disabled",
      "--require-corrections",
    );
    expect(result.code).toBe(0);
    expect(result.report.requirements).toEqual({
      expectedAccountConfiguration: true,
      correctionIntake: true,
    });
    expect(result.requests).toContain("GET /admin/editorial");
    expect(result.requests.every((entry) => entry.startsWith("GET "))).toBe(
      true,
    );
    expect(result.requests.some((entry) => entry.includes("/sign-in"))).toBe(
      false,
    );
  });

  it("reports reachable education and fails the launch requirement when correction intake is off", async () => {
    const result = await check(false, "--require-corrections");
    expect(result.code).toBe(1);
    expect(result.report.checks).toContainEqual({
      path: "/atlas",
      status: 200,
      passed: true,
    });
    expect(result.report.observed).toMatchObject({
      correctionIntake: "unavailable",
    });
    expect(result.report.requirements).toEqual({ correctionIntake: false });
  });
});
