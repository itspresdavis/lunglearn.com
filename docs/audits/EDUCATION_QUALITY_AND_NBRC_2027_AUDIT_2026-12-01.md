# LungLearn educational integrity and NBRC 2027 readiness audit
**Evidence date:** 2026-12-01 (US Eastern)
**Observed source:** `main` at `b2e810b62386d15a7a2b2a3ad5df446ad443ee0d`
**Working branch:** `audit/2027-nbrc-clinical-depth`
**Evidence boundary:** Direct inspection of selected current source, tests, existing review packets and documentation; public read-only page fetches; a read-only public browser walkthrough; official NBRC 2027 content outline and recent clinical source checks. This is a targeted source-plus-live audit, not a whole-repository semantic code review or external clinical certification.

## Executive assessment

LungLearn has real foundations: a public Next.js respiratory educational website, patient guides, an adult thoracic 3D model, eight curricular lessons in three courses, 12 standalone original practice questions in two short forms, three authored scenarios, four guided ABG cases, a deterministic passive-mechanics laboratory, clinical calculators, and a continuing-education organizer implemented in source code. Its architecture explicitly labels medical education as drafts requiring qualified human review; this safeguard is important.

What it **does not yet have** is a complete, reviewed, objective-traceable 2027 NBRC preparation curriculum or a production-verified professional education platform. The clinical subject-matter coverage, independently validated problem bank, rigorous calculation reference matrix, actual reviewer signoff, end-to-end hosted user persistence, and observed learning effectiveness are materially incomplete.

**Do not equate passing arithmetic tests with approved clinical practice guidance, source references with reviewer approval, 3D render success with correct anatomy, or partial question coverage with comprehensive NBRC preparation.**

## Verified existing product depth and live behavior

| Area | Direct evidence | State and next gate |
| --- | --- | --- |
| Curriculum | `src/content/curriculum.ts`, `docs/CURRICULUM_MASTERPLAN.md`, live `/academy`: 8 lessons / 3 courses | Real but far from complete entry-level coverage; create objective map, learning objectives, examples, guided assessment and documented clinical review |
| Board prep | `src/content/questions.ts`, live `/board-prep`: 12 original questions, 2 short forms | Draft-only practice, not NBRC-backed/full-length. Question q7 explicitly covers TMC through Dec 2026; separate legacy context from 2027 study pathways |
| ABG learning | `src/lib/acid-base.ts`, `src/content/abg-lab.ts`, live `/practice/abg`: 4 fictional case lessons with 16 guided reasoning steps | Good deterministic basis; expand differential/mixed and compensation cases after independent full-text source and qualified human review |
| Ventilation learning | `src/lib/respiratory-mechanics.ts`, `src/content/ventilation-lab.ts`, live `/practice/ventilation` | Explicit passive one-compartment, one-breath assumptions, not a real-world ventilator predictor. Independently verify numerical and pedagogical edge cases; clinical review remains outstanding |
| Simulation | `src/content/simulation-cases.ts`, live `/simulations`: 3 fictional cases | Structured authored choices, not a validated clinical judgment simulator. Add source-backed information gathering, decision justification, contraindication/limitations, remediation and versioned outcomes |
| Calculators | `src/lib/calculators.ts`, `src/content/tools.ts`, `src/lib/calculator-session.ts`, live `/calculators` | Broad implementations with input validation, but no full independent per-calculator clinical audit/certification; implement reference-by-reference gold-case protocol |
| Anatomy | `src/components/atlas-viewer.tsx`, `src/content/anatomy.ts`, existing source audit, live `/atlas` | Partial, licensed 74-mesh adult male thorax plus records. Missing 3D lung surfaces, pleura, alveoli, microscopic physiology and complete female model; do not fake missing geometry |
| Patient information | Live `/patients/asthma`; source `src/content/patient-guides.ts` | Free and sensibly structured, but clinical review is pending, hence noindex. Source and practical health-literacy review before indexing |
| Professional learning | Source `src/lib/continuing-education.ts`, live `/professionals/organizer` | Browser showed organizer unavailable pending account/database setup. Not proof missing code; the hosted feature is unavailable |
| Account persistence | `DEPLOYMENT.md`, existing readiness audits, live guest saving | Browser storage helps some guest flows, but production user storage and recovery not independently certified. Never imply cross-device persistence works until tested |
| Search, navigation | Read-only browser: major links/navigation worked | Scope did not include comprehensive mobile/keyboard/screen-reader test |
| Ads and subscriptions | `src/lib/entitlements.ts`, billing tests, public pricing | Business plan and code foundations exist; no independently verified real charging or ad publisher approval. Patients and essential references stay free |

