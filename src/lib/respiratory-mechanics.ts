/** Passive linear one-compartment teaching model. See ventilation-lab sources.
 * Volumes are above the equilibrium volume at the selected PEEP, not total lung
 * volume. Single-breath calculations start at equilibrium. Consecutive breaths
 * carry the calculated residual into the next constant-flow inspiration.
 */
export type MechanicsParameters = {
  tidalVolumeMl: number;
  ratePerMinute: number;
  inspiratoryTimeSeconds: number;
  complianceMlPerCmH2O: number;
  resistanceCmH2OPerLPerSecond: number;
  peepCmH2O: number;
};
export type MechanicsParameter = keyof MechanicsParameters;
export const mechanicsControls = [
  {
    key: "tidalVolumeMl",
    label: "Tidal volume",
    unit: "mL",
    min: 100,
    max: 1000,
    step: 50,
  },
  {
    key: "ratePerMinute",
    label: "Breath rate",
    unit: "/min",
    min: 5,
    max: 40,
    step: 1,
  },
  {
    key: "inspiratoryTimeSeconds",
    label: "Inspiratory time",
    unit: "s",
    min: 0.4,
    max: 2.5,
    step: 0.1,
  },
  {
    key: "complianceMlPerCmH2O",
    label: "Compliance",
    unit: "mL/cm H₂O",
    min: 10,
    max: 100,
    step: 5,
  },
  {
    key: "resistanceCmH2OPerLPerSecond",
    label: "Resistance",
    unit: "cm H₂O/(L/s)",
    min: 2,
    max: 40,
    step: 1,
  },
  { key: "peepCmH2O", label: "PEEP", unit: "cm H₂O", min: 0, max: 20, step: 1 },
] as const satisfies readonly {
  key: MechanicsParameter;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}[];

export const defaultMechanics: MechanicsParameters = {
  tidalVolumeMl: 500,
  ratePerMinute: 12,
  inspiratoryTimeSeconds: 1,
  complianceMlPerCmH2O: 50,
  resistanceCmH2OPerLPerSecond: 10,
  peepCmH2O: 5,
};
export type MechanicsIssue = { field: MechanicsParameter; message: string };
export type MechanicsMetrics = {
  cycleSeconds: number;
  expiratoryTimeSeconds: number;
  inspiratoryFlowLPerSecond: number;
  inspiratoryFlowLPerMinute: number;
  elasticPressureCmH2O: number;
  resistivePressureCmH2O: number;
  peakPressureCmH2O: number;
  heldVolumePressureCmH2O: number;
  timeConstantSeconds: number;
  remainingVolumeMl: number;
  remainingVolumePercent: number;
  endExpiratoryFlowLPerMinute: number;
};
export type MechanicsPoint = {
  timeSeconds: number;
  phase: "inspiration" | "expiration";
  pressureCmH2O: number;
  flowLPerMinute: number;
  volumeMl: number;
};
type CalculatedBreath = {
  ok: true;
  parameters: MechanicsParameters;
  metrics: MechanicsMetrics;
  points: MechanicsPoint[];
};
export type MechanicsResult =
  { ok: false; issues: MechanicsIssue[] } | CalculatedBreath;

export function validateMechanics(
  input: MechanicsParameters,
): MechanicsIssue[] {
  const issues: MechanicsIssue[] = [];
  for (const control of mechanicsControls) {
    const value = input[control.key];
    if (!Number.isFinite(value) || value < control.min || value > control.max) {
      issues.push({
        field: control.key,
        message: `Enter ${control.label.toLowerCase()} between ${control.min} and ${control.max} ${control.unit}.`,
      });
    }
  }
  if (
    !issues.some(
      ({ field }) =>
        field === "ratePerMinute" || field === "inspiratoryTimeSeconds",
    ) &&
    input.inspiratoryTimeSeconds >= 60 / input.ratePerMinute
  ) {
    issues.push({
      field: "inspiratoryTimeSeconds",
      message:
        "Inspiratory time must be shorter than the full breath cycle (60 ÷ breath rate), leaving time for expiration.",
    });
  }
  return issues;
}

