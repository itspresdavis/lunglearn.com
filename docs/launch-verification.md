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

Live release: `c4482ee97b2b929340763e59d08e49e8857f6346`.
Deployment: https://vercel.com/anlos/lunglearn.com/75BLdf5ZUJCUw9ufyyVjYV9kSmDr.

The prior Other framework preset published only four anatomy assets. Changed
it to Next.js in the authenticated Chrome dashboard and added vercel.json to
keep the deployment framework explicit in source control.

Unauthenticated HTTPS returned 200 for lunglearn.com, www.lunglearn.com, the
Vercel alias, atlas, academy, calculators, search, board prep, pricing, signup,
robots.txt, sitemap.xml, social image, and the complete 8,041,132-byte model.
A browser without Vercel login loaded the homepage and returned 19 search
results for oxygen. The public site is live; domain configuration is valid.

## Remaining product configuration

1. Confirm the separate database's organization and any cost before provisioning.
2. Set production database and encryption/session secrets in protected environment.
3. Test accounts and saves across hosted function instances with the real TLS pool.
4. Configure billing before offering memberships. Clinical drafts need named review.

The single-row JSONB adapter is an initial deployment solution, not a high-volume
architecture claim. Its scaling limitation is documented in DEPLOYMENT.md.
