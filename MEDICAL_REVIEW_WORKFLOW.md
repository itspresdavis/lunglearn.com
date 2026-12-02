# Medical review workflow

Editorial states, in order of the allowed transitions in `src/lib/editorial.ts`:

1. Draft.
2. Source verification required.
3. Clinical review required.
4. Changes requested.
5. Approved.
6. Published.
7. Review overdue.
8. Archived.

`published` is reachable only from `approved`. Clinical publication requires a named reviewer with verified credentials, dated evidence, a future review date, and a `reviewedVersion` matching the current positive integer `version`. The publication date must be on or after both the human review and credential verification dates, and on or before the current UTC date. References and review evidence require complete HTTPS URLs without embedded credentials. An editor must still verify that those URLs resolve and that the material supports the item. Formula checks are required where applicable.

## Who can move a state

Today the state lives in the content module. An editor changes it in git. A reviewer is a real person named on the record. This repository does not contain a fictional reviewer.

High-risk items, including ventilator teaching, drug monographs, blood-gas interpretation, and any new anatomical mesh, stay in `clinical_review_required` until that review exists.

## After publication

A published item keeps its version, publication date, reviewer, and correction list. Increment `version` for every clinically meaningful change; the old `reviewedVersion` will then block approval and indexing until a new human review is documented. This is a version check, not automatic detection of changes or a cryptographic binding to content. A source reviewer must confirm that edits increment the version and that the linked evidence covers that exact version. When `reviewDueOn` is due or past, `publishBlockers` prevents indexing when evaluated. An editor must explicitly change the source status to `review_overdue`; no scheduler currently performs this transition. Revalidate/redeploy affected static pages and the sitemap when publication status changes. No review interval is being pretended for items that were never approved.

For a patient guide or disease reference, setting an individual record to `archived` removes its public page and directory entry on deployment. The record stays in the editorial inventory. This differs from `clinical_review_required`, which leaves the resource available with its draft disclosure and excludes it from indexing. Other resource types require verification of their own withdrawal routes and cross-links.

## Reporting

The public report form depends on the account-backed service and is unavailable while that service is disabled. The administrator queue is not a substitute for a functioning public intake channel. Administrators, editors, and reviewers can mark stored reports resolved when the service is operational. Unpublishing is a source change, not a silent flag, until the content moves into the database; static pages and caches must be revalidated or redeployed.
