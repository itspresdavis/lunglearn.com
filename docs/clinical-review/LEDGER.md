# Lung Learn clinical review ledger

Initialized 2026-12-05. Baseline main commit `e08bd733d9d8ee6fc7eddbc1c57a4fe5edea7ac1`. Administrative review record only; no clinical approval, product change or publication. This source-derived inventory reflects publicationRecords() at the pinned baseline, not an executed runtime inventory. Re-read individual content versions and status before review. No human clinical approvals are recorded in this ledger.

## Governance and append-only decisions

- Founder-led review by the founder, a self-reported practicing RRT, within documented competence. Credentials require verification before public clinical approval. Do not store private credential documents, identifiers or patient information in this public repository. No independent peer review or external endorsement is implied.
- Education remains free, founder retains ownership. No invented clinical claims, sources, credentials, approvals, test results, CE credit or publication status.
- Decision states: pending, changes requested, rejected, specialist review required, approved for exact version, separately authorized for publication, published and production-verified, overdue, withdrawn. Only explicit human approval and separate publication authorization permit publication. Automated checks do not replace clinical review.
- Append each decision with resource ID/href, exact content version, pinned commit and content/dependency blob hashes, reviewer identity/role, credential verification date and non-sensitive evidence reference, decision date and exact approval/evidence URL, sources/access dates, findings, tests actually executed and outcomes, next review due date, separate publication authorization, PR/merge/deployment identifiers and production verification. Preserve previous events. Any meaningful content, formula, answer-key or clinical-behavior change invalidates affected approval; return to review.
- Reconcile against current main each session. Use existing MEDICAL_REVIEW_WORKFLOW.md and src/lib/editorial.ts; do not bypass protected branch, required CI or clinical requirements. After authorization, test changes, verify merge and deployed commit plus rendered content before recording publication. Withdraw potentially harmful content through an authorized tested change. Escalate claims beyond verified competence (e.g., prescribing, complex specialist diagnoses, neonatal/pediatric or device-specific topics). Do not provide individualized treatment advice.
- P1 high-consequence clinical tools/claims; P2 foundational resources; escalate any safety issue regardless of priority. This is triage, not approval.

## Registered clinical inventory (188)

Every href below is a stable review ID at baseline. Each unchecked row means pending in this ledger. Source versions and clinical status require per-resource verification. Source paths below are under src/content/.

### Academy lessons (8) | P2 | curriculum.ts; abg-lesson.ts

- [ ] `/academy/foundations/what-respiratory-therapy-studies`
- [ ] `/academy/foundations/cardiopulmonary-terminology`
- [ ] `/academy/cardiopulmonary/airway-nose-to-alveolus`
- [ ] `/academy/cardiopulmonary/mechanics-of-breathing`
- [ ] `/academy/gases-and-ventilation/oxygen-content-and-delivery`
- [ ] `/academy/gases-and-ventilation/arterial-blood-gas-framework`
- [ ] `/academy/gases-and-ventilation/introduction-to-invasive-ventilation`
- [ ] `/academy/foundations/professional-ethics`

### Disease references (15) | P1 | diseases.ts

- [ ] `/diseases/asthma`
- [ ] `/diseases/copd`
- [ ] `/diseases/emphysema`
- [ ] `/diseases/chronic-bronchitis`
- [ ] `/diseases/pneumonia`
- [ ] `/diseases/ards`
- [ ] `/diseases/pulmonary-fibrosis`
- [ ] `/diseases/pulmonary-embolism`
- [ ] `/diseases/pneumothorax`
- [ ] `/diseases/pleural-effusion`
- [ ] `/diseases/atelectasis`
- [ ] `/diseases/pulmonary-edema`
- [ ] `/diseases/bronchiectasis`
- [ ] `/diseases/cystic-fibrosis`
- [ ] `/diseases/pulmonary-hypertension`

### Patient guides (13) | P1 | patient-guides.ts

- [ ] `/patients/asthma`
- [ ] `/patients/copd`
- [ ] `/patients/pulmonary-fibrosis`
- [ ] `/patients/pneumonia`
- [ ] `/patients/sleep-apnea`
- [ ] `/patients/cystic-fibrosis`
- [ ] `/patients/pulmonary-hypertension`
- [ ] `/patients/pulmonary-embolism`
- [ ] `/patients/lung-cancer`
- [ ] `/patients/inhalers-and-spacers`
- [ ] `/patients/home-oxygen`
- [ ] `/patients/breathing-tests`
- [ ] `/patients/pulmonary-rehabilitation`

