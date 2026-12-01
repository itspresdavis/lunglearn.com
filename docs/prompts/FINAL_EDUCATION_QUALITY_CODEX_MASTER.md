# Codex execution directive: LungLearn clinical education excellence and 2027 NBRC completeness

**Source repository:** `itspresdavis/lunglearn.com`
**Live site:** https://lunglearn.com
**Known baseline at audit start:** `main` SHA `b2e810b62386d15a7a2b2a3ad5df446ad443ee0d`, 2026-12-01 Eastern
**Audit:** `docs/audits/EDUCATION_QUALITY_AND_NBRC_2027_AUDIT_2026-12-01.md`
**Current review branch:** `audit/2027-nbrc-clinical-depth`
**Audience policy:** always-free patient education and essential clinical references; optional $45/year Student Plus and $20/year Professional Plus only when valuable and launch-safe
**Non-negotiable:** source-grounded original medical education, math you can independently verify, qualified human review, no fabricated authority, no deceptive NBRC endorsement, no mass-generated AI filler.

## Your job

Perform a deep, **implementation-oriented** full-stack quality and education pass that advances the existing LungLearn website toward a real, exceptionally high-quality pulmonary and respiratory therapy educational product. This is not a request for a hero redesign, an impressive changelog, or a generic prompt-based content generator.

Inspect actual code, actual deployed routes, existing PRs, CI, hosted integrations available under the correct authorized project scope, primary medical sources and current NBRC requirements. Reproduce and fix verified problems. Build complete, polished teaching workflows, not feature shells. Maintain a clear distinction between delivered functionality and unapproved clinical content.

### First move: reconcile current development work

- Inspect `main`, PRs and CI at time of execution; the observed main SHA and branches may already have changed.
- There were stacked PRs #11-14 and recently merged PRs #15-16 at the audit snapshot. **Do not blindly merge or overwrite** those changes.
- Inspect this review branch's initial exam guide, 2024 AARC/ARDS explanatory safeguards and A–a precision fix. Validate them against official current sources and test suite before reuse or merge.
- Preserve functioning ABG lab, ventilation mechanics lab, hemodynamics explorer, educational 3D atlas, browser storage, editorial status, source provenance, and accessibility improvements.
- Work in isolated, reviewable branches. Never directly modify production accounts, live Stripe, Vercel environment variables or production schema without specific authorization. Dedicated Supabase project `ajbwbvbvuskouiftvhzc` only if accessible and authorized. **Never use the RWN project**.
- Report current facts, not historic success claims.

## Definition of educational excellence

A LungLearn teaching unit is not complete until a student can **understand, apply, explain and verify** the concept. Each cornerstone module should have:

1. A narrow learning objective, prerequisite and applicable NBRC 2027 *official* content objective ID (or a truthful “general foundational learning, not mapped” flag).
2. A carefully written original explanation of underlying physiology/biophysics/diagnostic logic, showing both mechanism and limits.
3. Authoritative source links including named author/organization, edition or publication date, source access date, important guidelines and original methods/studies when appropriate.
4. An interactive visualization that adds learning value, not a decorative asset. Every chart needs units, labels, source description, accessible text or table fallback and edge-state behavior.
5. An independently reproducible worked example with units, explicit assumptions, no premature rounding and a ground-truth result.
6. At least two important misconceptions or counterexamples, with explanations of why they fail.
7. Original formative questions using meaningful distractors and **separate correct- and wrong-option rationales**.
8. A deterministic fictional clinical-judgment case that distinguishes information gathering from decisions, shows the user's reasoning and never invents a patient's response.
9. Helpful feedback, next-step remediation, durable progress when accounts are available, and honest device-only fallback otherwise.
10. A named qualified human review workflow with pending/approved/rejected states, reviewer credential evidence, content version, approval and next review dates. Never invent signoff.
11. A “what this does not tell you” caveat and no patient-specific medical advice.
12. Tests for navigation, keyboard/screen reader, mobile, source records, render without WebGL, scoring and data persistence where applicable.

**Writing standard:** natural educational prose by an experienced respiratory educator, precise terminology introduced progressively, purposeful examples, no motivational filler, no repetitive AI cards, no unexplained jargon, no meaningless percentages or fake pass prediction.

## Workstream A: real 2027 NBRC outline mapping, not superficial claims

