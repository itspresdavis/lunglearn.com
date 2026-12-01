# Roadmap

The order matches the product plan. Items already in the repository are not repeated as if they were still unstarted. See `IMPLEMENTATION_STATUS.md` for the code inventory and `docs/audits/PRODUCTION_READINESS.md` for current hosted status.

## Foundation, remaining

Verify the dedicated LungLearn PostgreSQL connection using the existing server-only record store. The active baseline is `db/production-store.sql` (version 2) with `db/runtime-role.sql`; never apply `db/archive/001_initial.sql`. Migration 003 requires separate approval. No database credentials belong in the browser. Complete hosted account recovery, backup restoration and Stripe test lifecycle verification before considering live sales.

## Anatomy

License and import a female dataset as separate meshes, not a recolor. Add lung parenchyma, pleura, and a true carina only from a source that already contains them. Add magnified alveolar models as a separate scale, with a caption that they are microscopic. Keep the layer checkboxes honest when a layer is still empty.

## Academy and reference

Expand lessons, diseases, and drugs under the editorial states. Add doses only with a cited label and a reviewer. Do not backfill epidemiology with round numbers.

## Board preparation and simulation

Verify the current official NBRC outline and examination structure before expanding original questions; do not infer readiness from question count. Do not copy the outline’s wording into items. Add waveform, ventilator, and neonatal cases as more authored simulations, each with its assumptions on the page.

## Institutions

The classroom and inquiry tools are the start. A real institutional license needs a contract, a seat count, and a privacy review for education records. Grade export should wait until that review exists.

## Release checks still open

Strengthen the existing content-security policy where evidence warrants. Complete screen-reader testing, measured frame time on representative devices, ongoing dependency review, and a real isolated restore from the dedicated production database. `DATA_DIR` is a development fallback, never production persistence.