### Medication references (12) | P1 | medications.ts

- [ ] `/pharmacology/albuterol`
- [ ] `/pharmacology/ipratropium`
- [ ] `/pharmacology/tiotropium`
- [ ] `/pharmacology/budesonide`
- [ ] `/pharmacology/prednisone`
- [ ] `/pharmacology/norepinephrine`
- [ ] `/pharmacology/propofol`
- [ ] `/pharmacology/rocuronium`
- [ ] `/pharmacology/montelukast`
- [ ] `/pharmacology/roflumilast`
- [ ] `/pharmacology/nintedanib`
- [ ] `/pharmacology/fluticasone-salmeterol`

### Anatomical identity and geometry (78) | P2 | anatomy.ts; generated/anatomy-meshes.json

- [ ] `/atlas/fma-7487`
- [ ] `/atlas/fma-9465`
- [ ] `/atlas/fma-9466`
- [ ] `/atlas/fma-11359`
- [ ] `/atlas/fma-9291`
- [ ] `/atlas/fma-9615`
- [ ] `/atlas/fma-13295`
- [ ] `/atlas/fma-55130`
- [ ] `/atlas/fma-7131`
- [ ] `/atlas/fma-9756`
- [ ] `/atlas/fma-68227`
- [ ] `/atlas/fma-9757`
- [ ] `/atlas/fma-68231`
- [ ] `/atlas/fma-68222`
- [ ] `/atlas/fma-68223`
- [ ] `/atlas/fma-13323`
- [ ] `/atlas/fma-8310`
- [ ] `/atlas/fma-8532`
- [ ] `/atlas/fma-8093`
- [ ] `/atlas/fma-7987`
- [ ] `/atlas/fma-8148`
- [ ] `/atlas/fma-54738`
- [ ] `/atlas/fma-49913`
- [ ] `/atlas/fma-68232`
- [ ] `/atlas/fma-7396`
- [ ] `/atlas/fma-68230`
- [ ] `/atlas/fma-8391`
- [ ] `/atlas/fma-68233`
- [ ] `/atlas/fma-68225`
- [ ] `/atlas/fma-50873`
- [ ] `/atlas/fma-8012`
- [ ] `/atlas/fma-8256`
- [ ] `/atlas/fma-8202`
- [ ] `/atlas/fma-49916`
- [ ] `/atlas/fma-68228`
- [ ] `/atlas/fma-8472`
- [ ] `/atlas/fma-8039`
- [ ] `/atlas/fma-8534`
- [ ] `/atlas/fma-55246`
- [ ] `/atlas/fma-8612`
- [ ] `/atlas/fma-68321`
- [ ] `/atlas/fma-68212`
- [ ] `/atlas/fma-68211`
- [ ] `/atlas/fma-13322`
- [ ] `/atlas/fma-8283`
- [ ] `/atlas/fma-8531`
- [ ] `/atlas/fma-8066`
- [ ] `/atlas/fma-7857`
- [ ] `/atlas/fma-7957`
- [ ] `/atlas/fma-54737`
- [ ] `/atlas/fma-49911`
- [ ] `/atlas/fma-68220`
- [ ] `/atlas/fma-68418`
- [ ] `/atlas/fma-68218`
- [ ] `/atlas/fma-8364`
- [ ] `/atlas/fma-68221`
- [ ] `/atlas/fma-68213`
- [ ] `/atlas/fma-50872`
- [ ] `/atlas/fma-7882`
- [ ] `/atlas/fma-8229`
- [ ] `/atlas/fma-8175`
- [ ] `/atlas/fma-49914`
- [ ] `/atlas/fma-68216`
- [ ] `/atlas/fma-8445`
- [ ] `/atlas/fma-7909`
- [ ] `/atlas/fma-8533`
- [ ] `/atlas/fma-55245`
- [ ] `/atlas/fma-59503`
- [ ] `/atlas/fma-68226`
- [ ] `/atlas/fma-55099`
- [ ] `/atlas/fma-7394`
- [ ] `/atlas/fma-74912`
- [ ] `/atlas/fma-3855`
- [ ] `/atlas/fma-3802`
- [ ] `/atlas/text-lung`
- [ ] `/atlas/text-alveolus`
- [ ] `/atlas/text-pleura`
- [ ] `/atlas/text-carina`

