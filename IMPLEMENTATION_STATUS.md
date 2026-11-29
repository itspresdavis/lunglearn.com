# Implementation status

Updated November 28, 2026, America/New_York. Launch work was merged to `main` through PR #2. The public site is live at https://lunglearn.com after correcting the Vercel framework preset to Next.js. Counts below are the arrays in this commit, also rendered by `resourceCounts()`.

## Working in this repository

- Public site with the fifteen primary destinations, light and dark themes, and a shared search index.
- Career guides, versioned BLS statistics, and four school records checked on institution sites. Tuition and outcomes are null.
- Adult male thoracic atlas: 74 named meshes, 325,415 triangles, 8,041,132 bytes. Mesh picking is a raycast. Layers with no mesh are disabled. The female control does not show a recolored male.
- Eight lessons, fifteen disease entries, eight medication monographs with no doses, four clinical reference notes, twenty-six calculators, twelve original questions, two short practice forms, three simulations.
- Accounts, sessions, study notes, bookmarks, spaced-repetition cards, classrooms, assignments, and institutional inquiries.
- Student verification upload and attestation, encrypted files, one-minute reviewer links, and a refusal to approve evidence that has no enrollment dates.
- Stripe checkout, portal, consent, and webhook code paths. Checkout does not charge anyone until keys are present.
- Admin screens for accounts, verification, editorial state, reports, finance, and security events.
- Unit tests for formulas, entitlements, renewal price, editorial blocks, search, the GLB raycast, simulation flow, spaced repetition, finance labels, and verification privacy. `npm test` and `npm run build` passed in this workspace.

## Not done

- No female anatomical model, no lung parenchyma, pleura, alveoli, carina, phrenic nerve, vagus, or lymph mesh. Text records say so.
- No diseased meshes. Disease pages do not tint the healthy model and call it pathology.
- No 185-item examination, no specialty credential bank, and no claim of NBRC endorsement. Full-length exams on record: 0.
- Clinical lessons, diseases, drugs, questions, simulations, and reference notes have no named reviewer. They are readable drafts and are excluded from the sitemap.
- Vercel project `lunglearn.com` is confirmed through its GitHub integration. No hosted Lung Learn database or Stripe configuration has been confirmed. The PostgreSQL adapter is implemented and locally integration-tested; hosted configuration and verification are still required. Production refuses temporary file storage.
- State wage tables were not imported. BLS publishes them; this build links to BLS instead of reprinting an unchecked workbook.
- CoARC’s directory was not copied. Four programs are listed from their own websites.
- Frame rate on an Apple M1 was not measured. The asset size and triangle count are measured. Do not treat them as a frame-rate benchmark.
- Continuing-education credit is not claimed.
- A generative tutor runs only if `AI_TUTOR_URL` and `AI_TUTOR_KEY` are set. Otherwise the tutor returns search hits.

## Credentials still required

- `SESSION_SECRET` and `APP_ENCRYPTION_KEY` before production.
- A verified owner and authenticated database role provisioning for the first administrator. `ADMIN_EMAILS` is development-only; production signup never grants administrator access.
- Stripe secret, webhook secret, and price ids for the $4.99 and $9.99 prices, plus tax settings the owner chooses.
- Written permission from CoARC before any commercial reuse of the accredited-program directory.
- Named clinical reviewers before any clinical item moves to `approved` or `published`.
- A licensed female model and missing organ meshes, without buying a license unless the owner approves the cost.

## November 28 launch work

- Rebuilt the homepage and shared navigation/footer with an editorial visual system,
  responsive layout, actual atlas imagery, keyboard menu dismissal, and dark mode.
- Added PostgreSQL transaction-backed persistence and encrypted file storage in a
  private schema. Eight integration tests exercise it through PostgreSQL's wire
  protocol against local PGlite; hosted TLS and multi-instance behavior remain unverified.
- Public registration cannot claim administrator status from an email match.
- Added production fail-closed account states, truthful unavailable memberships,
  search without JavaScript, accurate access labels, and draft notices on practice forms
  and simulations. Added a social preview and homepage canonical metadata.
- Standardized source formatting with Prettier; added its check to CI. Patched
  PostCSS via a pinned compatible override; npm audit reports no known vulnerabilities.
- Browser checks: desktop/mobile homepage, mobile menu and Escape, theme switch,
  search, P/F calculator (80 / 0.8 = 100), and practice scoring. Local HTTP checks:
  registration, login/logout, saved note, and persistence after login.
- Public launch verified: lunglearn.com, www.lunglearn.com, and the Vercel alias
  return HTTP 200 without authentication. Fourteen hosted URLs/assets passed;
  browser search returned 19 oxygen results. The previous Other framework preset
  published only anatomy assets. Corrected the dashboard and added vercel.json.
- Remaining product requirements: dedicated production database and secrets,
  Stripe configuration, and named clinical reviews. Search-engine indexing is
  asynchronous and has not been verified.

## Platform quality overhaul

- Replaced the rejected landing-page treatment with a consistent learning workspace,
  responsive navigation, course filtering, structured lesson reader, deliberate
  answer checking/retry, searchable calculators, and useful guest learning entry.
- Split mixed-purpose client files into feature components and separated database
  types, domain rules, development persistence, and the production record repository.
- Replaced global snapshot locking with owner/lookup indexes and scoped transactions;
  tested lookup isolation with 100,000 synthetic learner records.
- Added bounded request parsing, Zod action contracts, safe internal paths, strict
  consent, date validation, sanitized error IDs, private cache controls, asynchronous
  password hashing, and MFA token rotation/rate limits.
- Free lessons/calculators/practice/anatomy records avoid session lookups and are
  statically generated. Public search reuses its index and has cache headers.
- See docs/quality for reproducible HTTP results and docs/capacity-plan.md for explicit
  production requirements. No claim of 100k MAU readiness has been established.
