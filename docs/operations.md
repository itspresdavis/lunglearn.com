# Production operations and release gates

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
   The app pool uses at most 3 connections per instance, prepare:false and TLS.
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
