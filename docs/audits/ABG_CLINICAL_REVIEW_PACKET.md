# ABG review packet — November 30, 2026

## December 3, 2026 calculation and source follow-up

Starting revision `173c1ac7008c956a6cb516e5c833c9b895f37b9c`. The acid-base
calculator is now version 5 and the linked lesson is version 3. All retain
their existing `clinical_review_required` and noindex status. The four
fictional lab scenarios, answer keys and version identifiers are unchanged.

- Read the complete Merck compensation table and its companion articles.
  The calculator uses Merck's rounded Winter rule, `1.5 × HCO₃⁻ + 8 ± 2 mm Hg`.
  Its acute and chronic respiratory estimates use the Merck ranges for each
  10 mm Hg change from PaCO₂ 40, with bicarbonate 24 as the teaching baseline.
  Its metabolic alkalosis estimate uses Merck's 0.6–0.75 coefficient range.
  The upper bound may cross 55 mm Hg before the lower bound does. The calculator
  then withholds the extrapolated estimate as a teaching policy.
- Read the full Kidney360 article, including Equation 2, arterial blood gas
  validation and Table 3. Equation 2 uses a coefficient of 0.0301. The
  calculator uses 0.03 as an explicitly rounded 37°C teaching approximation.
  Table 3 reports a more precise Winter fit of `1.54 × HCO₃⁻ + 8.36 ± 2.2`.
  The calculator follows Merck's teaching coefficients throughout. The
  article explains why chemistry total CO₂ may differ even with concurrent
  sampling and advises against substituting it for arterial bicarbonate.
- The public calculator now asks where the entered bicarbonate came from.
  A chemistry or unknown source shows the arithmetic and a reconciliation
  message. Pattern and compensation estimates require all three values from
  the same arterial gas. The 0.03 pH discrepancy guard still applies to a
  paired sample independently. An indeterminate pH outside the teaching
  interval now gets its own explanation.

Independent Python `Decimal` calculations used 35 digits of working precision
and no application imports. The values below are synthetic teaching inputs.
They verify arithmetic and decision boundaries for this revision.

| pH / PaCO₂ / HCO₃⁻ | Implied pH (six decimals) | Independent expected result |
| --- | --- | --- |
| 7.29 / 26 / 12 | 7.287087 | Winter 24–28 mm Hg for a paired arterial sample. No pattern or estimate for chemistry or unknown source. |
| 7.26 / 60 / 26 | 7.259701 | Respiratory acidosis estimates 26–28 acute and 30–32 chronic in mEq/L. |
| 7.48 / 30 / 22 | 7.488180 | Respiratory alkalosis estimates 22–23 acute and 19–20 chronic in mEq/L. |
| 7.50 / 48 / 36 | 7.497940 | Metabolic alkalosis coefficient range 47.2–49 mm Hg. |
| 7.32 / 24.008 / 12.004 | 7.321849 | Inside exact Winter limits of 24.006–28.006 mm Hg. |
| 7.25 / 28.008 / 12.004 | 7.254923 | Above the same exact Winter limits. |
| 7.53 / 55 / 44 | 7.525969 | Metabolic alkalosis range 52–55 mm Hg can be displayed. |
| 7.53 / 55 / 44.004 | 7.526008 | Upper estimate 55.003 mm Hg exceeds the display limit. |
| 7.349 / 45 / 24 | 7.349877 | Indeterminate classification with pH below 7.35. |

Source review and these fixtures support the engineering changes. The
qualified reviewer must still evaluate the exact wording, normal-range and
mixed-pattern limitations, and suitability of the teaching approximations.

[Merck compensation table](https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders) · [Merck acid-base disorders](https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-disorders) · [Merck acid-base regulation](https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-regulation) · [Kidney360 full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC9416819/)

## December 2, 2026 follow-up

- Baseline `1379d254dc2566bbf7f544ca7cba5e196829edf3` already includes the head of PR #13 (`119bc7f`). The feature branch has zero commits or source diff to integrate on top of this baseline.
- Rechecked Merck’s *Acid-Base Regulation* (Henderson–Hasselbalch relationship), *Acid-Base Disorders* (pH terminology, measured and calculated components, mixed processes and Winter’s comparison), and *Primary Changes and Compensations in Simple Acid-Base Disorders* (the four primary compensation rules). Both articles displayed October 2026. The case values, answer keys, and selected teaching intervals remain as authored.
- Acid-base calculator version 4 compares measured PaCO₂ against Winter’s unrounded limits. Both the standalone Winter calculator and the acid-base tool share the same equation. The tools round the displayed estimates and explain why a tiny difference can matter to the comparison. With bicarbonate 12.004 mEq/L, the exact teaching limits are 24.006 and 28.006 mm Hg. PaCO₂ 24.008 belongs inside and PaCO₂ 28.008 lies above. Earlier rounding reversed both comparisons.
- The laboratory now summarizes the latest completed attempt for each fictional sample within each mode and lets learners revisit missed samples. The progress data stays in the current page’s memory. No authored scenarios, explanations, answer keys, access rules, or publication approvals changed.
- The dedicated ABG unit suite passed all 46 tests, including both fractional Winter boundary cases and existing noindex tests. The calculator change still requires qualified review on its exact revision. The existing educational consistency tolerance, approximations, and population limitations still require the reviewer’s judgment.
- Chromium exercised guided and independent practice at 1440 and 390 pixels on a local candidate snapshot. Both flows completed with focus following question and review transitions. The browser check confirmed answer revision, discard confirmation, missed-sample retry, replacement of an earlier result, reset on refresh, no horizontal overflow at 390 pixels, and no uncaught page errors.

## Original packet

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
