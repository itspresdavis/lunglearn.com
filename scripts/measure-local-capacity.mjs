import { setTimeout as sleep } from "node:timers/promises";

const origin = new URL(process.env.SMOKE_ORIGIN || "http://127.0.0.1:3101");
if (
  origin.protocol !== "http:" ||
  !["127.0.0.1", "[::1]"].includes(origin.hostname) ||
  origin.href !== origin.origin + "/"
)
  throw new Error("Capacity measurements require a loopback HTTP origin.");

const rates = (process.env.LUNGLEARN_LOAD_RATES || "10").split(",").map(Number);
const seconds = Number(process.env.LUNGLEARN_LOAD_SECONDS || "10");
if (
  !rates.length ||
  rates.length > 4 ||
  new Set(rates).size !== rates.length ||
  rates.some((rate) => ![10, 50, 100, 160].includes(rate)) ||
  !Number.isInteger(seconds) ||
  seconds < 1 ||
  seconds > 60
)
  throw new Error(
    "Choose up to four distinct rates from 10,50,100,160 and 1–60 seconds per stage.",
  );

const response = await fetch(new URL("/api/features", origin), {
  redirect: "error",
  signal: AbortSignal.timeout(5_000),
});
if (!response.ok || (await response.json()).accounts !== false)
  throw new Error("Use a local production build with accounts disabled.");

// Repeat the same request mix across builds. The fetch client retrieves these
// documents only and never executes browser scripts or follows redirects.
const workload = [
  "/",
  "/academy",
  "/academy/cardiopulmonary/mechanics-of-breathing",
  "/patients",
  "/calculators/predicted-body-weight",
  "/academy/cardiopulmonary/mechanics-of-breathing",
  "/api/search?q=trachea",
  "/professionals/ce-finder",
  "/atlas?view=text",
  "/learn",
];
const reports = [];
for (const rate of rates) {
  const started = performance.now();
  const inFlight = new Set();
  const measurements = new Map(
    workload.map((path) => [
      path,
      { latencies: [], bytes: 0, errors: 0, capped: 0 },
    ]),
  );
  for (let index = 0; index < rate * seconds; index++) {
    const wait = started + (index * 1000) / rate - performance.now();
    if (wait > 0) await sleep(wait);
    const path = workload[index % workload.length];
    const row = measurements.get(path);
    if (inFlight.size >= 24) {
      row.capped++;
      continue;
    }
    const request = measure(path, row);
    inFlight.add(request);
    void request.then(() => inFlight.delete(request));
  }
  await Promise.all(inFlight);
  const elapsed = (performance.now() - started) / 1000;
  const paths = Array.from(measurements, ([path, row]) => ({
    path,
    completed: row.latencies.length,
    ...percentiles(row.latencies),
    bodyBytes: row.bytes,
    errors: row.errors,
    capped: row.capped,
  }));
  const successful = [...measurements.values()].flatMap((row) => row.latencies);
  reports.push({
    targetRequestsPerSecond: rate,
    planned: rate * seconds,
    completed: successful.length,
    actualRequestsPerSecond: Number((successful.length / elapsed).toFixed(2)),
    ...percentiles(successful),
    errors: paths.reduce((count, row) => count + row.errors, 0),
    capped: paths.reduce((count, row) => count + row.capped, 0),
    paths,
  });
}
console.log(
  JSON.stringify(
    { origin: origin.origin, secondsPerStage: seconds, reports },
    null,
    2,
  ),
);
if (reports.some(({ errors, capped }) => errors || capped))
  process.exitCode = 1;

async function measure(path, row) {
  const start = performance.now();
  try {
    const result = await fetch(new URL(path, origin), {
      redirect: "error",
      signal: AbortSignal.timeout(5_000),
    });
    const body = await result.arrayBuffer();
    if (!result.ok) {
      row.errors++;
      return;
    }
    row.bytes += body.byteLength;
    row.latencies.push(performance.now() - start);
  } catch {
    row.errors++;
  }
}

function percentiles(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const at = (percentile) =>
    sorted.length
      ? Math.round(sorted[Math.ceil(sorted.length * percentile) - 1])
      : null;
  return { p50Ms: at(0.5), p95Ms: at(0.95), p99Ms: at(0.99) };
}
