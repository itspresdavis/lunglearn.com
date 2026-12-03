# Review Read a ventilator breath

Lesson version 1 · Clinical review pending · Sources opened December 3, 2026

In the candidate preview, open `/academy/gases-and-ventilation/ventilation-pressure-patterns`. Work through the figure, start the higher-resistance scenario, and compare the waveforms with the baseline scenario. Return to the lesson and answer all four questions. The simulator preset uses its own initial values. Check the direction and interpretation of the changes. Record your decision against the exact lesson version and candidate commit using the [medical review workflow](../../MEDICAL_REVIEW_WORKFLOW.md).

| Review item | What to check | Source |
| --- | --- | --- |
| Constant-flow examples | Each isolated passive breath starts at equilibrium at external PEEP of 5 cm H₂O. Flow is 0.45 L ÷ 0.9 s = 0.5 L/s. At resistance 12 and compliance 45 mL/cm H₂O, peak is 21 and plateau is 15. At resistance 22 with compliance fixed, the two pressures are 26 and 15. Returning resistance to 12 and lowering compliance to 30 mL/cm H₂O gives 26 and 20. These are ideal pressure readings across a zero-flow hold. | [van Drunen et al., Methods, equations 1–5](https://pmc.ncbi.nlm.nih.gov/articles/PMC3694524/), [Gertler, Pressure Measurements](https://pmc.ncbi.nlm.nih.gov/articles/PMC8360707/) |
| Pressure-step examples | At compliance 0.045 L/cm H₂O, a 15 cm H₂O step and 0.9 s of inspiration give 547.51 mL at resistance 12 and 403.05 mL at resistance 22. The time constants are 0.54 s and 0.99 s. Both approach 675 mL above the starting equilibrium in the linear model with pressure sustained. The step assumes no rise time and no patient effort. | [Gertler, Time constant](https://pmc.ncbi.nlm.nih.gov/articles/PMC8360707/) |
| Holds and expired flow | The plateau example uses stable pressure during a leak-free, zero-flow, passive hold. Subtract measured total PEEP from plateau for the driving pressure in the compliance example. The end-expiratory flow observation is a clue that warrants assessment, and airway closure and effort limit intrinsic PEEP measurement. | [Gertler, Auto-PEEP and Derived Measurements](https://pmc.ncbi.nlm.nih.gov/articles/PMC8360707/), [AARC Patient-Ventilator Assessment guideline](https://pmc.ncbi.nlm.nih.gov/articles/PMC11298231/) |

The guideline supports measuring these values in context. The original model paper studied passive experimental animal data. Its equations inform the synthetic examples. The lesson and simulator require their own validation.

## 2027 examination source check

The [official RT examination page](https://www.nbrc.org/rt/) confirms 185 multiple-choice items, 160 scored plus 25 pretest, a four-hour limit, and first administration on January 4, 2027. The [Detailed Content Outline](https://www.nbrc.org/doc/RT-DCO) lists 100 breadth-of-knowledge and 60 depth-of-clinical-judgment items. See pages 1–2, 22–24 for the scored structure and patient age, setting and decision counts. The [official outline directory](https://www.nbrc.org/contentoutlines/) gives the dates for the prior TMC and CSE outlines.

As retrieved on December 3, 2026, the two official FAQs gave different cutoffs for the final TMC application. Both give December 31, 2026 as the final TMC exam date. The [RT examination FAQ](https://www.nbrc.org/rt/#exam-faqs) gives December 15 and the [Resources FAQ](https://www.nbrc.org/resources/#toggle-id-62) gives December 17. The guide cites both and uses the earlier date for planning while directing candidates to the NBRC for confirmation.
