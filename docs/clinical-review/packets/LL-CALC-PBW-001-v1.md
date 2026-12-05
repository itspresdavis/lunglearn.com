# LL-CALC-PBW-001 | Predicted body weight | v1

Prepared 2026-12-05. Pending founder-led clinical review, no approval or publication authorization. Baseline main commit e08bd733d9d8ee6fc7eddbc1c57a4fe5edea7ac1. Source and dependencies are identified in ../LEDGER.md. This packet describes the current implementation, not a proposed published revision.

## Complete resource-specific educational text

Title: Predicted body weight

Use height and the ARDS Network equation to find the adult reference weight used in lung-protective ventilation exercises.

Input labels: Equation coefficients (Male, Female); Height (cm). The form currently defaults to Male. Generic form actions: Use example values, Calculate.

Worked example:
The height-based weight is the denominator in the ARDS Network tidal-volume calculation. The person’s scale weight is a separate measurement.

Formula:
Male: 50 + 0.91 × (height cm − 152.4). Female: 45.5 + 0.91 × (height cm − 152.4).

Example inputs: male, 180 cm.
1. PBW = 50 + 0.91 × (180 − 152.4)
2. Constants are the adult ARDS Network predicted body weight equations.

75.12 kg

What to check:
The adult ARDS Network equation uses height and the original male/female coefficients. This teaching tool accepts 140–220 cm.

Reference:
Ventilation with lower tidal volumes for acute lung injury and ARDS. Acute Respiratory Distress Syndrome Network. New England Journal of Medicine, 2000. https://doi.org/10.1056/NEJM200005043421801

Dynamic interpretation for the example:
Six mL per kilogram of this predicted weight is 450.7 mL. The ARDS Network trial used 6 mL/kg predicted body weight in acute lung injury and ARDS. That volume is arithmetic from this equation, not an order for every person on a ventilator.

For other inputs the calculation step substitutes base and height, and the interpretation substitutes the rounded six-mL/kg calculation. Invalid heights produce:
- Missing: Enter height in cm.
- Non-numeric: Height must be a number in cm. (Dispatcher)
- Non-finite at formula level: Height must be a number.
- Outside bounds: Enter an adult height from 140 to 220 cm. The ARDS Network predicted-body-weight equation is not an infant or pediatric growth formula.

Source editorial state: clinical_review_required, version 1, formulaVerified true, no reviewer/review date/publication date. The presence of formulaVerified in source is not proof of a test run or clinical approval. Production read-only page was accessible, worked example matched, robots noindex, follow. Interactive browser and exact deployed commit not verified.

## Audience and objectives (reviewer-facing)

Adult respiratory care students, educators and practicing RTs; not a patient-directed treatment tool. Calculate adult PBW from height and the original equation coefficient, distinguish PBW from actual body weight, explain the relationship to lung-protective ventilation teaching, and recognize that the illustrative tidal volume is not a patient-specific prescription.

## Evidence checked 2026-12-05

- ARDS Network, NEJM 2000;342:1301–1308. DOI 10.1056/NEJM200005043421801; https://pubmed.ncbi.nlm.nih.gov/10793162/ . Abstract verifies initial 6 versus 12 mL/kg PBW and pressure limits in the trial.
- Malhotra, Low-Tidal-Volume Ventilation in the Acute Respiratory Distress Syndrome, NEJM 2007; https://pmc.ncbi.nlm.nih.gov/articles/PMC2287190/ . Clinical use section explicitly supplies the two height-based formulas and distinguishes scale weight.
- AARC Clinical Practice Guideline: Patient-Ventilator Assessment, Respir Care 2024;69:1042–1054; doi:10.4187/respcare.12007. https://pmc.ncbi.nlm.nih.gov/articles/PMC11298231/ . Tidal volume assessment/documentation relative to PBW and plateau pressure.
- ATS 2024 adult ARDS management update, https://pmc.ncbi.nlm.nih.gov/articles/PMC10870893/ . Retains recommendation for ventilation strategies limiting tidal volume to 4–8 mL/kg PBW and plateau pressure below 30 cm H2O in adult ARDS, not a universal setting order.

## Technical validation and safety

PBW in kg = base in kg + 0.91 kg/cm × (height in cm − 152.4 cm). The formula computes unrounded PBW, rounds display to 2 decimal places and independently rounds illustrative tidal volume (6 mL/kg × unrounded PBW). Unit conversion is not automated; inputs must be centimeters.

On 2026-12-05, executed a standalone Node.js transcription of the pinned formula and helper functions with TypeScript annotations omitted, not the full checked-out project or production browser. Eight numeric fixtures passed:

| Coefficient | Height cm | PBW kg | Example 6 mL/kg, mL |
| --- | ---: | ---: | ---: |
| Male | 180 | 75.12 | 450.70 |
| Female | 165.1 | 57.06 | 342.34 |
| Male | 152.4 | 50.00 | 300.00 |
| Female | 152.4 | 45.50 | 273.00 |
| Male | 140 | 38.72 | 232.30 |
| Female | 140 | 34.22 | 205.30 |
| Male | 220 | 111.52 | 669.10 |
| Female | 220 | 107.02 | 642.10 |

Six rejection fixtures (139.99, 220.01, NaN, Infinity, -1, 0) passed in the transcription. Runtime defect reproduced: an invalid coefficient directly passed to predictedBodyWeight returns the female calculation (70.62 kg at 180 cm); missing or invalid coefficient passed through the dispatcher defaults to male (75.12 kg at 180 cm). The TypeScript type alone is not runtime validation. Existing repository tests inspected, not executed; no full CI, accessibility or browser interaction verification.

## Findings and proposed corrections (not approved or implemented)

1. Require explicit valid coefficient selection, no preselected male; reject missing/invalid selection at both form/dispatcher and formula boundaries. Explain original study coefficients and uncertainty in applicability without assigning one to a specific patient.
2. Clarify that 140–220 cm is the exercise's input boundary, not a clinical reference interval; no pediatric/neonatal or individualized dosing use. Add an explicit height unit and measurement caution.
3. Add current AARC and ATS citations, clearly distinguish the historical 6 mL/kg example from individual treatment, and note that clinicians use appropriate protocols and assess pressures and patient response.
4. Add regression tests covering both coefficients, boundary and invalid values, stale output removal, explicit selection and rounding. Verify route withdrawal: current calculator page calls notFound only for missing calculator, not archived/draft status. Ensure withdrawn clinical tools cannot be reached directly.
5. Keep educational access free. Credential verification and explicit approval of the corrected version are required prior to publication.

Recommended disposition: request corrections, re-review substantive v2. No specialist approval is implied; referral if scope exceeds verified competence. Decision not recorded until founder explicitly decides.
