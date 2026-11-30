# LungLearn: commercial and educational quality audit

**Date:** 2026-11-29 (US Eastern)  
**Scope:** `itspresdavis/lunglearn.com` default branch at `2db1e842`, live pages available at `https://lunglearn.com`, repository's prior audits/CI, and draft PR #8.  
**Release state:** proposed changes in draft only. This is a targeted audit and implementation slice, **not** a claim of complete line-by-line independent review, full accessibility certification, successful production payments, or clinical validation.

## Subsequent integration status

`codex/professional-learning-integration` preserves this PR's implementation and #7,
adds a locally tested CE organizer (migration/feature flag still disabled in production),
and corrects the finance page's unsupported cash/profit display. The remaining paid
launch gates still apply. See PRODUCTION_READINESS.md for current evidence; findings
below describe the earlier #8 snapshot, not a newly repeated full audit.

## Non-negotiable product contract

- **Patients/families:** Free public education, with no mandatory account or payment.
- **Students:** Free foundational learning plus optional **Student Plus, USD $45 per year** for clinically reviewed advanced exam preparation, analytics and realistic cases. Student Plus also grants professional enhancements if and when they are actually released.
- **Professionals:** Free clinical references and calculators plus optional **Professional Plus, USD $20 per year** for useful personal professional learning features. Professional Plus **must not** unlock Student Plus examination products.
- **Advertising:** Contextual ads may support eligible free pages after privacy, consent, editorial, publisher-policy and performance review; paid tier promises of ad-free access must be honored only after placement controls and tests exist. No advertising based on sensitive inferred medical conditions.
- No fabricated endorsements, clinical review, verified exam coverage, accredited CEUs, sponsors, customer metrics or earnings. Never automatically convert existing subscriptions or change an annual price without explicit informed consent.

## Evidence-backed findings, ordered by risk

| Priority | Finding and source | Consequence | Next concrete acceptance test |
| --- | --- | --- | --- |
| P0 | Production account data is not verified live; `DEPLOYMENT.md` and `IMPLEMENTATION_STATUS.md` explicitly record missing production connection/recovery tests. The documented isolated LungLearn Supabase project is not visible in the available connector. | Login, notes, tracking and paid features cannot be called production-ready. | Dedicated LungLearn connection, scoped auth tests with two users, TLS/pooling, restart persistence, MFA recovery, isolated backup and actual restore. Never use RWN's database. |
| P0 | Actual Stripe test provider setup and portal/renewal cases have not been verified; `src/lib/stripe-billing.ts` intentionally rejects live keys. | No paid launch yet. | Test both precise annual prices, real test Checkout, signed webhooks, replay/delay, invoices/failed payments, portal cancellation, entitlement expiry and owner isolation. Then separately review any proposed live launch. |
| P0 | `src/app/editorial/page.tsx` and `CONTENT_ACCURACY_POLICY.md` disclose human review is pending. Public patient and clinical resources remain draft/noindex. | Cannot responsibly present them as reviewed medical education or expect their search traffic at scale yet. | Credentialed named clinician review, source dates, correction/version evidence, release approval, periodic review, and only then index eligible resources. |
| P1 | `/board-prep` publicly lists 12 original questions in 2 sets; paid enhanced examinations are planned. | Student Plus lacks the depth required to justify a paid recurring subscription. | Original NBRC-outline-mapped, human-reviewed question sets, rationales for every option, appropriately timed practice, accessible review and versioned progress. No unlicensed exam copies or NBRC endorsement claim. |
| P1 | Existing `/professionals` is a useful free directory but has no completed professional member CEU organizer, collections, monthly challenges or learning history. | Professional Plus would have little renewal value if sold now. | Build a real CEU organizer that clearly tracks externally awarded credits (does not award CEUs), exportable records, saved references, and reviewed case challenges with strong ownership tests. |
| P1 | `src/lib/entitlements.ts` and checkout prior to PR #8 recognized only Student Plus for new sales. | A $20 plan needs strict separation from student-only content. | Tests demonstrating valid $20/year test subscription grants only professional entitlements, invalid prices/products fail closed, cancellation/failed payment revokes access, Student Plus can access professional enhancements. PR #8 implements the first portion. |
| P1 | Mobile/browser and limited focus checks are documented but not a full assistive technology audit (`PRODUCTION_READINESS.md`). | Classroom and public use may encounter keyboard, screen reader, low vision, 320px/390px and touch issues. | Automated accessibility plus hands-on keyboard, screen reader, touch and contrast tests for sign-in, course, examination, checkout, calculators, tables, dialogs and atlas. |
| P1 | An approximately 8 MB 3D atlas model is served on demand and is explicitly incomplete for lung surfaces/pleura/microstructures (`/atlas`, `ANATOMY_COVERAGE_REPORT.md`). | High potential educational value but risk of confusion and lower-end device performance. | Preserve original licensing/provenance, show missing structures truthfully, offer complete text fallback, validate frame/time-to-interaction and anatomy labels, obtain licensed additional geometry only after clinical review. |
| P1 | Public site has no installed ads/sponsor management or measured page RPM. | The financial model cannot be mistaken for revenue and an ungoverned ad script could erode trust/privacy. | Contextual placements only on eligible public pages, clear labels, no placement near emergency actions, consent/retention review, sensitive-data protections, Core Web Vitals and page RPM measurements. |
| P1 | No reliable funnel metrics were demonstrated in the accessible application: qualified signups, lesson returns, trial-to-paid, churn and educator referrals. | Cannot forecast acquisition or early retirement confidently. | Privacy-minimized events for opted-in analytics, repeat usage, student/pro funnel and program referrals; real customer analytics kept separate from scenario projections. |
| P1 | `src/components/account/inquiry-form.tsx` sent FormData seats as a string while `schemas.educators` requires a number; the school inquiry API also requires authentication. | Valid school leads can be rejected, especially when production accounts are unavailable. | Serialize and test an integer seat count, show actionable 401 feedback, and verify the authenticated inquiry flow once production accounts are configured. PR #8 corrects request shape and UI messaging; hosted account gate remains. |
| P2 | Existing free study/account collections have size/quota/pagination limitations documented in `PRODUCT_EXCELLENCE_PLAN.md`. | Larger student cohorts could hit latency or write/load limits. | Pagination, query plans, quotas, staging load simulation, concurrency and measured usage budgets before 100K-MAU claims. |
| P2 | Canonical naming alternates Lung Learn and LungLearn across site/code; homepage and audience journeys have room for simplification. | Brand consistency and usability suffer. | One editorial naming rule, task-first navigation and accessible calls-to-action. Coordinate with existing PR #7, which addresses navigation, learning paths and search. |
| P2 | Growth content exists without enough expertly reviewed, source-backed, genuinely interactive lessons. | Program instructors may not recommend it; patients/search engines need trust. | Review a small high-utility sequence before scaling: ABG interpretations, oxygen delivery, mechanics and ventilator concepts. Track learner comprehension and referrals, not number of AI-generated pages. |

