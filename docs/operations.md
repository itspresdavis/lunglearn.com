# Production operations and release gates

## Check the deployed public surface

Run this after a deployment to record the anonymous experience on the exact
origin. Verify the serving commit in the hosting dashboard separately.

```sh
node scripts/check-hosted-public.mjs https://lunglearn.com --expect-accounts=disabled
```

For the clinical education launch, also pass `--require-corrections`. This fails
if the anonymous correction form is unavailable or the owner queue fails to
require authentication. It verifies the public configuration signals. Confirm
submission, owner review, resolution and monitoring with a synthetic correction
in the intended isolated environment before opening the service.

The script sends anonymous GET requests without following redirects. Its JSON
report records HTTP outcomes without saving response bodies or credentials.
For a managed environment that requires a network proxy, use Node 22.21 or
later with `NODE_USE_ENV_PROXY=1`. Use the canonical HTTPS origin, or an HTTP
loopback origin for a local production build. Keep authenticated preview checks
separate to preserve deployment protection.

## Ownership and isolation

Repository: itspresdavis/lunglearn.com. Vercel target: anlos / lunglearn.com,
project prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH. The connector could not access this
project; historical deployment was verified through authenticated Chrome.

A separate **free LungLearn organization** was created on 2026-11-29:
https://supabase.com/dashboard/org/xlmawzpqlwmorrmznvap
The owner completed project creation in Chrome. Project **ajbwbvbvuskouiftvhzc**
(https://supabase.com/dashboard/project/ajbwbvbvuskouiftvhzc) is Healthy, Nano,
East US (Ohio), us-east-2. After explicit owner approval, both SQL files were
applied through the authenticated dashboard on 2026-11-29. Read-only SQL confirmed
four RLS-enabled application tables, schema version 2, zero records, and a
restricted NOLOGIN role with CRUD but no schema DDL or migration-table access.
Data API was verified OFF. No application connection, customer recovery, backup
restore, or capacity certification has been completed. The connector cannot access
the new organization. The zero-finding advisor check was on the empty project
before migration. Do not use RWN.

## Database activation (approval required)

1. Confirm the new project ID, region, owner, and free plan in its dashboard.
2. Inspect tables, roles, grants, RLS, logs, and security/performance advisors in that
   exact project. Establish whether any existing customer data must be recovered;
   never interpret an empty new database as a successful migration.
3. Capture a restorable backup and test restoration in an isolated target. Record
   backup timestamp, encrypted storage location, retention, and restore duration.
4. Review `db/production-store.sql`, then obtain approval for that exact SQL and
   project. It creates the private schema and can import an earlier snapshot once.
5. Prefer `db/runtime-role.sql` plus a dedicated login provisioned securely. Test
   DDL/migration-table denial. RLS is enabled, but user isolation is server-enforced:
   this custom-session app does not use Supabase Auth or per-user JWT policies.
6. Set pooled server DATABASE_URL, strong SESSION_SECRET, and a 32-byte base64
   APP_ENCRYPTION_KEY in the correct Vercel environment. Never print them in logs.
   The app pool uses at most three connections per instance with prepared
   statements disabled. It verifies the remote TLS certificate and host name.
   Confirm the provider chain is trusted in the deployed runtime before enabling
   accounts or opening correction intake. This transport also serves the
   separately gated historical Stripe webhook and retention job.
7. Verify registration, login, logout, restart persistence, two-user isolation, MFA,
   study saves, and cancellation in staging before enabling production accounts.

## Retention schedule (prepared, not enabled)

Proposed verification-file policy: pending ciphertext expires 30 days after upload;
reviewed ciphertext expires 14 days after decision. Existing pending records with
no deadline use their createdAt date. Decision metadata is retained separately.
The repository has an authenticated `/api/cron/retention` GET endpoint. Each database
invocation processes at most 100 files using row locks and SKIP LOCKED. CRON_SECRET
must be random and at least 32 characters; compare uses a constant-time digest.
RETENTION_ENABLED is false by default. No Vercel cron has been installed.

After owner approval of the retention policy, schedule a daily 04:00 UTC request
with the secret Bearer header. Log only counts/request IDs. Alert if the job fails
or repeatedly fills its 100-file batch; drain an approved backlog with additional
bounded runs. Prove deletion and restoration behavior on synthetic staging files
before enabling. Update the public privacy statement only after operational proof.
No new verification documents are accepted for free or Student Plus accounts.

Expired sessions, challenge tokens, rate-limit rows, and audit records still need
an approved lifecycle cleanup job and retention policy. Account deletion/export
is not implemented as self-service: do not advertise it as complete. Before launch,
define identity verification, billing-record preservation, classroom ownership,
backup aging, and an audited deletion transaction; test concurrent writes and
cross-user preservation. Do not delete real customer records during verification.

## Correction intake and triage

The correction form can accept anonymous reports independently of public account
activation. Before enabling it, verify the dedicated database connection and the
existing records schema in staging, assign an owner and backup reviewer, and agree
on a review cadence. Check an isolated submission from acknowledgement through
resolution. Generate a dedicated 32-byte random secret encoded as unpadded
base64url and store it in the protected deployment environment and the owner's
credential store as `CORRECTION_REVIEW_SECRET`. Set `CORRECTION_INTAKE_ENABLED=true`
only once a reviewer is actively monitoring the queue. Missing configuration or
a paused intake produces an unavailable form and HTTP 503. This switch verifies
configuration shape. Check database access separately.

Operators can list up to 50 open reports, oldest first, with
`GET /api/ops/corrections`. Send the secret in an `Authorization: Bearer …`
header using an approved client with protected header storage. Keep response
content and credentials out of logs, tickets and screenshots. The same route
accepts an authorized JSON `POST` containing the report receipt as `id` to mark
it resolved. This operation is safe to retry. Admin, editor and reviewer accounts
can use `/admin/reports` when account tools are available. The queue remains
accessible with the review credential when intake is paused. Rotate the secret
in its protected stores if access changes or a credential is exposed.

Review reports on each agreed shift. Open an editorial work item using the
receipt, canonical resource path, version and redacted issue summary. Escalate a
potentially harmful clinical issue to the owner and the appropriate qualified
reviewer on discovery. Withdraw the affected version if continued exposure
could cause harm, and verify the withdrawal on the direct route, links, search
and the sitemap after deploying. Record the corrected claim and source, the
new resource version, qualified review and next review date before republishing.
Close the queue item after the fix is verified in production or the editorial
disposition is documented. Keep any inadvertently submitted private data within
the restricted queue and handle removal through the approved data process.

New reports record only the issue category, public pathname, message, receipt,
and timestamps. They do not attach a learner account. The rate limit uses a
keyed digest of the request's network identifier. Production operators must
validate the proxy that supplies the client identifier. An unchanged retry in
the same form keeps its receipt and does not create a second item. Owners still
need to set and validate storage retention and their monitoring schedule. No
email, automatic notifications, or hosted intake activation is configured by
this change.

## Monitoring and rollback

Monitor Vercel request errors by sanitized request ID, auth failure/429 rates,
Supabase connection/CPU/storage pressure, webhook failures, and retention run age.
Set cost alerts in the actual accounts with owner-approved thresholds. Synthetic
health checks must use dedicated fixtures and never include patient histories.

Code-only rollback of this release: redeploy the last verified main build while
leaving test billing disabled; reconcile any test subscriptions created during
validation. This release does not change the authoritative record schema.
If applying the older snapshot-to-record migration separately, code-only rollback
is unsafe: stop writers and restore the matched database backup and application.
Validate read/write isolation after recovery before reopening accounts.

Free Supabase hosting is an initial setup, not a backup or availability guarantee.
Verify provider capabilities and restore procedures; paid upgrades require approval.

### Continuing education provider directory

The public CE finder (`/professionals/ce-finder`) uses a manually maintained
list in `src/lib/ce-finder.ts`; it does not query a live catalog or verify an
individual course's approval. Review each linked provider page periodically and
before updating its `checkedOn` date. Recheck cost, registration restrictions,
credit type, approval dates and any manufacturer relationship. Remove or clearly
qualify listings that cannot be verified. Keep the state-board and NBRC links
current, retain the noindex setting pending editorial review, and do not imply
that a provider's approval automatically satisfies a particular renewal.
