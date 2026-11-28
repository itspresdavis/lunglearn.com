# Deployment

The application builds with `npm run build` and starts with `npm start`.
A successful local build is not evidence of a public deployment.

## Release checks

Run `npm run format:check`, `npm run lint`, `npm test`, and `npm run build`.
The integration suite uses an ephemeral PGlite database over the PostgreSQL wire
protocol. Also verify a staged Vercel deployment with its actual database, TLS,
and connection pool before calling persistent accounts production-ready.

## Production database

Use a dedicated Lung Learn PostgreSQL database, never the RWN database. Apply
`db/production-store.sql` to initialize the private `lung_learn` schema. Set the
server-only `DATABASE_URL` to a pooled connection with access to that schema.
The earlier `db/migrations/001_initial.sql` is an unused relational design;
it is not the schema used by this adapter.

All application operations are awaited. Each operation locks the state row,
executes the existing business rules, and commits the new JSONB state and any
verification-file changes in one transaction. Verification ciphertext is kept
in a separate table and loaded only for authorized, unexpired file tokens.
The schema is not exposed through a public Data API; RLS is enabled and PUBLIC
has no privileges. Use the schema owner or a suitably restricted server role.
Never place database credentials in NEXT_PUBLIC variables.

This adapter is suitable for an initial small deployment. The single state row
serializes operations and reads the application snapshot; benchmark before
higher traffic and migrate hot collections to relational tables before scaling.
It does not claim a production load-test result. Local development can use the
file adapter. Production never falls back to /tmp or a local JSON database.

## Environment

- `NEXT_PUBLIC_SITE_URL`: the verified public origin for metadata and sitemap.
- `DATABASE_URL`: required for production accounts and saved work.
- `SESSION_SECRET`: strong random secret for session-token hashes.
- `APP_ENCRYPTION_KEY`: 32 random bytes encoded as base64 for files and MFA.
- `ADMIN_EMAILS`: development only. Public production registration always creates
  a learner. Verify the owner's identity before provisioning an administrator
  through an authenticated database administration workflow.
- Stripe keys and price IDs: leave unset until billing is explicitly configured.
  Access pages state that memberships are unavailable and offer the free library.
- Tutor configuration: the optional tutor uses the keys documented in `.env.example`.

Without a production database, account forms explain that saving is unavailable,
and write APIs return 503. This is a fail-closed deployment state, not a complete
account service. Secrets must be supplied in Vercel's protected environment.

## Vercel and domain

Intended team: Preston Davis (`anlos`, `team_mkHPIjbhDOvDqj697UDMDlWX`).
Confirmed project: `lunglearn.com` (`prj_RjWu4wEkF8cT9Zr7oWtBxzRvo3uH`).
Repository: `itspresdavis/lunglearn.com`. GitHub integration deploys pushes to main.
The framework preset was incorrectly set to Other, so deployments published
only the four files in public/anatomy and the homepage returned Vercel 404.
The authenticated Chrome dashboard exposed this despite connector access errors.
Set the project preset to Next.js and retain `vercel.json` with `framework: nextjs`
to keep future deployments consistent. Production deploys from main.
The custom domains have valid configuration and are assigned to Production.

Stage a production deployment, verify public pages plus registration, sign-in,
saved notes across separate instances, logout, and absence of runtime errors.
Then assign the verified `lunglearn.com` and `www.lunglearn.com` domains. Confirm
DNS, HTTPS, unauthenticated HTTP 200, sitemap, robots.txt, and social preview.
Search-engine indexing is asynchronous and cannot be guaranteed by deploying.

## Content and assets

Clinical drafts retain review notices and noindex metadata. A named reviewer is
required before publication; deployment must not silently mark drafts reviewed.
The homepage preview is captured from the existing BodyParts3D model; its license
and provenance are recorded under `public/anatomy` and `docs/design`.
