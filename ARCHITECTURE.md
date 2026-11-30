# LungLearn architecture

Current implementation: Next.js 15 App Router, React 19 and strict TypeScript.
The lockfile, not this overview, defines exact dependency versions. See
[the engineering guide](docs/architecture.md) for query and request boundaries.

## Public content and rendering

Canonical lessons, questions, patient guides, medications, calculators, simulations
and anatomy identities live in `src/content`. Public reading pages are mostly static;
account-dependent routes render on demand. `src/lib/catalog.ts` derives search
records from those sources. Topic paths reference canonical resources instead of
copying their content. The atlas dynamically loads Three.js and the licensed 8 MB
BodyParts3D subset only on request; it has no female or disease-specific mesh.
Text alternatives remain available. No clinical approval is inferred from an asset.

`src/lib/editorial.ts` enforces source/reviewer/evidence/date requirements for
publication and indexing. Editorial changes currently use source control and review,
not a database-backed editorial CMS. Clinical drafts remain labeled and noindex.
An overdue review blocks indexing when evaluated; there is no background process
that changes the persisted editorial status. Static pages require revalidation or
redeployment for changed publication state. Qualified human review remains required.

## Accounts and persistence

This is custom application authentication, not Supabase Auth. Passwords use scrypt;
HTTP-only sessions store hashed tokens, expiry and authentication versions. MFA
uses encrypted secrets and replay counters. Roles and ownership are enforced on
the server. Middleware is only an early routing guard, not the authorization source.
Account recovery, complete account export/deletion and hosted restore verification
remain unfinished; do not launch paid access on the basis of local tests alone.

`runtime-store.ts` selects PostgreSQL for production and wraps domain operations
in transactions with timeouts and a pool of three connections per process.
`record-store.ts` defines exhaustive indexed query plans, scoped locks and tracked
writes. `store.ts` contains domain operations. JSONB entities live in the private
`lung_learn.records` table; encrypted verification bytes have a separate table.
The development file adapter is used only outside Vercel and production when no
DATABASE_URL exists. Production never falls back to ephemeral local files.

`db/production-store.sql` initializes version 2; `db/runtime-role.sql` defines the
restricted backend role. `db/migrations/003_continuing_education.sql` adds two
collections and uniqueness indexes without changing existing data or grants.
It requires separate approval before production. `db/archive` is historical and
must not be applied as a competing schema. Only dedicated project
`ajbwbvbvuskouiftvhzc` is in scope. Hosted access is currently unverified.

## Membership and professional learning

Free education requires no payment. Student Plus is $45/year and includes
professional enhancements; Professional Plus is $20/year and does not grant
student exam premium. Legacy plan identifiers are retained for stored records.
Entitlements use authoritative subscription state and period end, never redirects.
Stripe accepts test keys only, validates exact prices, verifies webhook signatures,
retrieves current provider state and deduplicates events. Real provider lifecycle,
refund reconciliation and live launch remain unverified/unfinished.

The CE organizer stores private course records and one user-defined renewal target
through the same store and owner indexes. It uses strict validation, bounded
collections, identity/revision preconditions and serialized per-owner writes.
Membership is required for add/edit; reading, CSV/JSON export and deletion remain
available after expiry. Credits are self-reported; category acceptance, jurisdiction
rules and accreditation are not verified. No certificate uploads are implemented.
`CEU_ORGANIZER_ENABLED` defaults off and requires migration plus verification.

## Finance and privacy

Subscription monthly equivalents are projections of recurring revenue, not cash
receipts. Test subscriptions are excluded. A reconciled cash/refund/fee ledger is
not implemented, so the admin page does not claim actual profit or take-home.
The existing scenario calculator models both annual plans, costs, ads, sponsors
and tax reserves separately. No ads or third-party medical targeting are enabled.

Secrets remain server-only. No privileged database role or secret is shipped to
browser code. Tests use disposable local SQL fixtures, never a hosted database.
