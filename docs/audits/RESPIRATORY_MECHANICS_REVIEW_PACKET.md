# Respiratory mechanics laboratory: clinical review packet

The laboratory at `/practice/ventilation` is **awaiting qualified clinical review** for content and model version 2, updated 2026-12-03. The original source access check was 2026-12-01 UTC. The four associated reasoning questions retain their own version 1 records.

The free activity runs locally in the learner’s browser. The one-breath exercises and the fixed consecutive-breath comparison teach the response of a passive mathematical compartment. They accept no patient information and provide no clinical setting recommendations.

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

## Consecutive-breath extension

Phase 2 reconciled the volume-control and residual-volume ideas from [PR #32](https://github.com/itspresdavis/lunglearn.com/pull/32) at `a5d7e08`. The implementation extends the existing analytical solution and starts both fixed examples at zero volume above equilibrium. The lesson uses the same delivered volume, inspiratory time, resistance, compliance and PEEP in both examples. A rate of 12/min leaves four seconds for expiration. A rate of 30/min leaves one second for expiration. The model’s time constant is one second with R = 20 cm H₂O/(L/s) and C = 0.05 L/cm H₂O. The learner can select a breath from 1 to 8 and compare the pressure, flow and volume on the same scale for that breath. The waveform table presents numerical samples from both series.

On 2026-12-03, the engineering review rechecked S1 equations 1–5 against version 2 at `173c1ac`. S1 gives the pressure–flow–volume relationship and the passive expiratory flow solution under constant airway pressure. Taking elastance as `1/C` gives `τ = RC`. With the compartment’s equilibrium volume as the zero reference, setting airway pressure equal to PEEP yields `Q = −V/τ`. The lab’s fixed inspiratory flow and use of the previous cycle’s end volume determine its initial conditions. S1 reports an experimental animal study. LungLearn’s repeated-breath exercise still awaits qualified human review. [van Drunen et al., original study, pp. 2–3](https://biomedical-engineering-online.biomedcentral.com/counter/pdf/10.1186/1475-925X-12-57#page=2)

Let `V(n)` be the volume above PEEP equilibrium at the end of breath `n`. For a passive constant-flow inspiration starting with `V(n−1)`, volume is `V(n−1) + flow × t` and airway pressure is `PEEP + V/C + R×flow`. The delivered volume `Vt` is 0.5 L and `flow = 0.5 L/s` during the one-second inspiration. At the switch to expiration the end-inspiratory volume is conserved, airway pressure steps to PEEP, and flow is `−V/τ`. The volume at time `t` after the switch is `(V(n−1) + Vt) × exp(−t/τ)`. At the next breath boundary, expiration ends at that residual volume, inspiratory flow resumes at the same constant value, and pressure includes the elastic contribution of the retained volume.

The recurrence is `V(n) = d × (V(n−1) + Vt)`, with `d = exp(−Te/τ)` and `V(0) = 0`. Summing the geometric series gives `V(n) = Vt × d × (1−dⁿ)/(1−d)`. For every positive expiratory interval, `0 < d < 1` and the teaching model tends toward `Vt × d/(1−d)`. The comparison presents this residual volume and documents the mathematical steady state. It omits steady-state intrinsic PEEP values and patient interpretation.

| Expiratory time | End volume, breath 1 (mL) | End volume, breath 8 (mL) | Steady end volume (mL) |
| --- | ---: | ---: | ---: |
| 4 s | 9.157819444367 | 9.328680181887 | 9.328680181887 |
| 1 s | 183.939720585721 | 290.890737716931 | 290.988353434663 |

The reference values use Python `decimal` at 45-digit precision and the closed-form geometric sum above. Tests compare the first, eighth and 120th breath against those fixtures, verify that the first-cycle result matches the existing one-breath path, and check the flow and pressure discontinuity with conserved volume at the phase switch. In the shorter example, breath 2 starts at 183.939720585721 mL and ends inspiration at 683.939720585721 mL. Pressure reaches 28.678794411714 cm H₂O just before the switch. Just after the switch, pressure is 5 cm H₂O, flow is −41.036383235143 L/min, and volume is unchanged.

The independent cross-check also integrated `dV/dt = −V/τ` using fourth-order Runge–Kutta at 55-digit Decimal precision, with 4,000 equal steps per expiration in each fixed example. Across all eight cycles in both examples, the production recurrence differed from the closed form by less than `4×10⁻¹⁴ mL` and the independent integration differed by less than `4×10⁻¹³ mL`. Substitution into S1 equation 1 agreed with the calculated pressure at every waveform sample to within `10⁻¹² cm H₂O`. Two engineering fixtures cover limiting behavior outside the on-screen comparison.

| Timing fixture | Result |
| --- | --- |
| `Te = 11 s` and `τ = 0.02 s` | Both the first and eighth breaths retain approximately `6.87076×10⁻²³⁷ mL`. The finite positive solution approaches the equilibrium volume. |
| `Te = 0.00002 s` and `τ = 4 s` | Breath eight retains `3999.910001275 mL`. The volume still present plus the volume exhaled across all eight cycles equals the `4000 mL` delivered. |

As the recurrence settles, `V(n)−V(n−1)` approaches zero. Each cycle therefore exhales approximately the volume delivered while maintaining a positive volume above equilibrium. The learner guidance now identifies the flat expiratory airway-pressure trace as the model’s selected PEEP and directs learners to the volume trace for carryover. Chiumello et al. assessed intrinsic PEEP by comparing total PEEP during an expiratory pause with applied PEEP in a passive ARDS cohort. [Chiumello et al., study methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC6880369/)

The solver evaluates the exact segment equations at 81 inspiratory and 121 expiratory points, including both sides of the phase switch at the same time. There is no integration time step. Display lines use straight segments between exact samples. With the fixed one-second time constant, the maximum volume interpolation error from the second-derivative bound `max(V″) × Δt² / 8` is below 0.071 mL in the longer example and 0.007 mL in the shorter example, before SVG coordinate rounding. The corresponding expiratory flow interpolation error is below 0.0043 L/min. The analytical state and numerical waveform table are independent of chart interpolation and playback speed.

Playback starts only when requested, shows one indexed breath at a time, and stops at breath eight. Selecting a breath pauses playback. Visibility changes pause it, and leaving the activity clears its timer and listener. Source and numerical verification apply to these volume-control assumptions. Pressure control, mode transitions, triggers, circuit behavior and arbitrary continuous settings remain outside this exercise and require their own model and review.

## Seven-module teaching map

| Module                                     | Current implementation                                                                                                             | Next work / limitation                                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Pressure, flow, volume and units        | Six inputs, converted-unit calculations, three SVG waveforms and numerical table.                                                  | Qualified review and learner usability evaluation pending.                                                                             |
| 2. Passive volume-controlled breath        | One constant-flow inspiration and passive exponential expiration; explicit equation panel.                                         | Only one passive linear compartment; no device-specific implementation.                                                                |
| 3. Resistance and pressure                 | Fixed guided comparison plus original answer-specific reasoning check.                                                             | Nonlinear resistance, circuit faults and patient causes are not modeled.                                                               |
| 4. Compliance and elastic pressure         | Fixed guided comparison, reasoning check and static-compliance calculator link.                                                    | No regional mechanics, recruitment or pressure-dependent compliance.                                                                   |
| 5. Time constants and expiration           | Rate comparison, residual-volume display, reasoning check and fixed consecutive-breath comparison.                                 | Flow limitation and clinical interpretation of intrinsic PEEP remain outside the model.                                                |
| 6. Other modes and patient effort          | Not implemented in this lab.                                                                                                       | Pressure control, triggering, cycling and spontaneous effort require separate authored assumptions and review.                         |
| 7. Clinical interpretation and integration | Model-limit reasoning check; links to the introductory ventilation lesson, calculators, topic sequence and breathing-anatomy tour. | Existing case simulations have separate authored logic and review needs. This model cannot prescribe a response or certify competence. |

## Required human review and publication gate

A qualified respiratory-care reviewer must verify RM-01–10, units, bounds, example arithmetic, the three single-breath comparison explanations, all four stems and rationales, waveform labels, the no-hold distinction and the version 2 consecutive-breath claims. The review includes the rendered interface, playback behavior and failure states.

Record the reviewer's real identity, relevant credentials, credential-verification evidence, decision, dated corrections, approved content version, approval evidence and next review deadline in the existing editorial workflow. No fields have been prefilled with an invented reviewer or approval. The route remains `noindex` and `clinical_review_required` until the complete existing publication gate is satisfied.

## Quiet-breath lesson figure v2 and recall v2/v2/v1

| Item | Implementation and disposition |
| --- | --- |
| Stable lesson and block | `cardiopulmonary/mechanics-of-breathing`, after `quiet-breath-pressure-gradient` |
| Figure and reviewer preview | `quiet-breath-cycle`, preview at `/admin/editorial/lesson-visuals/quiet-breath-cycle` for reviewers, editors and administrators |
| Learning objective | Relate diaphragm position and alveolar pressure to airflow during an idealized quiet adult breath |
| Publication | Revised figure v2 and recall item versions 2, 2 and 1 await qualified human review. The public lesson renders them only while both the lesson and the figure satisfy the current editorial publication gate. |
| Original asset and provenance | Lung Learn editorial desk, original bilateral chest schematic with first-party inline SVG. Geometry and CSS transitions are in `src/components/learning/quiet-breath-cycle.tsx` and `quiet-breath.module.css`. No source artwork, videos, patient measurements or third-party runtime assets were used. |
| Static and accessible alternatives | The first diagram frame is rendered on the server. Native phase radios support keyboard stepping, the written sequence opens without JavaScript, and a separate print layout includes all four explanations. Motion transitions follow reduced-motion preference. Playback advances the four scenes once and can be paused or reset. |

Compared each conceptual statement and answer with [OpenStax Anatomy and Physiology 2e, §22.3, The Process of Breathing](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing), fetched and rechecked on 2026-12-03. “Mechanisms of Breathing” describes alveolar pressure equalizing with atmospheric pressure through the open airway. “Pulmonary Ventilation” describes rib-cage expansion by the external intercostals, the inspiration pressure gradient and the passive recoil that drives quiet expiration. “Respiratory Volumes and Capacities” distinguishes quiet tidal volume from the additional air that can be forcibly exhaled or remains after maximal expiration.

| Claim | Teaching content to approve |
| --- | --- |
| QB-01 | In quiet inspiration the diaphragm contracts and descends. The external intercostals help expand the chest cavity. Lung expansion reduces alveolar pressure relative to the airway opening and drives inward airflow. |
| QB-02 | At end inspiration the lungs are expanded. In this open-airway schematic, the alveolar and airway-opening pressures equalize as airflow reaches zero. The displayed frame captures the transition instant. |
| QB-03 | Quiet expiration follows relaxation of the inspiratory muscles and elastic recoil. Alveolar pressure rises above pressure at the opening and air moves outward. A forced expiration may recruit other muscles. |
| QB-04 | At end expiration lung volume remains above zero. The two pressures again equalize at the modeled transition. |
| QB-05 | The scope is quiet, unassisted breathing in a healthy adult with an open airway. The readout compares alveolar air pressure with pressure at the airway opening. It omits pleural pressure, gas inertia, airway closure, assisted breaths and forced maneuvers. The four poses and playback timing are instructional choices. In particular, holding a no-flow frame for comparison represents the transition instant. |

The three questions assess the mechanics that lower alveolar pressure, equal pressure at end inspiration, and quiet expiratory recoil. The first question now tests how diaphragm movement changes chest volume, and its explanation credits the external intercostals (v2). The second question explicitly assumes an open airway and distinguishes pressure equalization from persisting elastic recoil (v2). The expiratory recoil question retains its original wording (v1). Review QB-01–05 and the actual diagram motion, static sequence and all answer choices before attaching human credentials, decision evidence and expiry to this version. The lesson's existing introduction, process text, worked example and practice remain available through their current publication path.

Moving a text block with its ID preserves its placement. The original blocks had no media record or numeric identifier to migrate. Candidate video discovery can refer to the same stable ID. No video accompanies this review preview until eligible publication evidence exists.

The v1 implementation verification on 2026-12-03 used Chromium with Playwright against an isolated copy running Next.js 15.5.29 with synthetic local accounts. The guest lesson returned the original text and a stable anchor, and both guest and learner access to the editorial preview were denied. The administrator preview exercised keyboard phases, pause, resume, reset, all observed flow directions, answer-specific feedback, the JavaScript-disabled disclosure, reduced-motion CSS, and the print stylesheet. There was no horizontal overflow at 320, 390, 768, 844 landscape or 1440 CSS pixels. Axe WCAG A/AA returned zero violations in the scoped activity and the dark figure. The browser reported zero console errors and zero off-origin requests during the fixture. Browser results and a print artifact were saved with the 390/768/1440 screenshots. Safari, Firefox, actual device testing and human clinical review remain open.

The v2 recheck on 2026-12-03 started from `173c1ac`. The 20 focused Vitest tests passed, including the pressure relationships, revised recall versions and rejection of a simulated v1 approval for figure v2. Isolated Chromium 156.0.8078.79 repeated the browser checks and verified the open-airway guidance, transition-instant wording and updated answer feedback. The scoped figure and recall passed axe in light mode, and the dark figure also passed. Updated screenshots at 390/768/1440 CSS pixels, a print PDF and the browser result JSON are in the `quiet-breath-v2` evidence folder. The v2 text still awaits qualified review.

The SVG source SHA-256 is `5c744ee299598514768cab860d77c5a25f82f16c88fee92d59e19cd1ba6b8c2e`. The figure shell, cycle component and their styles total 12,635 source bytes. This count describes the authored files, and the build report tracks delivered route bytes. No package dependency was added for the figure.