### Board practice questions (20) | P2 | questions.ts

- [ ] `/board-prep/questions/q1`
- [ ] `/board-prep/questions/q2`
- [ ] `/board-prep/questions/q3`
- [ ] `/board-prep/questions/q4`
- [ ] `/board-prep/questions/q5`
- [ ] `/board-prep/questions/q6`
- [ ] `/board-prep/questions/q7`
- [ ] `/board-prep/questions/q8`
- [ ] `/board-prep/questions/q9`
- [ ] `/board-prep/questions/q10`
- [ ] `/board-prep/questions/q11`
- [ ] `/board-prep/questions/q12`
- [ ] `/board-prep/questions/q13`
- [ ] `/board-prep/questions/q14`
- [ ] `/board-prep/questions/q15`
- [ ] `/board-prep/questions/q16`
- [ ] `/board-prep/questions/q17`
- [ ] `/board-prep/questions/q18`
- [ ] `/board-prep/questions/q19`
- [ ] `/board-prep/questions/q20`

### Calculators (26) | P1 | tools.ts

- [ ] `/calculators/predicted-body-weight`
- [ ] `/calculators/ideal-body-weight`
- [ ] `/calculators/minute-ventilation`
- [ ] `/calculators/pf-ratio`
- [ ] `/calculators/alveolar-gas`
- [ ] `/calculators/aa-gradient`
- [ ] `/calculators/oxygen-content`
- [ ] `/calculators/oxygen-delivery`
- [ ] `/calculators/oxygen-consumption`
- [ ] `/calculators/static-compliance`
- [ ] `/calculators/dynamic-compliance`
- [ ] `/calculators/airway-resistance`
- [ ] `/calculators/rsbi`
- [ ] `/calculators/anion-gap`
- [ ] `/calculators/winters-formula`
- [ ] `/calculators/acid-base`
- [ ] `/calculators/oxygenation-index`
- [ ] `/calculators/mean-airway-pressure`
- [ ] `/calculators/cylinder-duration`
- [ ] `/calculators/time-constant`
- [ ] `/calculators/corrected-minute-ventilation`
- [ ] `/calculators/dead-space`
- [ ] `/calculators/mean-arterial-pressure`
- [ ] `/calculators/svr`
- [ ] `/calculators/pvr`
- [ ] `/calculators/stroke-volume`

### Clinical references (4) | P1 | tools.ts

- [ ] `/reference/ventilator-modes`
- [ ] `/reference/waveforms`
- [ ] `/reference/oxygen-devices`
- [ ] `/reference/reference-intervals`

### Scenario simulations (3) | P1 | simulation-cases.ts

- [ ] `/simulations/abg-ward-round`
- [ ] `/simulations/high-pressure-alarm`
- [ ] `/simulations/oxygen-device`

### Registered interactive activities (9) | P1 | alveolar-exchange.ts; circulation.ts; hemodynamics.ts; atlas-tours.ts; abg-lab.ts; abg-quick.ts; ventilation-lab.ts; anatomy-practice.ts

- [ ] `/atlas#gas-exchange`
- [ ] `/atlas#circulation`
- [ ] `/atlas#hemodynamics`
- [ ] `/atlas?mode=guided&tour=pulmonary-circulation`
- [ ] `/atlas?mode=guided&tour=heart-chambers`
- [ ] `/practice/abg`
- [ ] `/practice/abg/quick`
- [ ] `/practice/ventilation`
- [ ] `/atlas?mode=practice`

## Nonclinical career/factual inventory (18)

Separate evidence review; published career facts are not clinical approval.

- [ ] `/explore/how-to-become-a-respiratory-therapist`
- [ ] `/explore/what-respiratory-therapists-do`
- [ ] `/explore/a-day-in-the-life`
- [ ] `/explore/respiratory-therapy-vs-nursing`
- [ ] `/explore/respiratory-therapy-vs-allied-health`
- [ ] `/explore/degree-pathways`
- [ ] `/explore/crt-and-rrt`
- [ ] `/explore/state-licensing`
- [ ] `/explore/respiratory-therapist-salary`
- [ ] `/explore/travel-respiratory-therapy`
- [ ] `/explore/specialties/adult-critical-care`
- [ ] `/explore/specialties/neonatal-and-pediatric`
- [ ] `/explore/specialties/pulmonary-function-testing`
- [ ] `/explore/specialties/sleep-medicine`
- [ ] `/explore/specialties/home-respiratory-care`
- [ ] `/explore/specialties/transport-medicine`
- [ ] `/explore/specialties/education-and-management`
- [ ] `/explore/specialties/research-and-industry`

