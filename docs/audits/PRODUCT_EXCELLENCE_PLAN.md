# Product excellence — next verified slices

2026-11-29. This plan separates shipped prior work, this unmerged slice, and future work.

## Current product

The existing live release has three audience entrypoints and free core learning/reference resources. Student Plus is optional $45/year and test-only. Clinical drafts remain marked and noindex. This branch improves account security, the study workspace and practice/review flow; it does not activate hosted accounts or publish new clinical resources.

## Priority and acceptance

| Order | Slice | Acceptance evidence |
| --- | --- | --- |
| 1 | Hosted account foundation | Authorized LungLearn-only credentials; restricted pooled role/TLS; two-account isolation, restart persistence, MFA and recovery; actual isolated restore. Investigate prior customer data before claiming recovery. |
| 2 | Complete the learning loop | Implemented locally: acknowledged/retryable practice saves, versioned results, server scoring, course progress and lesson links. Next: durable in-progress resume, archived question versions, attempt history, and real PostgreSQL staging races. |
| 3 | Clinical trust and reference reading | Named qualified reviewers and credential evidence; verified source dates; overdue/withdrawn presentation and cache invalidation; source/report/print paths usable on mobile. No bulk unreviewed article generation. |
| 4 | Patient/professional discovery | Search synonyms and abbreviations, concise resource summaries and review labels. Patient → guide → official source/print; professional → concept → calculator/reference. Preserve canonical content and URLs. |
| 5 | Advanced learning | Confirm official NBRC 2027 blueprint before exam-specific changes; reviewed original question sets, deterministic scenarios and versioned results. No comprehensive-bank or endorsement claim. |
| 6 | Growth readiness | Paginated study collections, batched classrooms, real-user metrics, reviewed cost alerts and isolated workload testing. Publish capacity only after measured evidence. |

## Design system

Preserve the current typography, icon library, light/dark tokens and shared navigation. This slice tightens study reading width, avoids stretched empty panels, preserves multiline notes, adds explicit status/error/loading/empty states and clear sign-in recovery. Next: unify pending/error form conventions across MFA and educator tools; test contrast, keyboard/focus, narrow layouts, long content and actual assistive technology. Practice now uses a quiet question column with a compact session outline, large answer targets, explicit selected states and per-question answer/source review. Course lists are grouped with accessible disclosure and real progress. Do not replace useful components merely to restyle them.

## Clinical and paid-feature gates

All clinical publication requires real qualified human approval and dated evidence. Sources and automated formula tests alone are insufficient. No clinical reviewer or endorsement was added here. Actual Stripe test-provider flows and reviewed advanced learning value must precede a separate request to enable sales. Essential patient/professional education stays free.

No new services, paid infrastructure, production migrations or automated clinical rewrites are approved by this plan. Use [production readiness](PRODUCTION_READINESS.md) and the [findings ledger](LUNGLEARN_MASTER_AUDIT.md) for blockers rather than duplicating operations documentation.