/** No interpolation or physiological state is taken from chart pixels. */
export function calculateMechanics(
  input: MechanicsParameters,
): MechanicsResult {
  const issues = validateMechanics(input);
  return issues.length ? { ok: false, issues } : calculateBreath(input, 0);
}

export function calculateConsecutiveMechanics(
  input: MechanicsParameters,
  breathCount: number,
): CalculatedBreath[] {
  if (validateMechanics(input).length) {
    throw new RangeError("Consecutive breaths require valid model inputs.");
  }
  if (!Number.isInteger(breathCount) || breathCount < 1 || breathCount > 120) {
    throw new RangeError("Choose a whole number of breaths from 1 to 120.");
  }

  const breaths: CalculatedBreath[] = [];
  let remainingVolumeMl = 0;
  for (let breath = 0; breath < breathCount; breath++) {
    const result = calculateBreath(input, remainingVolumeMl);
    breaths.push(result);
    remainingVolumeMl = result.metrics.remainingVolumeMl;
  }
  return breaths;
}

function calculateBreath(
  input: MechanicsParameters,
  startingVolumeMl: number,
): CalculatedBreath {
  const deliveredVolumeLiters = input.tidalVolumeMl / 1000;
  const startingVolumeLiters = startingVolumeMl / 1000;
  const endInspiratoryVolumeLiters =
    startingVolumeLiters + deliveredVolumeLiters;
  const complianceLiters = input.complianceMlPerCmH2O / 1000;
  const cycleSeconds = 60 / input.ratePerMinute;
  const expiratoryTimeSeconds = cycleSeconds - input.inspiratoryTimeSeconds;
  const flow = deliveredVolumeLiters / input.inspiratoryTimeSeconds;
  const elasticPressureCmH2O = endInspiratoryVolumeLiters / complianceLiters;
  const resistivePressureCmH2O = input.resistanceCmH2OPerLPerSecond * flow;
  const timeConstantSeconds =
    input.resistanceCmH2OPerLPerSecond * complianceLiters;
  const remainingFraction = Math.exp(
    -expiratoryTimeSeconds / timeConstantSeconds,
  );
  const metrics: MechanicsMetrics = {
    cycleSeconds,
    expiratoryTimeSeconds,
    inspiratoryFlowLPerSecond: flow,
    inspiratoryFlowLPerMinute: flow * 60,
    elasticPressureCmH2O,
    resistivePressureCmH2O,
    peakPressureCmH2O:
      input.peepCmH2O + elasticPressureCmH2O + resistivePressureCmH2O,
    heldVolumePressureCmH2O: input.peepCmH2O + elasticPressureCmH2O,
    timeConstantSeconds,
    remainingVolumeMl:
      (startingVolumeMl + input.tidalVolumeMl) * remainingFraction,
    remainingVolumePercent: remainingFraction * 100,
    endExpiratoryFlowLPerMinute:
      -(endInspiratoryVolumeLiters / timeConstantSeconds) *
      remainingFraction *
      60,
  };
  const points: MechanicsPoint[] = [];
  // Include both sides of the idealized flow switch at the same time. There is
  // no inspiratory hold. The hypothetical held-volume pressure is a metric only.
  for (let index = 0; index <= 80; index++) {
    const timeSeconds = (input.inspiratoryTimeSeconds * index) / 80;
    const volume = startingVolumeLiters + flow * timeSeconds;
    points.push({
      timeSeconds,
      phase: "inspiration",
      pressureCmH2O:
        input.peepCmH2O + volume / complianceLiters + resistivePressureCmH2O,
      flowLPerMinute: flow * 60,
      volumeMl: volume * 1000,
    });
  }
  for (let index = 0; index <= 120; index++) {
    const elapsed = (expiratoryTimeSeconds * index) / 120;
    const volume =
      endInspiratoryVolumeLiters * Math.exp(-elapsed / timeConstantSeconds);
    points.push({
      timeSeconds: input.inspiratoryTimeSeconds + elapsed,
      phase: "expiration",
      pressureCmH2O: input.peepCmH2O,
      flowLPerMinute: -(volume / timeConstantSeconds) * 60,
      volumeMl: volume * 1000,
    });
  }
  return { ok: true, parameters: { ...input }, metrics, points };
}