## Coverage gaps and derived resources (not included in registered count)

- [ ] Two practice forms: short-form-free and short-form-premium (verify actual free access, question versions, assembly and scoring).
- [ ] Three atlas tours not in circulationTourActivities: airway, breathing, landmarks. Review each explanation and mesh.
- [ ] Five topic paths: airway-anatomy, oxygenation, cardiopulmonary-circulation, blood-gases, mechanical-ventilation. Check clinical sequencing and all explanations.
- [ ] 2027 exam specification, board prep topic pages, and exam runner. Verify official NBRC outline and scoring; no copied proprietary exam questions.
- [ ] Derived educator outlines, embedded lesson checks, daily practice, home ABG example, atlas physiology and oxygen experiment, shift situations, AI tutor, diagrams, linked videos/resources, accessibility labels and translations. Inspect every claim and dependency; deduplicate only identical content. Include src/app/shift/page.tsx and src/content/shift.ts. Audit correction intake, public review metadata and actual withdrawal gates. Expand into individual stable records as each is inspected.
- [ ] Nested cases/checks: four guided ABG cases, eight quick ABG samples (Dec 4 source packet), 15 anatomy practice questions, four ventilation lab checks and three comparison scenarios; record every individual ID/version in parent review packets. Also inspect all lesson checks and scenario branches. This is an initial coverage gap list, not an exhaustive audit of every embedded claim.

## First packet: LL-CALC-PBW-001

Resource /calculators/predicted-body-weight. Content version 1. Baseline e08bd733d9d8ee6fc7eddbc1c57a4fe5edea7ac1.

- Content blob `ead86c5319e54839110deb16f46c31cec149c63f` (src/content/tools.ts).
- Formula blob `d40592b9c5685dad1053fcdf0ce8173eb3c6c348` (src/lib/calculators.ts).
- Dispatch blob `8efc7bbbe7b2b657e4c288756717e4f04a4e7be5` (src/lib/calculator-session.ts).
- Form blob `4708e54b19f3030226201de0e123f0b6a5b2f4f2` (src/components/calculators/calculator-form.tsx).
- Current state clinical_review_required, reviewer null. No human approval, no publication authorization. Credential verification pending.
- Sources checked 2026-12-05: https://pubmed.ncbi.nlm.nih.gov/10793162/ (trial abstract, initial 6 mL/kg PBW), https://pmc.ncbi.nlm.nih.gov/articles/PMC2287190/ (explicit formula), https://pmc.ncbi.nlm.nih.gov/articles/PMC11298231/ (2024 AARC patient-ventilator assessment), https://pmc.ncbi.nlm.nih.gov/articles/PMC10870893/ (2024 ATS adult ARDS guideline).
- QA: height-based adult ARDSNet formula matches literature. 180 cm male = 75.116 kg, displayed 75.12; 6 mL/kg from unrounded weight = 450.696 mL, displayed 450.70. Height 140–220 cm is product range not a clinical cutoff. UI defaults to male; dispatcher silently maps unrecognized coefficient to male. Require explicit valid selection and reject invalid values, explain applicability and clinical limits, supplement sources, add negative/boundary tests. Do not assign coefficients for individual patients when uncertain. Existing tests inspected, not executed this session. No approval.
- Live read-only retrieval: homepage, /editorial and /calculators/predicted-body-weight accessible; worked example matches source, robots noindex, follow. Interactive browser behavior and exact production SHA not verified.
- Recommended disposition: changes requested before publication, awaiting explicit founder decision. Ledger initialization makes no clinical content change.

## Decision history

| Event | Date | Resource | Decision | Reviewer | Evidence | Publication |
| --- | --- | --- | --- | --- | --- | --- |
| INITIALIZE | 2026-12-05 | All | Administrative inventory initialized; no clinical approval | None | None | Not authorized |
