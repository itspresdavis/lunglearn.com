# ABG review packet — November 30, 2026

## Quick game and calculator follow-up — December 4, 2026

Baseline `33fe963fad7d0b3ddeb919d14f989d88d602b155`. The game, guided lab,
and calculator remain educational drafts awaiting qualified clinical review.
The checks below cover source fidelity and arithmetic.

- Opened the Merck *Acid-Base Disorders* page, including “Diagnosis of
  Acid-Base Disorders,” and the separate compensation table. The table gives
  Winter’s (1.5 × HCO₃⁻ + 8 ± 2), acute and chronic respiratory rules, and the
  approximate 0.6–0.75 mm Hg PaCO₂ rise per mEq/L HCO₃⁻ for metabolic
  alkalosis. The diagnosis section distinguishes an unexpectedly high
  PaCO₂ from an appropriate respiratory response in metabolic acidosis.
  [Disorders article](https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-disorders)
  · [Compensation table](https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders)
- Opened the Merck regulation page and the full Kidney360 article by Yee et
  al. Equation (2) and “Validation of Arterial Blood Gas Data” explain that
  the gas analyzer measures pH and PaCO₂ and calculates HCO₃⁻. The approximate
  exercise uses (0.03 × PaCO₂ × 10^(pH − 6.1)) to check each trio.
  The Kidney360 source gives the usual pH and PaCO₂ intervals. Institutions
  report different ranges, and the game explicitly identifies its intervals
  as adult arterial teaching intervals. [Merck regulation](https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-regulation)
  · [Kidney360 full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC9416819/)

| Game sample | Displayed pH / PaCO₂ / HCO₃⁻ | Independently calculated HCO₃⁻ | Key and comparison |
| --- | --- | --- | --- |
| `respiratory-pattern` | 7.26 / 60 / 26 | 26.018 | Respiratory acidosis. HCO₃⁻ fits 26–28 acute and is below 30–32 chronic. A single sample leaves timing unresolved. |
| `expected-response` | 7.29 / 26 / 12 | 12.081 | Metabolic acidosis. Winter midpoint 26 and limits 24–28 mm Hg. Measured PaCO₂ is in the expected band. |
| `brief-respiratory-alkalosis` | 7.48 / 32 / 23 | 23.029 | Respiratory alkalosis. Using the unrounded 8 mm Hg decrease from baseline gives acute HCO₃⁻ 22.4–23.2. |
| `within-teaching-intervals` | 7.40 / 40 / 24 | 23.943 | All three within teaching intervals. Oxygenation needs other measurements. |
| `metabolic-alkalosis` | 7.50 / 48 / 36 | 36.171 | Metabolic alkalosis. A rise of 12 mEq/L gives estimated PaCO₂ 47.2–49 mm Hg. Measured PaCO₂ fits. |
| `mixed-response` | 7.10 / 40 / 12 | 12.000 | Mixed metabolic and respiratory acidosis. The PaCO₂ of 40 lies above 24–28 even though it falls inside the ordinary teaching interval. |
| `normal-ph` | 7.40 / 60 / 36 | 35.915 | In-range pH with abnormal values. HCO₃⁻ of 36 exceeds the hypothetical chronic respiratory acidosis estimate of 30–32. Consider concurrent metabolic alkalosis and review context. |
| `mixed-alkalosis` | 7.62 / 30 / 30 | 29.802 | Mixed metabolic and respiratory alkalosis. A rise of 6 mEq/L gives estimated PaCO₂ 43.6–44.5 mm Hg. The measured 30 is substantially lower and pushes pH upward with the bicarbonate increase. |

- The old quick answer combined a clear mixed pattern with an in-range-pH
  discussion. They now have distinct choices. The two new cases cover
  metabolic alkalosis with an expected response and mixed alkalosis. The
  respiratory alkalosis case reports HCO₃⁻ 23, the nearest integer to the
  calculated value. The old 24 was compatible only at the edge of
  simultaneous rounding of pH and PaCO₂.
- Checked the four guided lab samples and their 16 keyed choices against
  the arithmetic above and the source locators. The lab cases remain at
  version 1. Tests assert the keyed choices independently of the session state.
- Calculator version 4 now compares PaCO₂ against Winter’s unrounded bounds.
  With HCO₃⁻ 12.004, the bounds are 24.006 and 28.006 mm Hg. PaCO₂ of 24.008
  is inside, while 28.008 is above. Rounding the bounds to 24.01 and 28.01
  before comparison reversed those outcomes. The calculator explains display
  rounding and measurement variation and gives explicit feedback when an
  indeterminate sample has pH outside the teaching interval.

## Original November 30 packet

**No qualified clinical approval has occurred.** All three resources below remain
`clinical_review_required` and noindex. Source checking and automated arithmetic
are not clinical review. Review the exact code revision being proposed, record
reviewer credentials/verification, approval evidence, date and next review deadline
through the existing `MEDICAL_REVIEW_WORKFLOW.md`; do not sign this packet for a reviewer.

## Material to review together

- `src/content/abg-lesson.ts`: existing canonical ABG lesson, version 2; five teaching
  sections, physiology process diagram, two equation blocks, two worked examples,
  terms, misconceptions and two knowledge checks.
- `src/content/abg-lab.ts`: four version-1 fictional cases, each with four original
  reasoning steps and a rationale for every choice. Not NBRC questions or a complete
  acid-base curriculum. Case ID + version + step ID identify each authored question.
