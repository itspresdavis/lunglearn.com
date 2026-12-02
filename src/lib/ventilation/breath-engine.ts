/**
 * Deterministic, passive, linear one-compartment teaching model.
 *
 * P_aw = V / C + R * flow. Volume is in liters above the model's hypothetical
 * zero-airway-pressure equilibrium, not absolute lung volume or FRC. The model
 * assumes a linear respiratory system, no effort, no leak and ideal square
 * control signals; pressure control has an instantaneous pressure rise. It is
 * not a model of a particular ventilator or a patient-care prediction.
 * The ideal pressure source permits reverse flow if residual elastic pressure
 * exceeds inspiratory pressure. Real valves and flow limits are not modeled.
 *
 * Segment solutions are analytical, rather than tied to rendering frequency.
 * Reference: Hess, Respiratory Care 2014, doi:10.4187/respcare.03410.
 */
export type CommonBreathSettings = {
  ratePerMinute: number;
  inspiratoryTimeSeconds: number;
  complianceMlPerCmH2O: number;
  resistanceCmH2OPerLPerSecond: number;
  peepCmH2O: number;
};

export type BreathSettings = CommonBreathSettings &
  (
    | { mode: "volume-control"; tidalVolumeMl: number }
    | { mode: "pressure-control"; pressureAbovePeepCmH2O: number }
  );

export type BreathState = {
  timeSeconds: number;
  cycleElapsedSeconds: number;
  volumeLiters: number;
};

export type BreathSample = BreathState & {
  phase: "inspiration" | "expiration";
  flowLitersPerSecond: number;
  airwayPressureCmH2O: number;
};

// Numerical guards for corrupt or runaway synthetic state, not clinical limits.
const MAX_VOLUME_LITERS = 100;
const MAX_TIME_SECONDS = 1_000_000_000;

/** Bounded synthetic ranges prevent singularities and unbounded simulation work. */
export function validateBreathSettings(settings: BreathSettings): string[] {
  const issues: string[] = [];
  const range = (value: number, min: number, max: number, label: string) => {
    if (!Number.isFinite(value) || value < min || value > max)
      issues.push(`${label} must be between ${min} and ${max}.`);
  };
  range(settings.ratePerMinute, 5, 40, "Rate (breaths/min)");
  range(settings.inspiratoryTimeSeconds, 0.1, 2.5, "Inspiratory time (s)");
  range(settings.complianceMlPerCmH2O, 10, 100, "Compliance (mL/cm H₂O)");
  range(
    settings.resistanceCmH2OPerLPerSecond,
    2,
    40,
    "Resistance (cm H₂O/(L/s))",
  );
  range(settings.peepCmH2O, 0, 20, "PEEP (cm H₂O)");
  if (settings.mode === "volume-control") {
    range(settings.tidalVolumeMl, 100, 1000, "Delivered volume (mL)");
  } else if (settings.mode === "pressure-control") {
    range(
      settings.pressureAbovePeepCmH2O,
      1,
      40,
      "Inspiratory pressure above PEEP (cm H₂O)",
    );
  } else {
    issues.push("Choose a supported control strategy.");
  }
  if (
    Number.isFinite(settings.ratePerMinute) &&
    settings.ratePerMinute > 0 &&
    Number.isFinite(settings.inspiratoryTimeSeconds) &&
    settings.inspiratoryTimeSeconds >= 60 / settings.ratePerMinute
  ) {
    issues.push("Inspiratory time must leave time for expiration.");
  }
  return issues;
}

function requireSettings(settings: BreathSettings): void {
  const issues = validateBreathSettings(settings);
  if (issues.length) throw new RangeError(issues.join(" "));
}

function requireState(state: BreathState, settings: BreathSettings): void {
  const cycle = 60 / settings.ratePerMinute;
  if (
    !Number.isFinite(state.timeSeconds) ||
    state.timeSeconds < 0 ||
    state.timeSeconds > MAX_TIME_SECONDS ||
    !Number.isFinite(state.cycleElapsedSeconds) ||
    state.cycleElapsedSeconds < 0 ||
    state.cycleElapsedSeconds >= cycle ||
    !Number.isFinite(state.volumeLiters) ||
    state.volumeLiters < 0 ||
    state.volumeLiters > MAX_VOLUME_LITERS
  )
    throw new RangeError("Invalid breath state.");
}

/** Initial state is in equilibrium at the selected PEEP, before inspiration. */
export function initialBreathState(settings: BreathSettings): BreathState {
  requireSettings(settings);
  return {
    timeSeconds: 0,
    cycleElapsedSeconds: 0,
    volumeLiters: (settings.complianceMlPerCmH2O / 1000) * settings.peepCmH2O,
  };
}

