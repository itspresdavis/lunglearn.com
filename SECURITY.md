# Security

## Accounts and authorization

Public educational content is free and available to guests. Hosted account access requires `ACCOUNTS_ENABLED=true`, a durable PostgreSQL connection, `SESSION_SECRET` and `APP_ENCRYPTION_KEY`. The configuration gate checks required settings. The [operations runbook](docs/operations.md) describes hosted verification before activation.

New passwords require at least 10 characters and are stored as salted scrypt hashes. Production registration creates learner accounts. `ADMIN_EMAILS` can assign an administrator at signup only in development and test environments. Protected routes check authorization on the server.

Random session tokens are stored as HMAC-SHA-256 digests. The `ll_session` cookie uses HttpOnly, SameSite=Lax and Secure in production. Sessions expire after 14 days by default. Registration stores the account and initial session together, with a separate registration rate limit. Sign-in has a 15-minute limit of 10 failures per network identifier. Authenticated password changes and account-wide sign-out require the current password, plus a fresh authenticator code when MFA is enabled. These actions invalidate active sessions and pending sign-in challenges. MFA uses time-based one-time codes.

State-changing account routes validate the request origin when supplied. API request handlers bound body sizes, validate JSON inputs and return generic infrastructure errors with a request ID.

## Historical verification files

New verification submissions are closed. Existing verification files are encrypted with AES-256-GCM before persistence in the private database or development data directory. An authorized reviewer with a current authenticator check can issue a single-use download link with a 60-second lifetime. The link is a bearer credential while active. The [retention runbook](docs/operations.md#retention-schedule-prepared-not-enabled) describes eligibility and the activation requirements for the purge job.

## Response headers

The application sends `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, HSTS, a referrer policy and a permissions policy. Its Content Security Policy restricts base URLs, embedded objects, framing and form targets. Script and resource allowlists require further validation.

## Hosted verification

The isolated test suite covers the SQL store, session controls and role privileges. Hosted connection, privilege, account recovery, backup restoration and operational checks remain release requirements. Keep credentials in server-side configuration and out of logs, screenshots and issue reports. See the [operations runbook](docs/operations.md).
