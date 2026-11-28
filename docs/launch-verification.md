# Launch verification — November 28, 2026

Source: `itspresdavis/lunglearn.com`, merged to `main` through PR #2 as
`6e16096077d53ed71c3f017a45150bdad726bc26`.

## Checked locally

- Prettier formatting, ESLint, TypeScript, production build (126 prerendered entries).
- Production HTTP sweep: 106 routes returned 200; registration without a database returned 503 as designed.
- 35 automated tests: original 27 and 8 PostgreSQL adapter tests using PGlite.
- Account/session persistence across new store instances and a closed/reopened pool.
- Concurrent note writes, duplicate registration, shared rate limits, encrypted
  verification bytes, production role protection, session revocation, fail-closed
  serverless configuration.
- Browser at 1440px and 390px: homepage, no horizontal overflow, mobile menu,
  Escape dismissal, dark/light mode. Site search returns matching records.
- P/F calculator returns 100 for 80 and 0.8; public practice form scores and reviews.
- HTTP registration, save note, logout, login, and retained note in local development.

## Hosted evidence

GitHub CI passed for the branch, PR, and merged main commit. Vercel reports
production deployment success: https://vercel.com/anlos/lunglearn.com/BnN1Qt66AC4Tk9JwfP7v2wBH2eGv.
The preview redirects to Vercel login. After deployment, `lunglearn.com`,
`www.lunglearn.com`, and `lunglearncom.vercel.app` each returned Vercel 404.
Both custom domains resolve to Vercel; project assignment is unverified.
The connector returns 404 for the confirmed project ID. Team access requested.

## Still required before declaring a complete live release

1. Restore Vercel settings access for the existing project; inspect domain assignments.
2. Confirm the separate database's organization and any cost before provisioning.
3. Set production database and encryption/session secrets in protected environment.
4. Test accounts and saves across hosted function instances with the real TLS pool.
5. Attach domain, check DNS/HTTPS, and test without a logged-in Vercel session.
6. Configure billing if paid memberships are to launch; otherwise retain the
   explicit unavailable membership state. Clinical drafts require named review.

The single-row JSONB adapter is an initial deployment solution, not a high-volume
architecture claim. Its scaling limitation is documented in DEPLOYMENT.md.
