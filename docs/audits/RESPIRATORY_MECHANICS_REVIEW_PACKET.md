# Respiratory mechanics laboratory: clinical review packet

Status: **clinical review required; no qualified reviewer assigned or approval recorded**. Content/model version 1. Source access checked on 2026-12-01 UTC (2026-11-30 Eastern). This packet covers `/practice/ventilation` in the current review branch, not verified production behavior.

The activity is free, requires no account and sends no entered values to a service. It is a mathematical learning tool for one passive breath, not a ventilator setting selector, medical device or patient-response prediction. Four original reasoning checks are a small teaching collection, not an examination bank.

## Scope and source evidence

- **S1:** van Drunen EJ et al., [Expiratory model-based method to monitor ARDS disease state](https://doi.org/10.1186/1475-925X-12-57), _BioMedical Engineering OnLine_ 12:57, 2013. Original experimental study. The model equations, rather than the study's patient-care conclusions, support this implementation. See equations 1–5, 6 and 7.
- **S2:** Hamilton Medical, [Monitoring respiratory mechanics in mechanically ventilated patients](https://www.hamilton-medical.com/en_GB/Article-page~knowledge-base~6e39d4bb-1ab7-4c46-bc18-83f3e77897f9~Monitoring-respiratory-mechanics-in-mechanically-ventilated-patients~.html), first published 2020, updated 2026-06-10. Official technical education on units, zero-flow measurements and time constants. Manufacturer-specific measurements and normal ranges are not implemented.

No source endorses LungLearn. References and automated arithmetic checks do not constitute clinical approval. No source figures, waveform images, clinical datasets or device interfaces were copied: SVG traces are generated from the declared equations.

## Claims and numerical assumptions to review

| ID    | Teaching statement or assumption                                                                                                                            | Evidence / implementation                                                                                         |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| RM-01 | For a passive linear compartment, `Paw = PEEP + V/C + R×flow`.                                                                                              | S1 equation 1. `src/lib/respiratory-mechanics.ts`, `calculateMechanics`.                                          |
| RM-02 | Constant inspiratory flow is `Vt/Ti`; inspired volume rises linearly.                                                                                       | Direct application of S1's flow-volume model. No patient effort, leak or gas compression.                         |
| RM-03 | At end inspiration, modeled peak pressure is `PEEP + Vt/C + R×flow`. The hypothetical held-volume, zero-flow pressure is `PEEP + Vt/C`.                     | S1 equations 1, 6–7; S2 measurement discussion. **No inspiratory hold is drawn or measured.**                     |
| RM-04 | During expiration the airway opening is held at PEEP. `tau = R×C`, `V(t) = Vt×exp(-t/tau)`, `flow(t) = -V(t)/tau`.                                          | S1 equations 2–5; S2 time-constant discussion. Same constant R used for inspiration and expiration.               |
| RM-05 | Positive plotted flow enters the compartment; negative flow leaves it.                                                                                      | Explicit model sign convention. Airway pressure and elastic compartment pressure are different during expiration. |
| RM-06 | Cycle time is `60/rate`; available expiration is `cycle - Ti`. Inspiratory time must be shorter than the cycle.                                             | Timing arithmetic. There is no pause, trigger delay or spontaneous breath.                                        |
| RM-07 | Raising PEEP adds a pressure offset while C/R stay fixed; it does not demonstrate recruitment or oxygenation.                                               | Deliberate model boundary, not a general statement about actual PEEP responses.                                   |
| RM-08 | Each trace begins at equilibrium for its selected PEEP. Volume is above that equilibrium, not total lung volume or FRC.                                     | Deliberate initial condition. There is no model of the PEEP-volume relationship.                                  |
| RM-09 | Any volume remaining at cycle end stays on the curve. It must not be labeled measured air trapping, cumulative retained volume or predicted intrinsic PEEP. | One-breath boundary. Repeated-breath accumulation and steady state are excluded.                                  |
| RM-10 | Elastic and resistive changes can produce different pressure patterns in this model.                                                                        | RM-01–04; three fixed comparisons and four original question rationales in `src/content/ventilation-lab.ts`.      |

Internal units: volume L, compliance L/cm H₂O, resistance cm H₂O/(L/s), time s, pressure cm H₂O. Inputs convert mL to L and mL/cm H₂O to L/cm H₂O by dividing by 1,000. Displayed flow converts L/s to L/min by multiplying by 60. Output rounding is for display only.

Input bounds are **product limits for the exercise**, not clinical reference intervals, safety boundaries or recommended settings: Vt 100–1,000 mL; rate 5–40/min; Ti 0.4–2.5 s; C 10–100 mL/cm H₂O; R 2–40 cm H₂O/(L/s); PEEP 0–20 cm H₂O. Review their suitability for the teaching audience. Invalid or missing input clears curves and results.

## Independently worked arithmetic examples

Starting example: Vt 500 mL = 0.5 L; C 50 mL/cm H₂O = 0.05 L/cm H₂O; R 10; PEEP 5; rate 12/min; Ti 1 s.

`flow = 0.5/1 = 0.5 L/s = 30 L/min`; elastic pressure `0.5/0.05 = 10`; resistive pressure `10×0.5 = 5`; peak `5+10+5 = 20 cm H₂O`; held-volume zero-flow pressure `5+10 = 15 cm H₂O`; tau `10×0.05 = 0.5 s`; cycle `60/12 = 5 s`; expiration `5−1 = 4 s`.

| Change from starting example | Peak / calculated zero-flow pressure (cm H₂O) | Tau (s) | End volume above equilibrium (mL) |
| ---------------------------- | --------------------------------------------- | ------- | --------------------------------- |
| None                         | 20 / 15                                       | 0.5     | `500×exp(-8)` ≈ 0.167731314       |
| R = 20                       | 25 / 15                                       | 1       | `500×exp(-4)` ≈ 9.157819444       |
| C = 25 mL/cm H₂O             | 30 / 25                                       | 0.25    | `500×exp(-16)` ≈ 0.000056268      |
| PEEP = 10                    | 25 / 20                                       | 0.5     | Same as starting example          |
| Ti = 2 s                     | 17.5 / 15                                     | 0.5     | `500×exp(-6)` ≈ 1.239376088       |
| Rate = 30/min                | 20 / 15                                       | 0.5     | `500×exp(-2)` ≈ 67.667641618      |

An additional check uses R = 20 and rate = 30/min: expiration and tau are both 1 s, so `500/e` ≈ 183.939720586 mL remains, with end flow ≈ −11.036383235 L/min. These are synthetic arithmetic examples, not observed clinical measurements.

Tests also check volume-flow integration, the instantaneous idealized inspiration/expiration switch, finite bounded sampling, unchanged inspiration when only rate changes, PEEP offset invariance, invalid ranges and timing, question-specific rationales, source/review status, accessible numerical alternatives and real related-resource links. The tests do not establish clinical usefulness or medical validity.

## Seven-module teaching map

| Module                                     | Current implementation                                                                                                             | Next work / limitation                                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Pressure, flow, volume and units        | Six inputs, converted-unit calculations, three SVG waveforms and numerical table.                                                  | Qualified review and learner usability evaluation pending.                                                                             |
| 2. Passive volume-controlled breath        | One constant-flow inspiration and passive exponential expiration; explicit equation panel.                                         | Only one passive linear compartment; no device-specific implementation.                                                                |
| 3. Resistance and pressure                 | Fixed guided comparison plus original answer-specific reasoning check.                                                             | Nonlinear resistance, circuit faults and patient causes are not modeled.                                                               |
| 4. Compliance and elastic pressure         | Fixed guided comparison, reasoning check and static-compliance calculator link.                                                    | No regional mechanics, recruitment or pressure-dependent compliance.                                                                   |
| 5. Time constants and expiration           | Rate comparison, residual-volume display and reasoning check.                                                                      | Repeated breaths, steady-state intrinsic PEEP and flow limitation are not implemented.                                                 |
| 6. Other modes and patient effort          | Not implemented in this lab.                                                                                                       | Pressure control, triggering, cycling and spontaneous effort require separate authored assumptions and review.                         |
| 7. Clinical interpretation and integration | Model-limit reasoning check; links to the introductory ventilation lesson, calculators, topic sequence and breathing-anatomy tour. | Existing case simulations have separate authored logic and review needs. This model cannot prescribe a response or certify competence. |

## Required human review and publication gate

A qualified respiratory-care reviewer must verify RM-01–10, units, bounds, example arithmetic, the three comparison explanations, all four stems/keys/distractor rationales, waveform labels, no-hold distinction and one-breath limitations. Review the actual rendered interface and failure states, not only this document.

Record the reviewer's real identity, relevant credentials, credential-verification evidence, decision, dated corrections, approved content version, approval evidence and next review deadline in the existing editorial workflow. No fields have been prefilled with an invented reviewer or approval. The route remains `noindex` and `clinical_review_required` until the complete existing publication gate is satisfied.
