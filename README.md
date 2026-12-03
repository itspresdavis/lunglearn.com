# Lung Learn

Lung Learn offers free respiratory education and learning tools for patients, students, educators, and healthcare professionals. The application includes courses, a thoracic anatomy atlas, a respiratory simulator, question practice, calculators, and a workspace for returning learners.

## Get started

Use Node.js 22. With nvm, run `nvm use` to select the version used by CI.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. The default development setup uses a local file store for synthetic learner data. The public library works with no database credentials or service keys. See [.env.example](.env.example) for optional settings.

## Check your work

Install Chromium once with `npx playwright-core install chromium`, then run `npm run verify` for the same checks as CI. The integration checks start their own loopback servers and the account suite creates a disposable database. See [Testing](TESTING.md) for individual commands and report locations.

## Find the right file

| Change                         | Start here                                                                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Lesson, question, or reference | [Content files](src/content) · [Content accuracy policy](CONTENT_ACCURACY_POLICY.md) · [Medical review workflow](MEDICAL_REVIEW_WORKFLOW.md) |
| Page or interactive feature    | [Route entry points](src/app) · [Engineering guide](docs/architecture.md)                                                                    |
| Simulator model or activity    | [Simulation engines](src/lib/simulator) · [Simulator review candidate](docs/audits/SIMULATOR_READINESS.md)                                     |
| Data access or schema          | [Server adapters](src/server) · [Database README](db/README.md)                                                                              |
| Hosting or release             | [Deployment runbook](DEPLOYMENT.md) · [Production readiness](docs/audits/PRODUCTION_READINESS.md)                                            |

The site serves the licensed GLB committed in [public/anatomy](public/anatomy). Run `npm run anatomy` only when rebuilding that asset from the BodyParts3D archive. [Anatomy sources and license](ANATOMY_DATA_SOURCES.md)
