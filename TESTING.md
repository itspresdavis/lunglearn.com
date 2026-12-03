# Testing

## Run the same checks as CI

Run these commands from a clean checkout with Node.js 22.

```bash
npm ci
npx playwright-core install chromium
npm run verify
```

On Linux images that lack Chromium's system libraries, use `npx playwright-core install --with-deps chromium`. If Chromium is already installed, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its executable path. Network access is needed to install packages and browsers, fetch the build font, and run the dependency audit.

`npm run verify` runs formatting, Vitest, lint, the Next.js production build, standalone type checking, account HTTP tests, the isolated database restore, public route and browser smoke tests, and the production dependency audit. The build comes before type checking and smoke tests because Next.js generates route types and the smoke tests run the compiled application.

## Run a focused check

| Command                                           | What it verifies                                                                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test -- tests/calculator-integrity.test.tsx` | One named Vitest file. Replace the path to choose another suite.                                                                            |
| `npm run format:check` and `npm run lint`         | Source formatting and lint.                                                                                                                 |
| `npm run build` then `npm run typecheck`          | Production compilation, prerendering, and TypeScript.                                                                                       |
| `npm run test:local`                              | Public routes and Chromium workflows against one disposable loopback production server. Run after building.                                 |
| `npm run test:accounts`                           | Account, ownership, and saving behavior against an isolated Next server and a synthetic database. Run after building.                       |
| `npm run test:recovery`                           | Restore a synthetic backup to a fresh PGlite instance, then inspect records, schema versions, row-level security, and transaction rollback. |

Account and public smoke reports go to the ignored `test-results/` directory. Set `ACCOUNT_SMOKE_REPORT` or `SMOKE_REPORT` to choose another output path. CI keeps the reports as an artifact. Exact release evidence and hosted prerequisites are recorded in [Production readiness](docs/audits/PRODUCTION_READINESS.md).

To rerun only the public HTTP or browser suite, start a local production build with `npm start -- --hostname 127.0.0.1 --port 3101`. Then run `npm run test:public` or `npm run test:browser`. Set `SMOKE_ORIGIN` for a different loopback port. These scripts are local fixtures and the public HTTP suite includes requests that verify disabled writes. Use the [deployment runbook](DEPLOYMENT.md) for hosted checks.

To inspect a signed-in workflow manually, run `LUNGLEARN_BROWSER_FIXTURE=true npm run test:accounts` in a shell that supports inline environment variables. Open the loopback URL printed after the account checks. The process keeps the synthetic fixture available until you stop it.

## Choose the right evidence

- Browser smoke tests exercise narrow layouts, study and practice navigation, guest progress, simulated response failures, and atlas recovery with software WebGL.
- Calculator tests cover worked examples, units, range limits, and relevant decision boundaries. Add a case to the appropriate calculator suite when changing a formula, and update the on-page explanation and sources together.
- Account and recovery tests use synthetic records and disposable stores. Hosted accounts require a separate staging pass on the actual connection pool, TLS, isolation, and backup controls.
- Clinical source checking and reviewer approval follow the [medical review workflow](MEDICAL_REVIEW_WORKFLOW.md). A passing build and browser run establish application behavior.