### Browser observation requiring reproduction before labeling as a bug

The read-only browser walkthrough entered zero, huge and text inputs into selected calculators and did not observe in-place errors. **However source inspection shows `src/lib/calculator-session.ts` rejects empty/non-numeric inputs, the calculator formulas reject invalid ranges, and `src/components/calculators/calculator-form.tsx` renders errors in an `aria-live` status region.** It is therefore **not established** that invalid inputs produce incorrect numbers. Reproduce each flow with deterministic browser selectors, inspect DOM status, test keyboard submission and ensure stale results disappear. Do not “fix” clinical arithmetic based on this inconclusive browser observation.

## The official 2027 NBRC contract

**Source of truth:** [NBRC Respiratory Therapy Examination Detailed Content Outline, effective January 2027](https://www.nbrc.org/wp-content/uploads/2025/06/RT-Examination-Detailed-Content-Outline-January-2027.pdf) and [official RT examination page](https://www.nbrc.org/rt/). Record access dates, program and exam edition; never imply affiliation or copy protected examination items.

- Four-hour session, **185 total** multiple-choice questions.
- **160 scored** questions, with **100 breadth-of-knowledge** and **60 depth-of-clinical-judgment**; plus **25 unscored** pretest items.
- Breadth: **Patient data 25; Management of devices and patient safety procedures 25; Initiation and modification of interventions 50**.
- Clinical judgment: **Information gathering 20; Decision making 40**.
- Clinical judgment patient mix: **Adults 50; Neonatal and pediatric 10**.
- Clinical judgment setting mix: **Hospital 46; Outside hospital 14**.
- **15–18 neonatal/pediatric scored questions across the 160**, not just 60 depth items.
- The exam uses two credential cut scores. LungLearn must not estimate probability of passing or score cutoffs without an authorized validated basis.

Build a *versioned* exact-objective map from the source outline, including all official sub-objectives and role/case contexts. For every objective, record: `unaddressed | in_draft | source_checked | clinician_reviewed | published`, an original explanatory lesson, assessed skills, case complexity, reference version, qualified reviewer evidence and last review date. The map must never treat a link as clinical coverage or a generated number as a reviewed question. Distinguish historical TMC/CSE content from 2027 requirements in navigation and analytics.

## Confirmed clinical currency and arithmetic opportunities

### 1. RSBI: historical index does not define current SBT readiness

- Existing code `src/lib/calculators.ts:rapidShallowBreathingIndex` displays relative position to 105 based on **Yang & Tobin 1991**.
- Current additional source: **AARC 2024 Clinical Practice Guideline**, “Spontaneous Breathing Trials for Liberation From Adult Mechanical Ventilation,” DOI **10.4187/respcare.11735**. The guideline suggests RSBI is **not required** to determine readiness for an SBT (conditional recommendation, moderate certainty).
- **Candidate correction:** keep historical mathematics and describe 105 as an original historical association, adding the 2024 recommendation. Do not present it as a standalone extubation threshold. Implemented on this review branch with associated source metadata and a regression test.
- **Reviewer obligation:** verify wording/strength of recommendation and whether examples incorrectly imply extubation eligibility.

### 2. P/F ratio: 2012 Berlin bands need 2024 Global Definition context

- Existing `pfRatio` uses the Berlin categories and already warns a ratio alone cannot establish ARDS.
- Additional source: **Matthay et al., A New Global Definition of Acute Respiratory Distress Syndrome**, AJRCCM 2024, DOI **10.1164/rccm.202303-0558WS**.
- The Global Definition broadens applicability to selected nonintubated support, oxygenation measurements and resource-limited settings. Do not collapse Berlin and Global criteria into one unqualified diagnosis.
- **Candidate correction:** expose historical Berlin ratio interpretation plus explicit Global Definition scope, retain “no diagnosis from ratio alone” and link original source. Implemented on branch as educational annotation. No new diagnostic engine.
- **Reviewer obligation:** ensure precise HFNO/PEEP/SpO2 criteria and population caveats in any future comprehensive explainer.

### 3. A–a oxygen gradient: avoid premature rounding

- Existing source `aaGradient` subtracted `alveolar.value` after `alveolarPo2` had already rounded to 2 decimals.
- Mathematically, the intended expression is `FiO2 * (PB - PH2O) - PaCO2 / R - PaO2` with rounding **only the final display**, not every intermediate.
- **Confirmed precision issue:** result can differ by a hundredth due to avoidable premature rounding. Corrected on this branch; independently computed regression example asserts unrounded subtraction and display. Ensure the displayed working steps match this convention.
- **Reviewer obligation:** clearly distinguish conventional simplified alveolar gas equation and actual physiological assumptions, provide units, default gas/water pressure conditions and allowed applicability.

### 4. The remaining calculators need independent clinical verification, not broad claims

A source-based review must cover *every* publicly exposed calculator, including PBW vs Devine IBW, minute ventilation, oxygen content/delivery/consumption, P/F and Global/2012 ARDS interpretation, A–a gradient and barometric pressure, mechanics/compliance with total PEEP and no-effort assumptions, resistance requiring constant inspiratory flow, RSBI, dead-space Bohr vs Enghoff, Winter's formula and compensation, anion gap and albumin limitations, oxygenation index, ventilator MAP model, cylinder factors/reserve policies, time constants, CO, SVR/PVR and unit conversions. Require a separate review/acceptance record per calculator. Do not equate the number of passing unit tests to source/clinical approval.

For each calculator record: primary original source/version and relevant newer guideline; indication/contraindication and target population; exact formula, typed variable definitions, physical units and conversion factors; normal ranges versus software input bounds; derivation from independent worked gold inputs; edge and property/invariant tests; error behavior; clinical meaning and limitations; source-access date and reviewer. Use full precision internally; display rounding at the end unless pedagogically explained otherwise. Validate NaN, infinity, impossible denominators, swapped units, impossible pressure gradients, and zero values. Prefer rejecting a scenario over producing an appealing but misleading result.

## Educational depth problem: what must improve

**Current scale:** 8 lessons, 12 standalone questions, 3 scenarios, 4 guided ABG cases, partial 3D anatomy. Compared with the 2027 detailed outline, this is an honest pilot, not an examination-preparation catalog.

A standard cornerstone lesson is a coherent teaching product, not a long AI-written article. It must have:
1. An official exam or curriculum objective with scope and prerequisites.
2. A clinically correct explanation using an appropriate primary or authoritative source, with edition/date.
3. A clear interactive diagram or worked calculation where it adds genuine comprehension.
4. An explanation of mechanism, “why”, and limiting assumptions, not just memorized facts.
5. A worked case with checkable ground truth and units if numeric.
6. Two or more diagnostic misconceptions/counterexamples and why they fail.
7. Original formative questions and **one rationale per option**.
8. A deliberate clinical-judgment scenario: gather missing information, decide within stated assumptions, communicate uncertainty and reassess; not an uncontrolled AI-improvised patient response.
9. A related anatomy/calculator/case pathway, accessible mobile fallback and remediation loop.
10. Source attribution, human review evidence, editorial status, version and correction trail.
11. “What this cannot tell you” and no patient-specific medical advice.

Start with deeply authored sequences for (a) ABG/acid-base physiology and compensation, (b) ventilator pressure/flow/volume and resistance vs compliance, (c) oxygen transport and V/Q/diffusion, (d) PFT interpretation with current ATS/ERS criteria, (e) asthma/COPD education with current valid guideline permissions, (f) neonatal/pediatric concepts and safety. Do not mass-generate 1,000 unreviewed questions or flatten all of this into shallow card templates.

Quality measurement: correctness, source traceability, objective coverage, distinct misconceptions, accessibility, attempt review, retention/revisit, and instructor feedback. Publish review status transparently; do not claim NBRC affiliation or exam pass prediction.

## Trust, service health and monetization constraints

- **Clinical review is the binding external dependency.** Existing packets (`ABG_CLINICAL_REVIEW_PACKET.md`, `RESPIRATORY_MECHANICS_REVIEW_PACKET.md`, `ANATOMY_PRACTICE_REVIEW_PACKET.md`) state actual qualified signoff is absent. Obtain qualified human review before medical publication; test code cannot sign off.
- **Production hosted accounts remain unverified.** Vercel connector currently lists no LungLearn project in intended team; connected Supabase shows only the unrelated RWN project, not the historical dedicated LungLearn project. Do not use RWN credentials/database, claim successful backup/restore, or activate payments pending correct verified scope.
- **Professional organizer unavailable on live site** pending accounts. It is implemented in source, not yet accessible in production; prioritize deployed source-to-DB-to-user verification.
- **Commercial safety:** protect free patient content and clinical references; $45/year Student Plus and $20/year Professional Plus are future monetization, not clinical authority. Advertising must respect privacy, disclosure and educational independence; never target sensitive health conditions or paywall safety-critical information.
- **UX:** reduce cognitive load via task-first lesson navigation, one clear action per step, visible citations, calm error/retry states, accessible diagrams and stable mobile flow. Do not hide review banners just to make the product look more polished.

## Delivery in review branch

Implemented in `audit/2027-nbrc-clinical-depth` (review, not production):
- `src/content/rt-exam-2027.ts` factual official exam summary and counts.
- `src/app/board-prep/2027/page.tsx` original clear 2027 guide with factual domain counts, honest limited coverage and links to existing free training tools.
- `src/app/board-prep/page.tsx` source-aligned entrypoint.
- `src/lib/calculators.ts` RSBI/AARC and P/F/Global contextual safeguards, unrounded A–a intermediate.
- `src/content/tools.ts` 2024 sources and limitations.
- `tests/rt-2027-integrity.test.tsx` blueprint arithmetic, original route, source and gold formula regression.

- Two additional **source-checked but clinically unapproved** questions (q13 AARC 2024 SBT readiness, q14 2012 Berlin vs 2024 Global ARDS interpretation) and the free `/board-prep/forms/clinical-guidance-2024` mini-set, with a separate answer explanation for each distractor. The older 8- and 12-item exercises retain their original question selections and historical CRT/TMC question; the new 2027 orientation makes the distinction explicit.

**No live site deployment, no production DB/Stripe changes, no human clinical review and no endorsement.** Exact-head CI results and any failures must be linked in PR, never claimed before execution.

## Proposed acceptance gates, in order

**Gate 1: engineering baseline.** Exact current main and stacked PR reconciliation; format, lint, unit tests, TypeScript, build, user flows and regression coverage; no secret leakage.

**Gate 2: math and interpretation.** Every publicly exposed calculation has independent source/gold-case validation, unit/boundary/property tests, error feedback and explicit use limitations. High-stakes guidance requires qualified review.

**Gate 3: objective traceability.** Versioned 2027 official DCO with objective-level coverage and no misleading “full” labels; content and practice review data are real and auditable. Historical 2026 material is segregated.

**Gate 4: education experience.** Start with a small number of exceptional, reviewed cornerstone lessons with concepts → visuals → worked cases → questions → rationale → scenario → remediation, demonstrating actual learning improvement in instructor/student pilot.

**Gate 5: clinical publication.** Qualified named review with verified credentials, approval evidence, dated signoff, next review and noindex logic. No fake reviewers or automated signoffs.

**Gate 6: hosted reliability and accessibility.** Dedicated LungLearn DB, real backup/restore, cross-user isolation, payment test mode, real screen-reader/mobile device verification, measured page performance; do not substitute RWN environment.

**Gate 7: responsible revenue.** Only after educational value/hosted reliability: opt-in subscriptions with clear benefits, separate genuine income from hypothetical ad RPM, consent-aware contextual ads.

## Authoritative references

- NBRC: [2027 Detailed Content Outline](https://www.nbrc.org/wp-content/uploads/2025/06/RT-Examination-Detailed-Content-Outline-January-2027.pdf), effective Jan 2027; [RT Examination](https://www.nbrc.org/rt/).
- AARC: [Spontaneous Breathing Trials for Liberation From Adult Mechanical Ventilation, 2024](https://doi.org/10.4187/respcare.11735).
- Matthay et al.: [New Global Definition of ARDS, 2024](https://doi.org/10.1164/rccm.202303-0558WS).
- NHLBI/ARDSNet: [ARDS Clinical Network ventilation protocol](https://www.ardsnet.org/files/ventilator_protocol_2008-07.pdf), to verify PBW/ventilation original trials when appropriate.
- OpenStax: [Anatomy and Physiology 2e](https://openstax.org/details/books/anatomy-and-physiology-2e).
- GINA and GOLD: verify exact *current editions, copyright terms and redistribution rights* before integrating new treatment-guideline content.
- ATS/ERS: use original 2022 interpretive standards and associated technical documents for pulmonary function testing, not an unverified AI recollection.

## Honesty about completion

This audit verifies a targeted selection of numerical and educational source paths, but **does not establish mathematical perfection of every formula, clinical accuracy of every sentence, test coverage for every condition, or complete production readiness**. Continue independent reference validation and formal external clinical review before representing LungLearn as a definitive educational source.
