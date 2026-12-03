import { parseArgs } from "node:util";

const usage =
  "Usage: node scripts/check-hosted-public.mjs <origin> [--expect-accounts=enabled|disabled] [--require-corrections]";

let origin;
let expectedAccounts;
let requireCorrections;
try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      "expect-accounts": { type: "string" },
      "require-corrections": { type: "boolean", default: false },
    },
  });
  const target = new URL(positionals[0]);
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(
    target.hostname,
  );
  if (
    positionals.length !== 1 ||
    (target.protocol !== "https:" &&
      !(loopback && target.protocol === "http:")) ||
    target.username ||
    target.password ||
    target.pathname !== "/" ||
    target.search ||
    target.hash
  ) {
    throw new Error("Expected a deployment origin");
  }
  expectedAccounts = values["expect-accounts"];
  if (expectedAccounts && !["enabled", "disabled"].includes(expectedAccounts))
    throw new Error("Unexpected account state");
  requireCorrections = values["require-corrections"];
  origin = target.origin;
} catch {
  console.error(usage);
  process.exit(2);
}

const education = [
  "/",
  "/students",
  "/professionals",
  "/patients",
  "/educators",
  "/academy",
  "/atlas",
  "/practice",
  "/pricing",
];
const readOnlyPaths = [
  ...education,
  "/report",
  "/api/features",
  "/api/ops/corrections",
  "/admin/editorial",
  "/robots.txt",
  "/sitemap.xml",
];
const headersOnly = new Set(["/api/ops/corrections", "/admin/editorial"]);
const results = new Map();

async function read(path) {
  try {
    const response = await fetch(new URL(path, origin), {
      method: "GET",
      credentials: "omit",
      redirect: "manual",
      signal: AbortSignal.timeout(12_000),
    });
    let body = "";
    if (headersOnly.has(path)) await response.body?.cancel();
    else body = await response.text();
    return { status: response.status, headers: response.headers, body };
  } catch {
    return { status: null, headers: new Headers(), body: "" };
  }
}

for (let offset = 0; offset < readOnlyPaths.length; offset += 4) {
  await Promise.all(
    readOnlyPaths.slice(offset, offset + 4).map(async (path) => {
      results.set(path, await read(path));
    }),
  );
}

const noStore = (response) =>
  /(?:^|,)\s*no-store\s*(?:,|$)/i.test(
    response.headers.get("cache-control") ?? "",
  );
const htmlPage = (response) =>
  response.status === 200 &&
  (response.headers.get("content-type") ?? "").includes("text/html") &&
  /<h1\b/i.test(response.body);
const accounts = results.get("/api/features");
let accountsState = "unknown";
try {
  const { accounts: enabled } = JSON.parse(accounts.body);
  if (
    accounts.status === 200 &&
    noStore(accounts) &&
    typeof enabled === "boolean"
  )
    accountsState = enabled ? "enabled" : "disabled";
} catch {
  // Unrecognized responses become a failed check without printing their body.
}

const report = results.get("/report");
const intakeState = !htmlPage(report)
  ? "unknown"
  : /<button\b[^>]*>\s*Send report\s*<\/button>/i.test(report.body)
    ? "form available"
    : report.body.includes("Online reporting is not available yet")
      ? "unavailable"
      : "unknown";
const queue = results.get("/api/ops/corrections");
const queueState = !noStore(queue)
  ? "unknown"
  : queue.status === 401
    ? "authentication required"
    : queue.status === 503
      ? "unavailable"
      : "unknown";
const admin = results.get("/admin/editorial");
let adminRedirectsToSignIn = false;
const location = admin.headers.get("location");
if (location && [301, 302, 303, 307, 308].includes(admin.status)) {
  try {
    const target = new URL(location, origin);
    adminRedirectsToSignIn =
      target.origin === origin && target.pathname === "/sign-in";
  } catch {
    // A malformed redirect cannot verify the sign-in gate.
  }
}

const robots = results.get("/robots.txt");
const sitemap = results.get("/sitemap.xml");
const passed = new Map([
  ...education.map((path) => [path, htmlPage(results.get(path))]),
  ["/report", intakeState !== "unknown"],
  ["/api/features", accountsState !== "unknown"],
  ["/api/ops/corrections", queueState !== "unknown"],
  ["/admin/editorial", adminRedirectsToSignIn],
  ["/robots.txt", robots.status === 200 && /^User-agent:/im.test(robots.body)],
  ["/sitemap.xml", sitemap.status === 200 && /<urlset\b/.test(sitemap.body)],
]);
const checks = readOnlyPaths.map((path) => ({
  path,
  status: results.get(path).status,
  passed: passed.get(path),
}));
const requirements = {};
if (expectedAccounts)
  requirements.expectedAccountConfiguration =
    accountsState === expectedAccounts;
if (requireCorrections)
  requirements.correctionIntake =
    intakeState === "form available" &&
    queueState === "authentication required";

console.log(
  JSON.stringify(
    {
      checkedAt: new Date().toISOString(),
      origin,
      checks,
      observed: {
        accounts: accountsState,
        correctionIntake: intakeState,
        correctionQueue: queueState,
      },
      requirements,
      scope:
        "Anonymous HTTP reads and configuration signals only. Hosted writes, persistence, restore, and monitoring require separate evidence.",
    },
    null,
    2,
  ),
);
if (
  checks.some((check) => !check.passed) ||
  Object.values(requirements).includes(false)
)
  process.exitCode = 1;