- `src/lib/acid-base.ts`: validation, coherence, classification, compensation and
  explanation functions; `src/content/tools.ts` acid-base entry version 2.
- `tests/abg-laboratory.test.tsx`: numerical fixtures and publication/state checks.
  Human review must evaluate the clinical assumptions, not merely the passing tests.

## Source checks and limitations

The exact links are centralized in `src/content/abg-sources.ts`:

| Source | Checked November 30 | Review action |
| --- | --- | --- |
| Merck Acid-Base Regulation, displayed update September 2026 | Full page: buffering, pulmonary/renal regulation, ratio relationship | Verify coefficients and all simplified mechanism wording, including temperature conventions |
| Merck Acid-Base Disorders, displayed update October 2026 | Full page: terminology, mixed processes, context | Check intervals against intended adult population and prevent overly categorical interpretations |
| Merck Primary Changes and Compensations table | Full compensation table | Verify every band, assumptions, time-course caution and metabolic alkalosis extrapolation limitation |
| Yee et al., Kidney360 2022;3(8):1458–1466, DOI 10.34067/KID.0008102021 | PubMed metadata/abstract and indexed article passages; PMC full-page retrieval blocked by browser check | Complete full-text verification of calculated bicarbonate, chemistry total CO2, rounding/analyzer differences and extreme-value limitations |

No source's reviewer is represented as a LungLearn reviewer. No source text, table
image or copyrighted question was reproduced. New teaching prose, process layout
and synthetic arithmetic exercises are original. OpenStax was consulted during
research but no new OpenStax figure or licensed text was imported.

## Numerical and interpretation policy

- Inputs retain the previous broad accepted bounds: pH 6.5–7.9; PaCO2 5–150 mm Hg;
  HCO3 1–80 mEq/L. Bounds are tool constraints, not normal values.
- Adult arterial teaching intervals remain pH 7.35–7.45, CO2 35–45 and HCO3 22–26.
- Approximate relationship at 37°C: pH = 6.1 + log10(HCO3/(0.03×PaCO2)); inverse
  HCO3 = 0.03×PaCO2×10^(pH−6.1). Compare unrounded differences, round display only.
- **0.03 pH is an explicitly selected educational tolerance, not a sourced clinical
  rejection threshold.** If exceeded, show calculations and request reconciliation;
  withhold a primary label. Do not discard a sample, diagnose an error or recommend
  treatment. Unknown/chemistry bicarbonate gets a method/sample-timing caveat.
- Review whether a different policy is preferable before clinical approval. Constants
  and analyzer conventions vary; this model is not a laboratory quality-control tool.
- Metabolic acidosis: Winter 1.5×HCO3+8 ±2; above/below prompts consideration of an
  additional respiratory process. Numerical fit never excludes all other disorders.
- Respiratory acidosis: per 10 mm Hg CO2 above 40, HCO3 rises 1–2 acute or 3–4 chronic
  from 24. Respiratory alkalosis: per 10 below 40, HCO3 falls 1–2 acute or 4–5 chronic.
  Both estimates are displayed; the engine does not infer duration.
- Metabolic alkalosis: CO2 estimate 40+(0.6 to 0.75)×(HCO3−24), with explicit warning
  against attributing CO2 above about 55 to compensation alone. Not a target.
- Normal-range pH with abnormal components is intentionally indeterminate. Combined
  acidifying/alkalinizing directions get cautious mixed-process language.
- No anion-gap/delta-gap, oxygenation, neonatal, venous, treatment or outcome inference.

## Independent arithmetic worksheet

Fixtures were specified separately from the implementation, with fixed expected
results in tests. The lab does not generate its answers by calling the engine.

| Fictional pH / CO2 / HCO3 | Calculation | Teaching point |
| --- | --- | --- |
| 7.26 / 60 / 26 | Implied pH 7.260; acute HCO3 26–28, chronic 30–32 | Respiratory direction; duration unknown |
| 7.29 / 26 / 12 | Implied pH 7.287; Winter 24–28 | Response fits approximate band |
| 7.10 / 40 / 12 | Implied pH 7.100; Winter 24–28 | Reference-range CO2 is above expected response |
| 7.40 / 60 / 36 | Implied pH 7.401; hypothetical chronic band 30–32 | Ratio preserved, abnormal components; mixed possibilities |
| 7.40 / 60 / 12 | Implied pH 6.924; calculated HCO3 35.91 | Reconcile method/timing/entry; no primary label |

Further independent fixtures cover respiratory alkalosis, metabolic alkalosis,
parallel mixed directions, inclusive interval endpoints, within/above/below Winter,
rounding tolerance and invalid values. Clinical reviewer should challenge cases
near boundaries and the appropriateness of every distractor/rationale.

## Adjacent review queue

- Professional COPD: preserve PR #12 presentation and existing content. Review
  `src/content/diseases.ts` COPD record, its existing guideline edition, ABG/PFT
  statements and limitations before approval. No new COPD clinical review here.
- Patient asthma: preserve PR #12 guide v2 and `patient-airway-figure.tsx` original
  schematic. Review every paragraph against the linked MedlinePlus source, emergency
  wording, reading level and schematic explanation. Not an individualized action plan.

These adjacent items are a queue, not completed review packets or new source verification.
