# Respiratory simulator review candidate

December 3, 2026

This candidate builds on the integrated launch audit at `cae4e4a`.
The upstream `main` branch was re-fetched at `1379d254dc2566bbf7f544ca7cba5e196829edf3`.
The starting candidate passed 824 tests in 82 files. Its [platform audit](PRODUCTION_READINESS.md)
records prior production builds, browser checks, and the whole-tree inventory.
A read of the live feature endpoint on December 3 again returned accounts disabled.

## What to try

1. Open **Simulator → Ventilator workstation**. Select Baseline mechanics and
   start the run. Wait for a complete interval, then pause and pin the readings.
2. Compare higher resistance and lower compliance scenarios. Check the peaks,
   passive pause pressure and exhaled volume. Use the cursor or numerical
   readings to explain the difference.
3. Try pressure support with simulated effort. Compare its flow cycling with
   pressure assist-control and watch what CPAP does during a passive run.
4. Take a fictional blood gas sample after completed breaths. Change the
   breathing pattern and sample again after simulated time passes. Use the
   [standalone blood gas lab](../../src/app/simulator/blood-gas/page.tsx)
   to compare responses over longer intervals and to interpret starting samples.
5. Read the [pressure-pattern lesson review](VENTILATION_PRESSURE_LESSON_REVIEW.md).
   Follow the practice link into the workstation and return to the lesson's
   practice section from the workbench.

The workstation is free without an account. Save and restore applies to one
configuration in the current browser. The run starts from that configuration
with a new clock. Workstation sampling and alarm history stay in memory.
Browser storage failures leave simulation usable. Existing lessons, the
introductory mechanics and ABG labs, and the authored case library retain their URLs.

## Model and monitoring

- The [mechanics engine](../../src/lib/simulator/mechanics.ts) uses a linear
  adult lung and chest wall in series. Airway pressure plus modeled inspiratory
  muscle pressure balances recoil and resistance times flow. Volume is above
  zero-airway-pressure, zero-muscle-pressure equilibrium. Inspired flow is
  positive. Pressures use cm H₂O, volume uses liters internally and flow is in
  L/s internally. The interface commonly reports mL and L/min.
- The engine uses 5 ms steps and an exact exponential update for the linear
  resistance–compliance term with midpoint pressure drive. The generic
  controllers cover constant-flow volume assist-control with an optional pause,
  rise-time and time-cycled pressure assist-control, patient-triggered pressure
  support with flow cycling and timed backup, and spontaneous CPAP.
  Changing settings keeps the existing lung volume. A mathematical excursion
  beyond the supported volume domain ends the run with a visible error.
- Breath records require a completed onset-to-onset interval. Pause pressure
  requires a valid simulated passive zero-flow pause. Intrinsic and total PEEP
  are passive estimates under explicit model conditions. No equipment profile
  emulates a device. The equipment pages identify the manual scope and region.
  Breathing rates and minute ventilation use the same completed intervals for
  their measurements and elapsed time.
- Workstation gas sampling uses exhaled volume minus a fixed teaching dead
  space for each observed breath. It starts with fictional PaCO₂ of 40 mm Hg,
  HCO₃⁻ of 24 mmol/L, dead space of 150 mL and CO₂ production of 200 mL/min.
  The [gas engine](../../src/lib/simulator/gas-exchange.ts) integrates an
  illustrative CO₂ storage model and calculates pH with the arterial buffer
  relationship. The apparent storage factor sets the illustrative response
  speed. It cannot establish a clinical reassessment interval. Arterial oxygen,
  shunt, recruitment and renal compensation are outside this implementation.
- Threshold events in the workstation are educational signals. Acknowledgment
  does not clear a condition. The workstation observes pressure-limit
  episodes, low exhaled volume and absent detected patient triggering in
  pressure support. It does not model circuit disconnects, leaks or sensor
  faults. Alarm sound is not part of this version.
- Charts and lung motion use the same simulation state. The running browser
  bounds sample and event history, caps elapsed work per frame and pauses on
  backgrounding. The workstation uses no WebGL or server-side simulation.
  The basic 2D lung shows a single compartment, so regional ventilation and
  anatomical geometry cannot be inferred from it.
- Core analytical cases and the independent seeded replay matrix exercise
  control behavior, RC behavior, air trapping, retained volume after PEEP
  changes, pressure-limit behavior, complete-breath accounting and deterministic
  replay. The underlying papers support physiological relationships. Neither
  the sources nor automated tests validate a clinical use.

## Master prompt coverage

| Area | Candidate | Further work |
| --- | --- | --- |
| Free learning and discovery | Guest routes, main navigation, site search, audience and lesson links | Monitored correction intake and public rollout |
| Ventilator and virtual lung | Four generic modes, single adult compartment, original 2D schematic, pressure/flow/volume time curves and loops, measurements, comparisons and local configuration | SIMV, adaptive control, NIV, APRV, additional breath families, regional and age-specific models |
| Blood-gas simulation | Coupled sampling and separate timed synthetic experiments, consistency validation, estimated alveolar oxygen within scope | Arterial oxygenation, shunt and V/Q models, metabolic and renal dynamics, validated age-specific models |
| Scenarios and assessment | Authored adult mechanics presets and reasoned waveform activities | Equipment and circuit failures, comprehensive asynchrony, multi-step assessments and validated specialty cases |
| Ventilator cross-reference | Searchable taxonomy and selected official equipment profiles | Wider verified equipment coverage and device-specific educational controls |
| Personal learning and instructors | Existing guest reading and anatomy progress, local ventilator configuration, existing private classroom foundations | Simulator progress and assignments across devices, instructor controls, authenticated reporting and access validation |
| Academy and exam prep | One complete new lesson with model-linked practice. NBRC transition wording reconciles the discrepancy visible on two issuer pages. | Broader course sequence, more original questions and reviewed mock exams |
| Production scale | Static guest discovery and local compute are compatible with the existing capacity design | Hosted load, real-user performance, verified quotas, data isolation, restore and on-call response |

## Release and review

The six simulator modules and the pressure-pattern lesson enter the protected
editorial queue. The review assignment is **P. Davis, RRT**. Credential
verification and sign-off for these exact versions remain pending. Preview
clinical content shows its status and stays out of the public sitemap.
The authenticated Cloud preview is for owner review. The live site also
requires functional correction intake and confirmation of deployed source and
recovery as documented in the [platform audit](PRODUCTION_READINESS.md).
The [capacity model](../capacity-plan.md) treats 100,000 monthly active users
as a planning target. This work does not certify that capacity.

Run `npm run verify` in Node 22. See [TESTING](../../TESTING.md) for the
production build and browser smoke requirements.
