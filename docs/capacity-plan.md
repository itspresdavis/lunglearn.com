# Phase 2 anonymous workload model — December 3, 2026

100,000 monthly active users is an engineering target. The table models
three usage levels over 30 days. It assumes 2.5 pages per visit, three network
asset requests per page after browser caching, and eight search requests per
100 page views. It assumes that the CDN serves 90% of page requests and 95%
of asset requests, and that every search reaches the server. The private
search response is `no-store`. All ratios are inputs to measure, and traffic
can cluster around course assignments.

| Pages per active user | Monthly page views | Visits | Edge requests | Origin requests | Origin req/s at 20× average | Estimated client transfer |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 5 | 500,000 | 200,000 | 2,040,000 | 165,000 | 1.27 | 157 GB |
| 10 | 1,000,000 | 400,000 | 4,080,000 | 330,000 | 2.55 | 314 GB |
| 20 | 2,000,000 | 800,000 | 8,160,000 | 660,000 | 5.09 | 629 GB |

Edge requests are pages × (1 + 3 + 0.08). Origin requests are pages ×
(0.10 + 3 × 0.05 + 0.08). Transfer assumes 150 KiB of combined HTML and
ordinary resource bytes per page after caching, plus one full 8,041,132-byte
atlas download per 50 page views. The atlas byte size comes from the bundled
GLB, while download frequency and ordinary bytes are planning assumptions.
These estimates exclude optional third-party media, which is gated.

Hosted accounts are outside the anonymous model. A provisional later scenario
with authenticated activity on 2% of page views and one read plus 0.25 writes
per such view adds 10,000–40,000 reads and 2,500–10,000 writes per month.
Separate first-day classroom bursts and multi-session PostgreSQL measurements
are needed to estimate database pressure. Approved ad routes and eligible ad
impressions are both zero in this revision. Page requests and ad impressions
are different metrics.

To estimate a bill, apply the verified provider rates and included quantities
to edge requests, transfer in GB, origin invocations and compute time. Add
database plan, storage, backups and pool costs only if accounts are enabled.
The model currently spans 2.04–8.16 million edge requests, 0.165–0.66 million
origin requests and 157–629 GB of transfer. Actual plans, cache metrics and
billable usage remain unverified. No upgrade or spend is proposed.

## Repeatable local measurement

Run a production build with accounts disabled. The test uses an anonymous
read-only mix of education, search, CE, lightweight atlas and workspace routes.
It never loads third-party assets, follows redirects or accepts a non-loopback
origin. Use fixed rates and durations to compare revisions.

```sh
SMOKE_ORIGIN=http://127.0.0.1:3101 \
  LUNGLEARN_LOAD_RATES=10,50,100,160 LUNGLEARN_LOAD_SECONDS=6 \
  node scripts/measure-local-capacity.mjs
```

The script reports delivered requests, body bytes, p50/p95/p99, HTTP or
connection failures and requests skipped at the 24-request concurrency cap.
Compare each run’s delivered rate with the target. The loopback measurements
exclude CDN behavior, browser assets, hosted database, provider quotas and
regional latency. Use owner-approved staging and a separately budgeted
workload before peak holds, burst or write tests.

---

# Historical lean free launch — November 30, 2026

All available learning is free; new checkout and enrollment uploads are closed. This
revision adds no dependency, service, background job, paid resource or migration. Keep
public lessons, practice and calculators static/deterministic; homepage uses a lightweight
preview, and the 8 MB model loads only in the deliberate atlas workspace with data-saving
alternatives. Pricing is now static and public learning never queries sessions/billing.
No runtime generative-AI request was introduced.

Existing provider bills, quotas and hosted telemetry remain inaccessible, so actual monthly
cost and capacity are unknown. Measure real consumption before buying upgrades. Account
collection quotas/pagination and educator write limits remain work before broad account
activation. Preserve CE's 500-record cap and request/body limits. No new paid infrastructure
is authorized by the free-launch decision. Historical growth modeling follows; it is not a
claim of current users, expenses or supported capacity. Current readiness is in
`docs/audits/PRODUCTION_READINESS.md`.

---

# Capacity plan: 100,000 monthly active users

Status: architecture improved and locally exercised; production capacity is NOT
certified. The dedicated free project has the approved application schema and restricted
NOLOGIN role (verified in the prior release); the Vercel application connection is not
configured. Current connector access is unavailable. No 100k-user service,
concurrency, availability, or latency claim should appear on the public site.

## What changed

Public content is statically rendered and CDN eligible. Homepage first-load JS is
106 kB in the production build; normal learning routes are approximately 107–112 kB.
Three.js is now loaded only when a learner requests the 3D view; verify the current build output for bundle sizes. The 8 MB model
is an explicit anatomy cost, not a homepage dependency. Search documents are built
once per process. The current search response is private and `no-store`.

Account storage no longer reads/locks/rewrites one application-wide JSON row.
Records have owner, lookup, classroom, and entity indexes. Scoped transactions and
unique indexes protect updates and idempotency. The serverless pool is capped at
three connections per instance; use a provider pooler and capacity limits. Password
hashing runs asynchronously. Request size, validation, timeouts, and error reporting
have explicit boundaries.

The integration test inserts 100,000 synthetic owners with one note each, confirms
an owner-index query plan, reads one learner, appends one note, and verifies the
neighboring learner and the remaining fixture are preserved. This tests data volume
and isolation. PGlite serializes PostgreSQL work internally, so it does not establish
real multi-session lock throughput or production connection-pool capacity.

## Workload assumptions to validate

100,000 MAU × 20 sessions/month × 10 requests/session = 20 million requests/month,
about 7.7 requests/second on average. A 20× burst assumption gives about 154 req/s.
Actual session length, cache-hit rate, geography, peak concurrency, 3D usage, and
write ratio must be measured; MAU alone does not define a capacity requirement.

## Staging release gate

1. Provision an isolated Lung Learn database and protected secrets. Apply the schema
   with old writers stopped. Verify the actual TLS connection, provider pooler,
   backup restore, role isolation, and secrets rotation procedure.
2. Seed synthetic accounts. Run real PostgreSQL multi-session races for registration,
   flashcard updates, progress, enrollment, logout/MFA, verification retention, and
   webhook replay. Confirm no deadlocks or cross-user leakage under concurrency.
3. Run a staged workload with cacheable reads, authenticated reads/writes, and a
   separate password-hashing ramp. Start at 10 req/s, then 50, 100, and 160 req/s;
   hold the expected peak for 30 minutes, with a short 2× burst. Do not run this on
   the public domain without a separate traffic/cost approval.
4. Proposed acceptance criteria: error rate <0.1%, uncached account p95 <500 ms,
   no lost writes, no exhausted pool, and stable memory/CPU. Confirm budgets with
   the owner and actual hosting plan before treating these as SLOs.
5. Add real-user Core Web Vitals, server error/request-ID monitoring, provider
   connection metrics, and alert routing. Exercise restore and rollback.

## Remaining operational limits

Learner collections are scoped to one owner but not yet cursor-paginated; large
personal notebooks/card decks need pagination and quotas before unconstrained use.
Administrative lists return at most 1,000 recent records. They are review views,
not bulk exports. Verification purge processes 100 due files at a time; schedule
retention and expired token/rate cleanup when the production database is configured.
Billing policy and webhook signature/order tests are implemented locally; actual Stripe test-mode configuration, hosted delivery/replay and reconciliation remain required. Clinical materials require named
reviewers. These are release requirements for the optional free account service.
