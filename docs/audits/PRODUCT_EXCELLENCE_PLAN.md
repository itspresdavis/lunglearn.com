# Product priorities — 2026-11-29

Current work preserves PR #7 navigation/connected topics and PR #8 two-plan billing.
The integration adds a complete locally tested CE-record workflow, default disabled;
it does not make the whole platform commercially ready. Readiness and release gates
live in [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md).

## Next three engineering tasks

1. Restore access to the exact LungLearn Supabase/Vercel projects; verify durable
   accounts, password/MFA recovery, complete data export/deletion and actual restore
   in isolated staging. This is the dependency for hosted learning and paid launch.
2. Finish provider-level tests and financial reconciliation for both annual plans:
   refunds, payment failures, renewal, cancellation, portal and expiry. Build a real
   cash/fee ledger with dated expenses. Keep live billing disabled meanwhile.
3. Build the next student slice: versioned attempt history and transparent mastery
   recommendations against reviewed original questions. Use the current official
   NBRC outline; keep incomplete premium marketing disabled.

## Professional experience

Implemented: self-reported provider credits, editable/deletable records, one personal
renewal target with a user-recorded source, honest tally rules, saved-course search,
20-at-a-time display, 500-record bound and CSV/JSON export. Student Plus includes the
same workflow; expired members retain read/export/delete. No insecure uploads.
Next: multiple credential cycles and category requirements only with verified rules;
private certificate storage only after file/retention review; extend existing saved
bookmarks into collections rather than building another library store.

## Learning and free discovery

Preserve the shared navigation, four connected topic paths, abbreviation-aware search,
mobile lesson contents, patient category jumps and professional direct references.
No duplication of canonical content. Expand educational depth through qualified
reviewed modules rather than volume. Prioritize complete patient → source/print,
student → explanation → saved progress, and professional → formula → references.

The official [NBRC RT page](https://www.nbrc.org/rt/) and its linked
[January 2027 outline](https://www.nbrc.org/doc/RT-DCO) were checked in this pass:
185 total items (160 scored, 25 pretest), four hours; scored blueprint has 100 breadth
and 60 depth items. The official FAQ lists first availability January 4, 2027 and
separately describes the legacy CSE window. Do not conflate these pathways. This
verification does not establish LungLearn question coverage or reviewer approval.

## Design and clinical dependencies

Continue the existing navy/teal tokens, Inter body and restrained serif entry headings.
CE screens use flat record rows, labeled controls, quiet secondary actions, keyboard
focus recovery and responsive columns. Verify first-time comprehension with real
students/clinicians/patients; screenshots do not prove learning efficacy.

Clinical resources require named qualified reviewers, credential evidence, verified
source dates, review deadlines and correction histories. Preserve draft labels/noindex.
Source control is the current editorial workflow; scheduled status transitions and
cache expiry need implementation before approving time-sensitive clinical material.

## Growth after core readiness

Contextual ad eligibility/consent/suppression, real sponsors, institutional seat tools,
privacy-preserving analytics and outreach administration remain future work. No
publisher approval, sponsor, accreditation, earnings or capacity is assumed. Use
measured staging workload and real bills before adding paid infrastructure.
