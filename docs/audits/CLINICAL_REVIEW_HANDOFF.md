# Clinical review handoff for P. Davis, RRT

Prepared December 3, 2026. The material below is assigned to **P. Davis,
RRT**. The credential is self-reported. Credential verification
and the reviewer's decisions are pending. The pages retain their current
clinical review and indexing states.

Review the exact content at `f1c47dff3b9ff0ebddbfabc9d50a8c61ea62dd17`. This commit anchors the wording,
examples, animation, code and tests for this review. The PR can advance as
corrections arrive. Use the commit and the version together when approving a
resource. [Exact candidate source](https://github.com/itspresdavis/lunglearn.com/tree/f1c47dff3b9ff0ebddbfabc9d50a8c61ea62dd17)

## What to review

| Resource | Review focus |
| --- | --- |
| Asthma handout v4 | Read the rendered guide and emergency callout. Confirm that both immediate emergency triggers are clear on their own. Check the U.S. emergency number, spirometry language, distinctions between quick relief and control, and the action-plan teach-back. [Source mapping for AST-01–07](PATIENT_ASTHMA_REVIEW_PACKET.md) |
| Quiet-breath figure v2 and its three checks | Walk through all four frames. Confirm the direction of airflow and movement of the diaphragm, the role of the external intercostals, and the distinction between no-flow transitions and a timed pause. Read the recall feedback for all choices. [Physiology and source mapping](RESPIRATORY_MECHANICS_REVIEW_PACKET.md#quiet-breath-lesson-figure-v2-and-recall-v2v2v1) |
| Ventilation laboratory v2 | Review the fixed passive-compartment model and its waveform labels. Check that the flat expiration trace is airway-opening pressure at the set PEEP. The independent breath-eight residual volumes are 9.33 mL and 290.89 mL for the two fictional cases. Confirm that the examples stay within the stated model assumptions. [Consecutive-breath equations and checks](RESPIRATORY_MECHANICS_REVIEW_PACKET.md#consecutive-breath-extension) |
| ABG laboratory and acid-base calculator | Confirm the bicarbonate source choices, when the tool withholds interpretation, and the assumptions behind compensation bands and worked cases. Review the precise boundary examples and contextual sources. [ABG packet](ABG_CLINICAL_REVIEW_PACKET.md) |
| Respiratory calculators | Check equations, accepted units, measurement assumptions and interpretation alongside the independently specified fixtures. Pay special attention to P/F cutoffs, total PEEP, and the conditions on oxygen-transport and ventilation estimates. [Formula and source matrix](CALCULATOR_VERIFICATION.md) |
| Exam guide and respiratory practice | Use the official NBRC outline for exam administration and admission claims. For the affected questions, check the fictional setup, intended answer, each distractor explanation and source. Read the individual question versions below. [NBRC examination information](https://www.nbrc.org/rt/) · [Official outline](https://www.nbrc.org/doc/RT-DCO) |

## Exact resource versions

- Breathing activity checks in display order: **v2, v2, v1**.
- ABG laboratory **v1**, all four fictional cases **v1**, and the blood gas framework lesson **v3**.
- The NBRC exam guide is identified by the content commit above. The official FAQ was checked December 3, 2026. Use the detailed outline’s opening summary and pp. 22–24 for the examination counts, domains, timing, and breakdowns. [NBRC FAQ](https://www.nbrc.org/rt/) · [Detailed content outline](https://www.nbrc.org/doc/RT-DCO)

### Calculator versions

| Version | Resources |
| --- | --- |
| 1 | `predicted-body-weight`, `ideal-body-weight`, `minute-ventilation`, `stroke-volume` |
| 2 | `alveolar-gas`, `oxygen-content`, `oxygen-delivery`, `oxygen-consumption`, `airway-resistance`, `anion-gap`, `winters-formula`, `oxygenation-index`, `mean-airway-pressure`, `cylinder-duration`, `time-constant`, `dead-space`, `mean-arterial-pressure`, `svr`, `pvr` |
| 3 | `pf-ratio`, `aa-gradient`, `static-compliance`, `dynamic-compliance`, `rsbi`, `corrected-minute-ventilation` |
| 5 | `acid-base` |

### Original practice question versions

| Version | IDs |
| --- | --- |
| 1 | `q1`, `q2`, `q8`, `q13`, `q16`, `q17`, `q18`, `q20` |
| 2 | `q3`, `q4`, `q5`, `q6`, `q7`, `q9`, `q10`, `q11`, `q12`, `q14`, `q15`, `q19` |

This pass revised 11 questions. It preserved every question ID, answer
index and form membership. The explanatory math includes an arterial and
mixed-venous oxygen-content comparison at **20.0 and 9.5 mL/dL** and an
internally consistent fictional ABG rounded to **pH 7.26**. The rendered
questions retain their individual citations and draft notices. [Versioned candidate questions](https://github.com/itspresdavis/lunglearn.com/blob/0cce98ba9ea266737c83ee897b3f017e5f4449ec/src/content/questions.ts)

### Independent arithmetic sample

- Under the stated Berlin teaching rules, decimal inputs 57 ÷ 0.57, 114 ÷ 0.57 and 171 ÷ 0.57 land exactly on 100, 200 and 300 mm Hg. The cutoff comparison preserves those ties before display rounding. [Calculator verification](CALCULATOR_VERIFICATION.md)
- In the fictional metabolic-acidosis check, Winter’s formula for an arterial calculated bicarbonate of 12 mEq/L gives 26 mm Hg, with a band of 24–28. The tool withholds interpretation when a chemistry total CO₂ result or an unverified source is entered. [ABG verification](ABG_CLINICAL_REVIEW_PACKET.md)
- The eight-breath closed-form solution gives 9.32868018 and 290.89073772 mL above equilibrium. End-expiratory flows are approximately −0.56 and −17.45 L/min, respectively. The two modeled airway-opening traces both end at the set PEEP of 5 cm H₂O. [Model and numerical assumptions](RESPIRATORY_MECHANICS_REVIEW_PACKET.md)

## Record your decision

Choose the resources you personally reviewed within your scope. For each
resource, record its version, the commit above, the date and one decision
(**approved**, **changes requested**, or **refer for additional review**).
Write down changes or limits on your approval. Include the next review date
for each approval and retain an HTTPS link to the written decision.

A simple approval is enough once the actual review is complete:

> I, P. Davis, RRT, personally reviewed [resource and version] at
> [content commit] on [date]. I approve this version for its stated audience
> and educational use. The next review is due [date]. My notes and scope
> limits are [notes or none].

Verify the RRT credential through the NBRC and use the separate Massachusetts
lookup for state licensure. [NBRC credential directory](https://practitionerportal.nbrc.org/directory/all) · [Massachusetts license lookup](https://www.mass.gov/info-details/check-a-health-profession-license)
Keep the verification evidence with the review record. The attribution
name is P. Davis, RRT.

The editorial workflow records human approval only for the reviewed version.
Other patient guides, medication references, atlas content, and the
unapproved video candidates are outside this handoff. [Medical review workflow](../../MEDICAL_REVIEW_WORKFLOW.md)
