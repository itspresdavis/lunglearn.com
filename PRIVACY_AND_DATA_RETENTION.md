# Privacy and data retention

The [public privacy notice](https://lunglearn.com/legal/privacy) describes the policies shown to learners. This document records the relevant storage behavior and operational limits.

## Account and study records

Accounts store an email address, password hash, role and study records the learner chooses to create. Sign-out removes the current session. Sessions expire after 14 days and are rejected after expiry. Session revocation and physical cleanup are separate. The account-wide sign-out action invalidates sessions immediately, while expired or invalidated records can remain in the database. A scheduled cleanup policy for session, rate-limit and audit records is pending.

Self-service data export and account deletion are pending. Before enabling hosted accounts, the [operations runbook](docs/operations.md) requires a verified lifecycle process that preserves applicable historical billing and classroom records and accounts for backup retention.

## Browser storage and search

Optional browser learning history includes recent lessons, completion marks, study goals, anatomy history and anatomy practice. The controls on the homepage and anatomy practice page clear that history and turn off further history saving. Separate preferences such as theme, atlas settings and local study desk options can be removed in browser site-data settings. Learning history stays in the browser even after the learner signs in.

Search terms can appear in the page address, browser history and host access records. Search API responses prevent shared caching. Learners should keep personal and medical information out of searches, notes and submissions. The account-based tutor searches the LungLearn catalog on the server and returns resource links. Its implementation has no generative AI integration.

## Historical verification and billing

Free education is available without enrollment verification. The verification submission and new checkout endpoints are closed. Historical verification files are encrypted at rest. Reviewed ciphertext becomes eligible for removal after 14 days and pending ciphertext after 30 days. Decision metadata has a separate lifecycle. The purge endpoint requires explicit activation and an authorized job, described in the [operations runbook](docs/operations.md#retention-schedule-prepared-not-enabled).

Stripe may retain historical payment records. LungLearn stores billing references and relevant historical subscription metadata, including status, price and consent timestamps. Card numbers are held by Stripe for Stripe-managed payments.

## Advertising

Current application code loads no advertising network. Future advertising requires its own privacy and consent review. Current calculator values and private study data are outside the scope of advertising.
