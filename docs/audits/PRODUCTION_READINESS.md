# Current release manifest and production readiness

Pre-release verification updated 2026-11-30 Eastern (2026-12-01 UTC). This document describes the reviewed candidate and release gates, not a live deployment monitor. Check [PR15](https://github.com/itspresdavis/lunglearn.com/pull/15) and the Vercel deployment source for the exact current head and deployment. Final publication evidence is retained in the canonical Lung Learn Deliverables directory and RESUME.md.

## Identity and integration

- Repository: itspresdavis/lunglearn.com. Main before this release:86b5e2fd100e51296a70c0833082ba1b7ae5bfd4.
- One candidate branch:release/atlas-learning-experience /PR15. This polish milestone builds on bfb0705d59a8fa10f03cddf676d7c762319ac35f, retaining all prior PR10–14 work and free-launch policy. No duplicate PR stack.
- Native Chrome owner access recovered this pass. The actual anlos/lunglearn.com dashboard identifies production deployment FjDbGghyQST5jf9L6jmgMc1qF1oX at86b5e2f; branch preview opens in that signed-in session. Connector lookup remains unavailable; this is separate from browser access and site health.
- Vercel project:prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH /team anlos /domain lunglearn.com.
- Preview alias:https://lunglearncom-git-release-atlas-learning-experience-anlos.vercel.app. Do not weaken deployment protection. Require the dashboard's exact final-head source and interactions before release.
- Dedicated database:ajbwbvbvuskouiftvhzc. Connector permission remained denied on the last direct check; no unrelated project queried or substituted.
- No new migrations, variables, services, dependencies, paid purchases or clinical geometry in this milestone.

## Readiness matrix

| Area               | Implemented/local evidence                                                                                                                                                           | Remaining limit                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Free access        | All education free; historical premium metadata does not gate public education. New checkout and enrollment uploads410 even without accounts                                         | Preserve historical customer agreements, reconciliation and private billing portal                                                                                         |
| Student continuity | Actual first lesson/course outline; opt-in browser reading marks and canonical next lesson; empty controls collapsed                                                                 | Browser-local,40-lesson bound; reading marks are not mastery or cloud sync                                                                                                 |
| Navigation/search  | Reachable result pages, preserved query/type, explicit3D actions; clear section/breadcrumb state; mobile focus/inert lifecycle                                                       | Physical devices and full screen-reader evaluation remain outstanding                                                                                                      |
| Atlas/practice     | 74 modeled structures,15 original versioned items; mode/source/record URLs; reversible setup with retained real selection; missed-first per-format answer review and guided controls | Partial male geometry; no lung surfaces, pleura, alveolar/female meshes fabricated                                                                                         |
| Mechanics/ABG      | Existing model/laboratory/feedback preserved. Mechanics six controls,3 curves,3 comparisons,4 checks                                                                                 | Source-linked draft/noindex; qualified clinical approval still required; not patient prediction                                                                            |
| Accounts/data      | Existing password/session controls and67 isolated SQL-backed HTTP checks preserved                                                                                                   | Hosted accounts remain disabled. Email ownership, password/MFA recovery, export/deletion/retention, complete attempts, real TLS/schema/roles/backups/restore not certified |
| Costs              | Static education plus existing provider architecture; no new recurring service or runtime AI call                                                                                    | Actual provider costs/CWV/capacity not established                                                                                                                         |

## Executed local verification

npm ci; format:check; lint; typecheck;452 tests/37files; production build260 pages;67 isolated account HTTP checks (PGlite loopback, not hosted PostgreSQL);252 public HTTP checks/zero failures; production dependency audit0 reported vulnerabilities; diff check. Exact-head CI and Vercel status are linked in PR15. A Ready build is not a hosted interaction test.

Actual local production browser: phone-layout menu focus/Escape/destination; first lesson completion→real next lesson;36-result respiratory query→page2;74-structure model; guided direct steps→practice with source context; actual canvas pick→setup edit→Return→same selected structure/answer;3-question text completion with selected distractor feedback and missed-first summary; keyboard topic choice; homepage no page/button overflow across320/375/390/430/768/1024/1440/1920. See LIVE_SITE_CRASH_TEST.md and source coverage ledger for scope. No Safari/Firefox/physical device/full WCAG/CWV/scale claims.

## Authorized rollout

Publication is explicitly authorized. Owner Chrome authentication is usable, so the earlier login-only blocker is resolved for browser verification. No credentials are needed in chat and no protection should be disabled.

1. Verify exact final candidate CI/build and inspect its protected preview in the signed-in owner browser. Confirm free access, direct labs/atlas/navigation and clinical draft labels.
2. Release this single reviewed PR through the existing main-branch Vercel Git deployment. This produces a production-environment build rather than treating a preview promotion as the same tested artifact. Production configuration is unchanged; account/CE/provider gates stay closed.
3. Verify the resulting production deployment's source commit and domains in the actual Vercel dashboard. Run public HTTP checks and real production educational interactions, including ABG/mechanics/atlas, clinical noindex and checkout/upload410. Inspect available runtime errors. Do not infer database health from a homepage or feature flag.
4. Do not separately merge, close or retarget the old stack as another release. Any provider-level account activation/migration/live billing remains outside this interface release.

Existing configuration names only: DATABASE_URL, SESSION_SECRET, APP_ENCRYPTION_KEY, NEXT_PUBLIC_SITE_URL; CEU_ORGANIZER_ENABLED separately gated. No production secrets copied, printed or moved into preview.

## Recovery

For a polish regression, redeploy the tested bfb0705 candidate using the correct production environment; it retains free access, mechanics and authVersion/current credentials. An immediate rollback to the older86b5e2f production would also restore older paid-offer code, so do not use that as a free-policy-preserving fallback. Revert/redeploy interface changes; do not restore customer records, cancel agreements, undo session revocation or change database schema. No migration rollback is required. Existing browser learning schema is unchanged.

Dedicated hosted schema/role/backup verification, safe account lifecycle completion and qualified clinical review remain separate release gates. The general bank is still12 questions; the four lab checks and15 anatomy items are not a comprehensive examination product.
