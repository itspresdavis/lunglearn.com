# Engineering guide

Lung Learn uses Next.js App Router, TypeScript, React, and PostgreSQL. Content is
versioned in `src/content`. Free reading pages are statically generated. Only
account-dependent requests resolve sessions. Three.js is confined to atlas routes.

## Boundaries

- `src/app`: route composition, metadata, access checks, and HTTP endpoints.
- `src/components/account`, `practice`, `calculators`, `learning`: focused interactive
  modules. The previous mixed-purpose `interactive.tsx` and `account-panels.tsx`
  have been replaced with feature files.
- `src/styles`: shared tokens, base elements, content styles, and application layout.
- `src/lib`: pure calculations, entitlement policy, search, rich text, and utilities.
- `src/server/store-model.ts`: persisted types and empty state shape.
- `src/server/store.ts`: domain rules, independent of database queries.
- `src/server/file-persistence.ts`: development-only persistence.
- `src/server/record-store.ts`: explicit, exhaustive per-operation query plans and
  record-level change tracking. New Store methods must add a plan to compile.
- `src/server/runtime-store.ts`: bounded connection pool and transaction boundary.
- `src/server/request-schemas.ts`: runtime input contracts. Client TypeScript types
  are never treated as proof that an HTTP request is valid.

## Persistence

`db/production-store.sql` plus ordered approved migrations in `db/migrations` are the authoritative schema. Migration 003 adds the CE organizer collections. Each entity is an independent
JSONB record in a private table, with generated indexed columns for owner, identifier,
lookup key, and classroom. Uniqueness constraints enforce email, session tokens,
classroom codes, subscriptions, lesson progress, and enrollment. This keeps the
existing domain model while eliminating the global JSON snapshot lock.

Operations load only the relevant indexed records. Read-only learner lookups do not
lock rows. Mutations use transaction-scoped advisory locks for uniqueness domains
(such as an email, learner's flashcards, or event ID) and row locks where appropriate.
Only changed records are upserted; deletion is limited to records actually loaded by
the operation. Append-only notes and audit records need no global serialization.
Encrypted verification bytes remain in a separate private table.

The migration imports any old snapshot once in a transaction and preserves the old
snapshot for recovery. Stop old writers before applying it: old application versions
must never write the old snapshot while the new application writes records. Reapplying
is idempotent. Restore a backup plus the matching application version for rollback;
a code-only rollback would hide post-migration writes.

## Request and authentication behavior

JSON and multipart bodies have enforced byte limits. Zod validates types, lengths,
calendar dates, internal paths, consent booleans, and action variants. Failures return
400/413/415. API error boundaries emit sanitized error codes with a request ID, never
passwords, tokens, or database URLs. Private responses are not cacheable. Public
search uses a module-local index and short shared-cache lifetime.

Passwords use asynchronous scrypt. Session tokens are hashed with an application
secret. Successful MFA exchanges rotate the challenge token. Confirmation attempts
are rate-limited. Existing MFA requires a current authenticator check before changing
its enrollment. Public production signup cannot grant an administrator role.

## Continuing education

`src/lib/continuing-education.ts` owns CE contracts, personal tally and CSV escaping.
`src/server/continuing-education.ts` owns validated, owner-scoped mutations. The
record adapter loads only that owner's bounded CE collections under a `ceu:` lock.
The API enforces membership on additions/edits and preserves export/deletion after
expiry. The page is private/noindex; enable only after migration 003 and verification.
The organizer does not assert accreditation, jurisdiction compliance or certificate
validation. User-entered references render as text, not executable links.

## Run and validate

Use Node 22 and `npm ci`. `npm run dev` starts local development with a local file
store unless DATABASE_URL is set. Never configure a production database for local
tests. `npm test` runs domain, validation, and real SQL-wire adapter tests against
an ephemeral PGlite instance. `npm run build` type-checks and generates production
pages. After building, `node scripts/smoke-account-flow.mjs` starts an isolated Next
server and ephemeral SQL database, exercises the complete HTTP account flow, and
cleans up. Loopback database connections outside Vercel use plaintext transport for this fixture;
all remote connections require TLS. The fixture does not validate hosted TLS. `npm start -- --port 3101` plus
`node scripts/smoke-public.mjs` checks all generated public routes.

Hosted accounts remain unavailable until a dedicated Lung Learn database, secrets,
and verified administrator provisioning are configured. RWN storage is out of scope.
Billing and clinical publication have separate setup/review requirements.