Use the primary [official NBRC Respiratory Therapy Examination Detailed Content Outline, January 2027](https://www.nbrc.org/wp-content/uploads/2025/06/RT-Examination-Detailed-Content-Outline-January-2027.pdf). Verify current edition and facts. The outline describes four hours, 185 total items, 160 scored (100 breadth, 60 clinical judgment), 25 unscored. Breadth group counts: Patient data 25, Management of devices and patient safety 25, Initiation and modification of interventions 50. Clinical judgment: Information gathering 20 and Decision making 40. Scored pediatric distribution must be described correctly: 15-18 of the overall 160 items, not just the depth portion.

**Implement**
- Create a versioned structured blueprint mapping for *every official detailed content objective and subtopic*, with source-text location/reference, edition, hierarchy, category and validation tests checking counts and stable objective IDs. Summarize/paraphrase factual taxonomy carefully, do not violate NBRC copyright or pretend exam ownership.
- Add a searchable educator and student-facing topic coverage map indicating **unaddressed / draft / source verified / qualified-review approved / released**, with explicit links only where genuine reviewed material exists.
- Keep separate distinctions for 2026 TMC/CSE and 2027 RT examination. Question q7 on historical TMC may remain as historical information but must never count as validated 2027 board-prep coverage.
- Build honest study pathways for neonatal/pediatric, adult, community/outside-hospital cases and clinical judgment, according to official objective distribution.
- Never state “full 2027 exam preparation”, “NBRC-equivalent”, “NBRC approved”, “pass predictor” or “every domain covered” without rigorous proof and legal authority.

**Acceptance:** automated counts reconcile at 185/160/25, 100/60, 25/25/50, 20/40, adult50/peds10 depth, hospital46/outside14 depth, overall 15–18 pediatric; unreviewed or nonexistent lessons do not count as coverage; no copyrighted actual exam questions copied.

## Workstream B: independent calculator/formula audit, high priority

Build a source and numerical test ledger for **every calculator** reachable under `/calculators`, the ABG/ventilator/hemodynamics labs and any calculation duplicated in lesson text.

For each formula require:
- Equation, constants and dimensional units verified against actual authoritative original source or current applicable clinical standard.
- Cross-check against an independent hand derivation and at least three representative gold fixtures. No tautological tests that compute expected outputs by calling the implementation under test.
- Endpoint validation for NaN, infinity, empty text, absurd values, zero denominators, unit confusion, FiO2 percentages vs fractions, pressure inequalities, pediatric contraindications, sample/temperature assumptions and impossible physiological combinations.
- Metamorphic tests where valid, e.g., minute ventilation scales with rate/volume; P/F falls with FiO2 when PaO2 held fixed; oxygen content scales with Hb under stated fixed saturation; resistance affects peak but not hypothetical zero-flow pressure in the idealized passive model.
- Maintain full precision until final display rounding; explain exactly when an intermediate rounding is unavoidable.
- Defined, transparent normal/reference intervals versus user-input safety bounds, and warnings on external unvalidated interpretations.
- Proper source versions in code and test names, editorial status and plan to resolve review findings by a qualified RRT or relevant clinician.

Specifically inspect:
- `src/lib/calculators.ts`, `src/lib/calculator-session.ts`, `src/content/tools.ts`, `src/components/calculators/calculator-form.tsx`.
- `src/lib/acid-base.ts`, `src/content/abg-sources.ts`, ABG sample math/coherence; use appropriate Henderson–Hasselbalch constants and explicit blood-gas vs chemistry bicarbonate differences.
- `src/lib/respiratory-mechanics.ts`, `src/content/ventilation-lab.ts`: passive model, unit conversions, tau, end-expiratory volume, pressure/flow discontinuities, one-breath vs cumulative trapping interpretation.
- `src/lib/hemodynamics.ts`: cardiac output, PVR, SVR, WOOD-to-dynes conversions, pressure and time assumptions.
- Original PBW/ARDSNet constants and distinction from Devine IBW; static/dynamic compliance, airway resistance and plateau/flow assumptions; Enghoff vs Bohr; oxygen content/delivery and gas equation; Winter's formula; oxygenation index; RSBI; cylinder duration and reserve caveats.

**Specific first task:** review and preserve the initial `aaGradient` unrounded-intermediate correction, test at values where early rounding changes the hundredth, ensure displayed worked steps align. Verify current 2024 AARC RSBI and 2024 Global ARDS notes added in this branch. Do not reclassify a P/F reading as a patient diagnosis. Confirm real submitted invalid calculator values show an accessible status and do not retain an old plausible result. The previous browser walkthrough was inconclusive, while source already implements validation; reproduce before claiming a defect.

**Acceptance:** an auditable CSV/Markdown ledger for each calculator with exact verified citations and gold cases; tests pass in CI; mismatched source/model semantics are fixed or blocked; no unsupported clinical recommendation. No blanket claim of mathematical perfection.

## Workstream C: create actual educational depth with cornerstone units

Build several **complete original modules**, not superficial 100-page AI content. Start with:

1. **ABG and acid-base reasoning**: Henderson–Hasselbalch, pattern determination, respiratory/metabolic primary processes, acute/chronic compensation, mixed processes, expected compensation, anion gap and albumin nuance, different sampling sources. Expand present four-case ABG lab with more *authored* physically consistent cases and step-by-step rationale. Avoid inferring clinical diagnoses from a single isolated gas.
2. **Ventilation, respiratory mechanics, waveforms**: pressure/volume/flow, plateau vs peak, PEEP and total PEEP, R×C time constant, alarm differential, pressure-controlled versus volume-controlled teaching examples, aspiration/airway risks, understanding limitations. Use the existing one-compartment lab, not a fake ventilator or patient predictor.
3. **Oxygenation and transport**: diffusion, V/Q mismatch, shunt, alveolar gas equation, CaO2, DO2, relationship to CO and Hb, oxygen support as educational concepts with authored examples. Avoid fixed nasal cannula FiO2 guesses or treatment protocols.
4. **Pulmonary function testing**: pattern interpretation, quality/acceptability, bronchodilator response concepts using current ATS/ERS publications, reproducible fictional curves with units and source notes, not unqualified diagnostic software.
5. **Pulmonary disease clinical foundation**: asthma, COPD, pneumonia, fibrosis and selected other diseases, with distinct patient-facing and clinician-level explanations, contemporary guideline context, dated access and verified reuse rights.
6. **Neonatal/pediatric and clinical judgment**: age-specific anatomy/physiology, ventilator and oxygenation differences, patient assessment, real-world care settings and safety, following current authoritative sources.

**In the first implementable slice**, finish at least one cornerstone module end-to-end and its full browser and numerical QA. Prepare additional modules for clinical review, but **never publish them as reviewed without real signoff**. For each new exam question, store stable ID, version, objective mapping, one correct answer, one option-level rationale per choice, source/date, draft/published status, review evidence, algorithm-independent scoring and error/ambiguous wording safeguards. Do not inflate 12 questions to hundreds by procedural template cloning.

For clinical cases, use authored, coherent, deterministic information and outcomes. Allow information gathering, justified choices, feedback, reassessment and competing hypotheses. Show when data is insufficient. Clearly differentiate a learning exercise from a validated competency assessment.

## Workstream D: medical editorial rigor and evidence provenance

Review `MEDICAL_REVIEW_WORKFLOW.md`, `CONTENT_ACCURACY_POLICY.md`, `docs/audits/*_REVIEW_PACKET.md` and editorial types. Require content-class-specific qualified review. Build a reviewer checklist and review queue that can attach:
- original source locator (figure/table/page/equation, chapter/section) and publication/access date,
- source strength (primary trial, consensus guideline, editorial, background textbook),
- reproduction case and clinical applicability,
- independent unit checking,
- known exceptions, contraindications and misleading shortcuts,
- professional verified credentials and review signature evidence,
- approval/version/expiration and correction history.

Use evidence hierarchy appropriately. Update clinical contexts (e.g., ARDS 2012 vs Global 2024, AARC 2024 SBT vs historical RSBI, current GOLD/GINA editions after checking exact editions and permissions). Follow license/copyright rules; do not copy NBRC questions, paywalled figures, proprietary algorithms or guideline illustrations without rights. If reviewer is unavailable, deliver source-checked drafts and review packets, **not a false published clinical reference**.

Do not bury uncertainty. Patient pages must remain comprehensible and free, with emergency/red flag language approved by humans before release.

## Workstream E: user experience that genuinely teaches

Inspect live desktop and mobile user paths, not just marketing components:
- Student: students → course → exact misconception → diagram/model → question → option-level rationale → related case → remedial path.
- Clinician: professional references → calculator → verification/source → limitation → notes or continuing-education tracking.
- Patient: symptom or disease education → clear plain-language guide → credible source → printable content.
- Instructor: free lesson → class or share link → objective coverage → reviewed content and fair provenance.

Make page intent and next action obvious; prevent navigation traps and multiple competing CTAs. Ensure loading, error, invalid, no WebGL, keyboard, screen reader, 320-1440px, tablet, iOS/Android, light/dark and reduced motion states are tested. Avoid AI-like generic filler, excessive cards and animations. Preserve existing excellent atlas and diagrams; don't invent geometry. Search should find synonymous clinical terms and correctly expose source/review badges.

**Live blockers already observed:** professional CEU organizer currently unavailable because hosted accounts are not configured, and signed-in bookmarks are disabled. Resolve through dedicated LungLearn account environment only, not via hiding the empty state or using RWN. Verify real multi-session persistence, backups/restore, scoped RLS/authorization and accessible recovery before public claims.

## Workstream F: business model, reliability, metrics

Maintain free patient and professional core education. Optional Student Plus $45/year and Professional Plus $20/year must justify recurring price with *actual working reviewed learning products* before sales activation. Protect against entitlement leaks, billing webhook replay, unapproved upgrades, and cross-user data access. Keep Stripe test-only until authorized. Source-based medical educational content must not be dictated by sponsors.

Prepare low-cost, privacy-respecting analytics for learner learning progression, retention, reviewed objective coverage, instructor referrals, return sessions, failure states and genuine paid conversions. Avoid private health records; keep consent and publisher policies in advertising. Do not claim real ad RPM, sponsor revenue or 100k user throughput without measurements.

## Mandatory verification and release gates

1. **Do baseline first:** establish exact SHA and deployed version, reproduce defects, distinguish old audit artifacts vs current code. Take before/after screenshots on supported desktop and actual representative mobile UI. Never claim all functions were crash tested when limited.
2. **Review each changed algorithm independently:** source locator, alternate numerical derivation, test vectors/bounds and failure explanation. Add tests BEFORE fixing confirmed failures where possible.
3. **Run repository checks**: `npm ci`, `npm run format:check`, `npm run lint`, `npm test`, `npm run typecheck`, `npm run build`, `npm run test:accounts`, `npm run test:public`, and production dependency audit. Report actual results, no skipped/fake tests.
4. **Perform a serious real browser walkthrough**: full study flow including mistakes, high-risk numeric entry, empty inputs, phone keyboard, voiceover/screen reader when available, no WebGL, error/reload, registration guest fallback. Check page source labels and metadata. Do not call unexecuted browser tasks passed.
5. **Keep major new content draft** pending a qualified reviewer; do not bypass noindex/clinical approval. Verify reviewer workflow cannot be tampered with.
6. **Do not mutate production infrastructure or live billing**; prepare safe migrations and explicit commands/settings needed for owner approval. Do not access RWN systems. A production release requires an independently verified preview with clear rollback and backups.
7. **No merge without exact-head CI and review.** Do not hide under failure logs. If blocked by credentials, build locally/test isolation, document exact blocker and continue independent work.

## Required deliverables

- A current, evidence-graded per-file clinical/math/source audit with confirmed defect IDs, exact file paths and resolutions.
- A full NBRC 2027 objective map with honest coverage states and reconciled counts.
- At least one genuinely polished complete lesson/simulation/assessment sequence with worked derivation, validated real source, new gold tests and detailed teaching.
- Independent validation evidence and review packets for each changed formula or teaching assumption.
- UX improvements demonstrated with actual user journeys, including accessible mobile fallback and stable visual quality.
- CI/HTTP/browser logs and exact commit/PR evidence; a draft reviewable PR, not an unverified deployment.
- A truthful remaining backlog covering unreviewed content, hosted account credentials, licensed anatomy gaps, full practice-bank work, patient publication, accessibility, and remaining clinical experts.
- A short decision memo: what is safe now, what can be reviewed next, what requires credentials or a qualified reviewer, and why it should or should not launch.

**Do the work, not just describe it.** If the total request is bigger than a single coding pass, complete the highest-value safe, source-verifiable slice with fully tested code and precise acceptance criteria for subsequent slices. Do not sacrifice accuracy to claim completion. The finish line is a dependable, thoughtfully designed, deeply educational product worthy of real RT students and clinicians, never a fake 'finished' educational website.
