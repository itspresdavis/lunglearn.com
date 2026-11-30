# Production readiness — 2026-11-29

**Current navigation/learning branch is reviewable, not deployed.** PR #6 was published with explicit authorization as main `2db1e842bc2d29dba6d7b8fd53ecd9a2828b7b26`. Production still lacks enabled accounts/saved work. The overall platform is not production-complete.

PR #7 now includes connected topic paths, a redesigned homepage/audience experience, mobile lesson orientation, filtered abbreviation-aware search and availability-aware practice saving. No database schema, authentication, entitlement, clinical approval or billing changes. Local build/lint/typecheck/format, 134 tests, 31 isolated account checks and 237 public checks pass. Browser journeys and 320/390px layouts passed targeted inspection; no WCAG or learning-speed certification.

Release: review exact-head checks and obtain separate publication authorization; rebuild through the existing main Git integration. Verify home → topic → lesson → calculator → question → case, top/bottom topic context, mobile menu/Escape, patient category jumps, ABG search filters and existing atlas loading. Confirm disabled-account practice shows an explanation instead of a retry, topic/clinical noindex remains, and topic query strings do not change canonical URLs. Rollback target is PR #6 (`2db1e84`), by reviewed revert or authorized restoration of its production deployment. No migration rollback is needed. Preserve the earlier auth-security fixes.

| Area | Verified | Limitation / release gate |
| --- | --- | --- |
| Accounts | Local registration/session/logout, saved work, MFA replay/revocation and two-user isolation | Production sign-in still says unavailable. No hosted account success claimed. |
| Database | Real SQL adapter exercised with ephemeral PGlite, role/DDL restrictions and indexed fixture | Dedicated project `ajbwbvbvuskouiftvhzc`; prior approved schema/NOLOGIN role installation is historical evidence. Current connector denied access. PGlite serializes internally; hosted PostgreSQL concurrency/TLS/pooling unverified. |
| Security | Targeted regressions, owner-scoped writes, bounded validation, sanitized errors; dependency audit 0 | Not a comprehensive security certification. Recovery/export/deletion and lifecycle work outstanding. |
| Billing | Existing free + $45/year test-only policy and local event ordering/entitlement tests | Actual Stripe account/checkout/portal/webhooks/renewal/refunds not verified. No live sales authorized. |
| Editorial | Existing publication tests and draft noindex preserved | No human clinical approval completed. Validate expired-publication display/cache policy before approving resources. |
| Education | Notes, cards, scheduling, save recovery, versioned practice scoring/retry and grouped course progress locally verified; existing formulas exercised | Not a reviewed comprehensive exam bank, clinical simulation library or continuing-education accreditation. |
| Performance | Build succeeds; shared first-load JS 103 kB; study route about 110 kB; practice form 111 kB and learning workspace 107 kB including shared chunks | Build size is not LCP/INP/CLS or capacity evidence. No representative hosted load test. |
| Accessibility | Study/practice labels and status, phone overflow, question/review focus, menu focus/Escape and limited dark-mode visual checks verified | No comprehensive automated axe or assistive-technology audit; no WCAG conformance claim. |
| Backups/recovery | Procedure exists in operations docs | No actual hosted backup restore completed or certified. |
| Deployment | Local build/checks pass; protected main configuration read verified | Separate owner authorization needed to merge/deploy. Correct Vercel connector returns 404; Supabase connector denies project. |

## Infrastructure boundary

Vercel target: `anlos/lunglearn.com`, project `prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH`, team `team_mkHPIjbhDOvDqj697UDMDlWX`.
Supabase target: LungLearn organization `xlmawzpqlwmorrmznvap`, project `ajbwbvbvuskouiftvhzc`.
The previous release recorded schema installation and absent Vercel environment variables through the authenticated dashboard. This slice rechecked connector failures and the live account-unavailable notice; it did not re-certify hosted grants, backups, current environment values or capacity. RWN is out of scope.

## Deploy and rollback procedure

1. Review the PR and require its exact-head CI `verify` success; obtain separate merge/deployment authorization. No automatic merge is enabled.
2. Run `npm ci`, formatting, tests, lint, build, typecheck, isolated account/public smoke. In staging additionally test real pooled PostgreSQL concurrency and TLS; retain an isolated restorable backup.
3. No SQL migration or record-shape change is needed for PR #7. The earlier published account release introduced optional `authVersion`, `mfaLastCounter`, flashcard `revision`, and practice `attemptId`/`questionVersion`/`selectedIndex`; absent values default to legacy version 0. No existing records are bulk rewritten.
4. `/api/study` review requests now require `expectedRevision`; old open clients must refresh. Missing preconditions fail validation; conflicts return 409 and do not alter a card. Practice POSTs now require an attempt UUID and versioned selected indices (null for unanswered); legacy `missed`-only clients must reload. Retry deduplication lasts only while item marks remain in the existing 80-item history. Do not claim full examination analytics or archived answer review.
5. MFA confirmation intentionally invalidates other sessions and old challenges. Users must wait for a fresh authenticator code after setup; used time steps cannot be replayed. Test user messaging and support recovery before hosted account launch.
6. Coordinate rollout so older instances stop serving authentication after the versioned implementation activates. Older code ignores the new security fields; mixed or rolled-back authentication writers would weaken replay/revocation protection.
7. Prefer a forward correction for auth issues. If rollback is essential, disable accounts first, stop writers and obtain authorization for a deliberate session invalidation/recovery procedure. Do not blindly redeploy the old auth code with existing sessions, remove JSON fields, revert database migrations or purge customer records.
8. Keep live Stripe disabled and retention unscheduled. Verify actual domain, security headers, public noindex and authenticated journeys after any separately approved deployment.

Operational details: [DEPLOYMENT.md](../../DEPLOYMENT.md), [operations](../operations.md), [capacity plan](../capacity-plan.md).

## Costs and capacity

The existing [cost model](../cost-model.md) uses 200 CDN requests and 20 function requests per MAU/month, plus 20 MB delivered per MAU. Planning ranges are $45–75 at 1,000 MAU, $75–175 at 10,000, $165–440 at 50,000, and $370–920 at 100,000 if the modeled CDN tier is available; the documented 100k on-demand alternative is $610–1,160. These are engineering allowances, not measured bills, quotes or capacity guarantees. Clinical review/support labor is excluded.

Current [Supabase pricing](https://supabase.com/pricing) and [Vercel Pro documentation](https://vercel.com/docs/plans/pro-plan) were rechecked; actual LungLearn plan eligibility and usage remain unverified. No paid plan was purchased. Custom authentication means Supabase Auth MAU quotas do not establish this application's capacity. Run the isolated staging workload and restore drill before any 100,000-MAU claim.
