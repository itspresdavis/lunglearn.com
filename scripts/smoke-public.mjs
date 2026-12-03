import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
const target = new URL(process.env.SMOKE_ORIGIN || "http://127.0.0.1:3101");
const origin = target.origin;
// This suite contains write-rejection probes. Never aim it at a hosted service.
if (
  !["http:", "https:"].includes(target.protocol) ||
  !["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) ||
  target.username ||
  target.password
)
  throw new Error(
    "Public smoke mutation probes are restricted to loopback hosts. Use a GET-only check for production.",
  );
const request = (path, options) =>
  fetch(origin + path, {
    ...options,
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
const manifest = JSON.parse(
  await readFile(".next/prerender-manifest.json", "utf8"),
);
const pressureLesson =
  "/academy/gases-and-ventilation/ventilation-pressure-patterns";
const simulatorPaths = [
  "/simulator",
  "/simulator/ventilator",
  "/simulator/ventilator?scenario=high-resistance&lesson=ventilation-pressure-patterns",
  "/simulator/blood-gas",
  "/simulator/scenarios",
  "/simulator/challenges",
  "/simulator/modes",
  "/simulator/equipment",
  pressureLesson,
];
const sitemapResponse = await request("/sitemap.xml");
const sitemapBody = await sitemapResponse.text();
const sitemapPaths = new Set(
  Array.from(
    sitemapBody.matchAll(/<loc>([^<]+)<\/loc>/g),
    ([, url]) => new URL(url).pathname,
  ),
);
const previewBuild =
  process.env.VERCEL_ENV !== undefined &&
  process.env.VERCEL_ENV !== "production";
function isSimulatorPath(path) {
  return (
    path === "/simulator" ||
    path.startsWith("/simulator/") ||
    path === pressureLesson
  );
}
function simulatorIndexingMatches(path, body) {
  const pathname = new URL(path, origin).pathname;
  if (!isSimulatorPath(pathname)) return true;

  const draft = body.includes('aria-label="Editorial status"');
  const approved = body.includes("<span>Approved for publication</span>");
  const published = /<span>Published \d{4}-\d{2}-\d{2}<\/span>/.test(body);
  const landing = pathname === "/simulator";
  const states = Number(draft) + Number(approved) + Number(published);
  if (!landing && states !== 1) return false;

  const robots = body
    .match(/<meta name="robots" content="([^"]+)"/)?.[1]
    .split(",")
    .map((value) => value.trim());
  const canonical = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const indexable = !landing && published;
  return Boolean(
    canonical &&
    new URL(canonical, origin).pathname === pathname &&
    robots?.includes(indexable ? "index" : "noindex") &&
    !robots.includes(indexable ? "noindex" : "index") &&
    sitemapPaths.has(pathname) === (indexable && !previewBuild),
  );
}

const paths = [
  ...new Set([
    ...Object.keys(manifest.routes).filter((path) => !path.startsWith("/api/")),
    ...simulatorPaths,
    "/search?q=oxygen",
    "/atlas",
    "/atlas?structure=fma-7394",
    "/atlas?mode=guided&tour=landmarks",
    "/atlas?mode=guided&tour=pulmonary-circulation&view=text",
    "/atlas?mode=guided&tour=pulmonary-circulation&view=3d",
    "/atlas?mode=guided&tour=heart-chambers&view=text",
    "/atlas?structure=fma-9291&view=3d",
    "/search?q=hemodynamics",
    "/atlas?mode=practice",
    "/atlas?mode=practice&view=text",
    "/atlas?structure=unknown&mode=unknown",
    "/atlas/physiology",
    "/atlas/physiology?study=gas-exchange",
    "/atlas/physiology?study=blood-flow",
    "/learn",
    "/study",
    "/resources",
    "/professionals/organizer",
    "/api/features",
    "/sign-in",
    "/robots.txt",
    "/sitemap.xml",
    "/api/search?q=oxygen",
    "/academy/gases-and-ventilation/oxygen-content-and-delivery",
  ]),
];
const testedPaths = new Set(
  paths.map((path) => new URL(path, origin).pathname),
);
const results = [];
for (let offset = 0; offset < paths.length; offset += 6) {
  await Promise.all(
    paths.slice(offset, offset + 6).map(async (path) => {
      const started = performance.now();
      const response =
        path === "/sitemap.xml" ? sitemapResponse : await request(path);
      const body =
        path === "/sitemap.xml" ? sitemapBody : await response.text();
      const valid =
        response.status === (path === "/_not-found" ? 404 : 200) &&
        (response.headers.get("content-type")?.includes("text/html")
          ? body.includes("<h1") || path === "/opengraph-image"
          : body.length > 0) &&
        (path !== "/professionals/organizer" ||
          (body.includes("Organizer not yet available") &&
            /name="robots" content="[^"]*noindex/.test(body))) &&
        simulatorIndexingMatches(path, body) &&
        (path !== "/sitemap.xml" ||
          Array.from(sitemapPaths).every(
            (entry) => !isSimulatorPath(entry) || testedPaths.has(entry),
          )) &&
        (path !== "/api/features" ||
          (JSON.parse(body).accounts === false &&
            response.headers.get("cache-control")?.includes("no-store")));
      results.push({
        path,
        status: response.status,
        milliseconds: Math.round(performance.now() - started),
        passed: valid,
      });
    }),
  );
}
const rejected = await request("/api/study", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    action: "note",
    title: "Unavailable probe",
    body: "No account write should occur",
  }),
});
results.push({
  path: "POST /api/study (no production database)",
  status: rejected.status,
  passed: rejected.status === 503,
});
const securityUnavailable = await request("/api/account/security", {
  method: "POST",
  headers: { "content-type": "application/json", origin },
  body: JSON.stringify({
    action: "revoke",
    currentPassword: "unavailable-probe",
  }),
});
results.push({
  path: "POST /api/account/security (no production database)",
  status: securityUnavailable.status,
  passed:
    securityUnavailable.status === 503 &&
    securityUnavailable.headers.get("cache-control")?.includes("no-store") &&
    !securityUnavailable.headers.has("set-cookie"),
});
const ceUnavailable = await request("/api/professional/education");
results.push({
  path: "GET /api/professional/education (disabled)",
  status: ceUnavailable.status,
  passed:
    ceUnavailable.status === 503 &&
    ceUnavailable.headers.get("cache-control")?.includes("no-store"),
});
const video = await request(
  "/api/lesson-video?videoId=quiet-breath-nhlbi&lessonId=cardiopulmonary%2Fmechanics-of-breathing&blockId=quiet-breath-pressure-gradient",
);
results.push({
  path: "GET /api/lesson-video (candidate without approval)",
  status: video.status,
  passed:
    video.status === 404 &&
    video.headers.get("cache-control")?.includes("no-store") &&
    (await video.text()) === "",
});
const correction = await request("/api/reports", {
  method: "POST",
  headers: { origin, "content-type": "application/json" },
  body: "{}",
});
const ownerQueue = await request("/api/ops/corrections");
for (const [path, response] of [
  ["POST /api/reports (unconfigured)", correction],
  ["GET /api/ops/corrections (unconfigured)", ownerQueue],
]) {
  results.push({
    path,
    status: response.status,
    passed:
      response.status === 503 &&
      response.headers.get("cache-control")?.includes("no-store"),
  });
}
// Public launch policy must fail closed even without database/payment credentials.
for (const path of ["/api/billing/checkout", "/api/verification"]) {
  const response = await request(path, {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ plan: "student_plus" }),
  });
  results.push({
    path: `POST ${path} (free launch)`,
    status: response.status,
    passed:
      response.status === 410 &&
      response.headers.get("cache-control")?.includes("no-store"),
  });
}
const freePage = await request("/pricing");
const freeHtml = await freePage.text();
results.push({
  path: "/pricing (no sales)",
  status: freePage.status,
  passed:
    freePage.ok &&
    freeHtml.includes("No") &&
    freeHtml.includes("paid membership or subscription is required") &&
    !freeHtml.includes("$45") &&
    !freeHtml.includes("$20") &&
    !freeHtml.includes("Try Student Plus"),
});
const reportPath =
  process.env.SMOKE_REPORT || "test-results/local-public-results.json";
await mkdir(dirname(reportPath), { recursive: true });
await writeFile(
  reportPath,
  JSON.stringify(
    { testedAt: new Date().toISOString(), origin, results },
    null,
    2,
  ) + "\n",
);
const failures = results.filter((result) => !result.passed);
console.log(JSON.stringify({ checks: results.length, failures }, null, 2));
if (failures.length) process.exitCode = 1;