## Changes in the draft PR #8

1. Added `professional_plus` to the plan catalog at exactly $20/year and to the server-side entitlement resolver; it cannot open Student Plus premium learning.
2. Extended existing test-only Stripe Checkout and signed-webhook handling to both annual plans, with strict price/currency/interval/mode validation and customer-plan binding; legacy customer billing remains untouched.
3. Updated pricing, legal copy, test checkout controls, account billing descriptions and example environment. Distinguishes planned paid enhancements from finished features.
4. Updated the finance model and admin forecast so student/pro annual subscriptions, hypothetical contextual advertising, sponsorships, processing plus Billing fees, fixed costs and estimated taxes are separate. Tracks a **$3,000/month take-home** planning goal. This is not a live cash ledger.
5. Added regression tests for plan isolation, incorrect product/price, webhook billing and two-audience finances.

**Explicit non-changes:** No live purchase, no new payment provider/product, no production environment variables, no production SQL or unrelated database writes, no certified clinical content, no direct advertising scripts. No new verification documents are required to buy either new annual membership.

## Practical roadmap and release gates

### Slice A: Trust and infrastructure (highest priority)

- Keep draft-only payment integration until dedicated hosted auth/store and restore work under production credentials is proven and support/recovery is documented.
- Run the exact-head GitHub CI (format, unit tests, typecheck, lint, production build, HTTP smoke and dependency audit). Review PR #8, avoid colliding with PR #7.
- Confirm every public clinical draft remains clearly labeled and ineligible for search indexing until qualified review is recorded.
- Implement account deletion/export and robust refund/cancellation disclosure before accepting customer payments.

### Slice B: Product that deserves a subscription

- Release clinically reviewed **student** diagnostic assessment, 2027 examination topic blueprint, high-quality practice sets with answer rationales and progress. Avoid claiming NBRC partnership.
- Release **professional** CEU *organizer* (no credit issuance), learning history, saved references, change digest with citation/version/date and optional ad-free experience only after ad controls exist.
- Keep patient articles and clinically important reference tools available without registration, payment or ad clicks.

### Slice C: Responsible growth

- Begin with voluntarily adopted free ABG/ventilator tools for RT educators and RT students, using individualized outreach and shareable assignment links.
- Publish medically reviewed patient material and learn from Search Console, returning sessions and privacy-safe analytics.
- Test modest contextual ad placements *after* an editorial/publisher/privacy review, then test sponsor value using measured traffic and clear labeling.
- Revenue planning should show gross recurring equivalents, cash receipts, refunds, operational costs, real taxes and owner take-home separately. Forecast must not include test transactions.

## Target illustrative finances, not commitments

At 800 active $45/year students and 1,200 active $20/year professionals:
- Monthly-equivalent subscriptions: $5,000.
- Hypothetical 40,000 ad-supported pageviews at $5 per 1,000: $200.
- Monthly-equivalent gross revenue: $5,200.
- Estimated Stripe card/Billing costs: approximately $230.
- Assumed $300 fixed expenses: approximately $4,670 pre-tax operating profit.
- Assumed 35% personal tax reserve: approximately **$3,036 in average monthly take-home**.

Real tax burden, clinical review, legal protection, support and paid acquisition may make this budget inadequate. Annual subscription deposits do not arrive evenly. Advertiser RPM/eligibility and customer acquisition are unverified.

## Dependencies and coordination

- PR #7, `codex/faster-learning-navigation`, independently improves search, topic paths, free learning continuation and accessibility. Do not overwrite or duplicate that work.
- Vercel GitHub preview is a separate staging artifact, **not** the production domain, not a verified production data path, and not permission to enable live charges.
- Request a full code/schema/live-provider audit again once hosted access is actually available; until then mark infrastructure findings as unverified, not absent.
- Require a qualified clinical reviewer and documented acceptance tests before an educator-facing paid launch. 