/**
 * Apply new settings at a new mandatory-breath boundary. Absolute model volume
 * and time remain continuous, including when PEEP or compliance changes.
 * This explicit restart is not a representation of a real mode transition.
 */
export function restartBreathWithSettings(
  state: BreathState,
  previousSettings: BreathSettings,
  nextSettings: BreathSettings,
): BreathState {
  requireSettings(previousSettings);
  requireState(state, previousSettings);
  requireSettings(nextSettings);
  return { ...state, cycleElapsedSeconds: 0 };
}

export function sampleBreath(
  state: BreathState,
  settings: BreathSettings,
): BreathSample {
  requireSettings(settings);
  requireState(state, settings);
  const compliance = settings.complianceMlPerCmH2O / 1000;
  const inspiratory =
    state.cycleElapsedSeconds < settings.inspiratoryTimeSeconds;
  let flow: number;
  let pressure: number;
  if (inspiratory && settings.mode === "volume-control") {
    flow = settings.tidalVolumeMl / 1000 / settings.inspiratoryTimeSeconds;
    pressure =
      state.volumeLiters / compliance +
      settings.resistanceCmH2OPerLPerSecond * flow;
  } else {
    pressure =
      settings.peepCmH2O +
      (inspiratory && settings.mode === "pressure-control"
        ? settings.pressureAbovePeepCmH2O
        : 0);
    flow =
      (pressure - state.volumeLiters / compliance) /
      settings.resistanceCmH2OPerLPerSecond;
  }
  return {
    ...state,
    phase: inspiratory ? "inspiration" : "expiration",
    flowLitersPerSecond: flow,
    airwayPressureCmH2O: pressure,
  };
}

/**
 * Advance by at most 60 seconds, splitting exactly at every phase boundary.
 * Volume and time remain continuous while flow and airway pressure may jump
 * at an idealized control switch. No inspiratory or expiratory hold is modeled.
 */
export function advanceBreath(
  initial: BreathState,
  settings: BreathSettings,
  seconds: number,
): BreathState {
  requireSettings(settings);
  requireState(initial, settings);
  if (!Number.isFinite(seconds) || seconds < 0 || seconds > 60)
    throw new RangeError("Advance must be between 0 and 60 seconds.");
  if (initial.timeSeconds + seconds > MAX_TIME_SECONDS)
    throw new RangeError("Simulation time exceeds the supported range.");
  const cycle = 60 / settings.ratePerMinute;
  // A few floating-point ulps around a phase boundary must not add a whole
  // display interval to inspiration or expiration. This tolerance is many
  // orders of magnitude shorter than any meaningful modeled interval.
  const boundaryEpsilon = 1e-12 * Math.max(1, cycle);
  const compliance = settings.complianceMlPerCmH2O / 1000;
  const tau = settings.resistanceCmH2OPerLPerSecond * compliance;
  let remaining = seconds;
  let elapsed = initial.cycleElapsedSeconds;
  let volume = initial.volumeLiters;
  while (remaining > 0) {
    const inspiratory = elapsed < settings.inspiratoryTimeSeconds;
    const boundary = inspiratory ? settings.inspiratoryTimeSeconds : cycle;
    const timeToBoundary = boundary - elapsed;
    const duration = Math.min(remaining, timeToBoundary);
    if (inspiratory && settings.mode === "volume-control") {
      volume +=
        (settings.tidalVolumeMl / 1000 / settings.inspiratoryTimeSeconds) *
        duration;
    } else {
      const pressure =
        settings.peepCmH2O +
        (inspiratory && settings.mode === "pressure-control"
          ? settings.pressureAbovePeepCmH2O
          : 0);
      const equilibrium = compliance * pressure;
      volume = equilibrium + (volume - equilibrium) * Math.exp(-duration / tau);
    }
    if (!Number.isFinite(volume) || volume < 0 || volume > MAX_VOLUME_LITERS)
      throw new RangeError("Simulation volume exceeds the supported range.");
    remaining -= duration;
    elapsed += duration;
    if (
      duration === timeToBoundary ||
      Math.abs(boundary - elapsed) <= boundaryEpsilon
    ) {
      elapsed = inspiratory ? settings.inspiratoryTimeSeconds : 0;
    }
  }
  return {
    timeSeconds: initial.timeSeconds + seconds,
    cycleElapsedSeconds: elapsed,
    volumeLiters: volume,
  };
}
