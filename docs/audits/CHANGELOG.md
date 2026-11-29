# Engineering changelog

## 2026-11-29 — account and study quality (unmerged)

- Harden MFA: consume time steps once, rate-limit across networks, revoke old sessions/challenges when an authenticator changes, and require a valid owned session for confirmation. Align SQL user/session lock ordering. Add adversarial in-memory and SQL-adapter tests.
- Fix manually written flashcards rejected by the request schema. Preserve duplicate-card drafts and accurately report deduplication instead of claiming a new save. Make review a single owner-scoped transaction with a revision precondition so duplicate/racing reviews cannot silently reschedule twice.
- Preserve unsaved note/card inputs on errors, add bounded requests, pending protection, load/retry/empty states and status announcements. Gate the study page on actual session/configuration. Add reauthentication in a separate tab and verify successful retry without losing the original draft. Improve study reading width, panel sizing and multiline note rendering.
- Remove implicit verification-file deletion from admin decisions; retain the existing explicitly enabled authenticated retention job. Add route authorization/retention tests.
- Add a standalone TypeScript CI gate and fix the existing partial Stripe fixture type mismatch. No production billing behavior or dependency version changed.
- Ensure the isolated account harness fails promptly and cleans up when its local server exits before startup.
- Expand HTTP tests to nullable cards, revision conflicts and cross-user isolation; explicitly smoke-check the now-dynamic study route. Add a loopback-only synthetic browser fixture mode (`LUNGLEARN_BROWSER_FIXTURE=true npm run test:accounts`; stop with Ctrl-C).
- Reconcile stale database status in capacity documentation. Record exact source coverage, limitations, readiness and next priorities in the master audit.

Verification: 101 unit/integration tests, 23 account HTTP checks, 230 public checks; format/lint/build/typecheck and production dependency audit passed locally. Browser checks cover card/review/note, failed-save preservation, new-tab sign-in recovery, desktop/phone layout and menu keyboard focus. See [audit](LUNGLEARN_MASTER_AUDIT.md) for exact commands and limitations.

This change has no SQL migration or production mutation. It is not the earlier merged free-access release. [Readiness](PRODUCTION_READINESS.md) describes mixed-version auth and rollback precautions, hosted blockers and human clinical review requirements.
