# Continuous ventilation model: engineering notes

`src/lib/ventilation/breath-engine.ts` is an experimental, non-UI mathematical foundation. It has not been clinically reviewed or validated and is not a patient-care simulator. The existing single-breath mechanics lesson remains unchanged.

## Model and scope

The passive linear single-compartment equation of motion is `Paw = V/C + R × flow`. Volume is measured relative to a hypothetical zero-airway-pressure equilibrium, not actual lung volume or functional residual capacity. Compliance includes the respiratory system; resistance is a lumped value. A constant PEEP corresponds to the idealized equilibrium `V = C × PEEP`. This simplified relationship does not model recruitment, nonlinear mechanics, patient effort, leak, valves or heterogeneous lung regions.

- Volume control: a time-triggered constant inspiratory flow delivers a specified volume during a fixed inspiratory interval. Inspiratory pressure is determined by the equation of motion.
- Pressure control: a time-triggered square pressure is applied instantly for a fixed inspiratory interval. Inspiratory volume and flow follow the analytical exponential solution. There is no rise time; if residual elastic pressure exceeds the target, this ideal pressure source allows reverse flow. Actual ventilators may behave differently.
- Both: expiration follows a passive exponential toward the selected PEEP equilibrium. Volume is retained between breaths; no inspiratory or expiratory hold, patient triggering, breath synchronization, supported spontaneous breathing, alarm, gas exchange, blood gas or hemodynamic model is implemented.

The engine uses exact segment solutions and splits advances at phase boundaries; display frame rate does not define the simulated physiology. Pausing is represented by not advancing time. An explicit settings restart starts a new mandatory breath while preserving modeled volume and clock time. This artificial restart must not be represented as a real device's mode transition. The API rejects invalid inputs and bounds work per call. State and clock caps protect against corrupted or runaway numerical data; they are not clinical limits.

## Mathematical checks and sources

Independent tests cover a 500 mL constant-flow example, a pressure-control exponential solution, repeated-breath steady states, control-setting changes, time partition invariance, phase boundaries, invalid values, and an hour of simulated operation. These establish limited software and mathematical verification, not clinical validation.

The equation of motion and limits of interpreting single-compartment respiratory mechanics are discussed in [Hess, _Respiratory Mechanics in Mechanically Ventilated Patients_, Respiratory Care 2014](https://doi.org/10.4187/respcare.03410). [Dexter and Clark, _Ventilator Graphics: Scalars, Loops, & Secondary Measures_, Respiratory Care 2020](https://pubmed.ncbi.nlm.nih.gov/32457168/) describes the relationship between mechanics and ventilator pressure, flow and volume traces. A qualified respiratory clinician and independent numerical reviewer must examine assumptions, fixtures and any future interface before clinical educational publication.
