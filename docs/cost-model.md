# Monthly operating-cost model

## Phase 2 free public service — December 3, 2026

The [anonymous workload model](capacity-plan.md) defines the traffic and
transfer assumptions. Checkout is closed and the approved ad inventory is
empty. Revenue from this candidate is unavailable as a measured figure.

| Page views per month | Modeled edge requests | Modeled transfer | Pro + Flat Rate CDN, if eligible | Illustrative Pro + on-demand CDN |
| ---: | ---: | ---: | ---: | ---: |
| 500,000 | 2.04 million | 157 GB | $40/month | $48–81/month |
| 1,000,000 | 4.08 million | 314 GB | $40/month | $75–143/month |
| 2,000,000 | 8.16 million | 629 GB | $40/month | $131–266/month |

The flat-rate column uses one $20 Pro platform fee plus the listed $20 tier
for 10 million requests and 50 TB. The on-demand column adds the published
regional endpoint rates of $0.15–0.35/GB and $2.00–3.20 per million CDN
requests to the $20 fee, before allowances and usage credits. Both columns
exclude function compute, origin transfer, logs, storage, tax and additional
seats. The modeled full atlas downloads account for roughly half of transfer,
so Vercel must confirm project eligibility before any flat-rate assumption is
used for budgeting. [Pro pricing](https://vercel.com/docs/plans/pro-plan) ·
[Flat Rate CDN terms](https://vercel.com/docs/pricing/flat-rate-cdn) ·
[Regional pricing](https://vercel.com/docs/pricing/regional-pricing)

The locally tested public service needs no hosted account database. A separately
approved account rollout would require measured database and backup usage. The
Supabase public estimator lists a $25 starting Pro scenario. Provider invoices,
actual hosting tiers, cache metrics and usage remain unverified.
[Supabase pricing](https://supabase.com/pricing)

## Historical November 29 estimate

Planning estimates checked 2026-11-29, not observed invoices or capacity certification.
No paid resource, upgrade, or new billing agreement was activated. The new Supabase
organization is free. Production reliability and backups still need verification.

## Traffic assumptions

20 sessions per MAU/month × 10 CDN requests/session = 200 requests/MAU/month.
10% reach functions: 20 function requests/MAU/month. Assume 4 MB normal delivery
plus two uncached 8 MB atlas downloads per MAU = 20 MB/MAU/month. Browser caching
and the new opt-in model loader may reduce this. Bots, downloads, geography,
search traffic, bursts, and heavy study activity may increase it.

| MAU | CDN requests | Function requests | Delivery | Vercel plan + CDN assumption | Database allowance | Compute/logs/backup allowance | Planning total/month |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1,000 | 200,000 | 20,000 | 20 GB | $20 | $25 | $0–30 | $45–75 |
| 10,000 | 2 million | 200,000 | 200 GB | $40 | $25–75 | $10–60 | $75–175 |
| 50,000 | 10 million | 1 million | 1 TB | $40 | $75–200 | $50–200 | $165–440 |
| 100,000 | 20 million | 2 million | 2 TB | $120 | $150–400 | $100–400 | $370–920 |

The Vercel column assumes one Pro deploying seat, eligibility for Flat Rate CDN,
and the appropriate capacity tier. Database and compute columns above the base
plan are **engineering budget allowances**, not provider quotes. They depend on
measured SQL activity, instance sizing, CPU duration, memory duration, backup
storage and logging. The lower tiers are not a promise of a production SLA.

[Vercel Pro](https://vercel.com/docs/plans/pro-plan) is $20/month including one
seat and $20 usage credit. Its [Flat Rate CDN](https://vercel.com/docs/pricing/flat-rate-cdn)
includes 1M requests/1 TB; additional tiers listed are $20/month for 10M requests
and $100/month for 50M requests, each with 50 TB capacity. Availability and the
actual project's subscription remain unverified. CDN-heavy file distribution
has eligibility restrictions; confirm atlas delivery fits the provider's terms.
[Regional usage charges](https://vercel.com/docs/pricing) still apply to resources
outside CDN tiers. No extra usage credit is subtracted from the allowance column.

[Supabase pricing](https://supabase.com/pricing) lists Free at 500 MB database,
5 GB uncached egress, and inactivity pausing. Pro starts at $25/month, including
8 GB disk, 250 GB uncached egress and seven days of daily backups. This code uses
custom authentication, so Supabase Auth MAU allowances are not a capacity metric
for this app. The production planning table assumes a paid backup-capable setup;
that upgrade is **not approved or purchased**. Free staging remains $0 for Supabase.

If Flat Rate CDN is unavailable or atlas delivery is ruled ineligible, budget
on-demand CDN at the documented example rates of $0.15/GB plus $2/million requests.
At the modeled 100k MAU this is about $340/month before compute and the platform
fee; the corresponding total planning range becomes roughly $610–1,160/month.
Region-specific rates, actual compression/cache hits and plan credits can change it.

## Historical payment scenario and exclusions

Student Plus is $45/year, or $3.75 monthly equivalent revenue, never $45 MRR.
Using [Stripe's US published pricing](https://stripe.com/us/pricing), domestic
card processing at 2.9% + $0.30 is approximately $1.61 per annual payment; Billing
pay-as-you-go at 0.7% adds approximately $0.32. Roughly $1.93/year/member before
tax products, international cards, disputes, refunds, or negotiated terms.
Test transactions generate no actual revenue; finance excludes test records.

These totals exclude clinical reviewers, engineering/support labor, domain renewal,
legal review, email delivery, advertising services, taxes, and paid monitoring tools.
Generative AI cost is $0 in this release because the tutor only retrieves local
resources. No ad trackers or sponsorship systems were installed.

Before 100k MAU claims, run the isolated staging workload in capacity-plan.md,
measure database bytes/user and write rate, test backup restore, and set cost
alerts with approved thresholds. A 100k-row local fixture is not a 100k-user load test.

## Historical two-plan planning update — 2026-11-29

Professional Plus is $20/year ($1.67 monthly equivalent before costs), with roughly
$1.02 annual domestic card + Billing fees at the same published assumptions.
The in-app planner remains the interactive source for scenarios. For example,
800 Student Plus + 1,200 Professional Plus, zero assumed churn, 40,000 eligible
ad pageviews at $5 RPM, $0 sponsors, $300 monthly operating costs, 2.9% + $0.30
card processing, 0.7% Billing and 35% tax reserve model approximately $3,035.50
monthly take-home. These are hypothetical subscribers and advertising, not users,
actual earnings, a forecast of demand or tax advice. The clinical review/support
cost of delivering this product is not established. With no advertising or
sponsors, the same scenario does not meet the $3,000 goal.

Official Stripe domestic-card/Billing rates, Supabase Pro $25 starting price and
seven-day daily backups, and Vercel Pro $20 platform fee were rechecked against
the linked official pages during this implementation pass. LungLearn's actual
invoices/plan settings remain unavailable. This does not re-certify CDN tier
eligibility or every capacity assumption in the earlier table.
