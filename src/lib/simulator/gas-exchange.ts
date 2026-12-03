import { arterialBufferPH, EDUCATIONAL_PH_TOLERANCE } from "@/lib/acid-base";
import { alveolarPo2 } from "@/lib/calculators";

// Adult synthetic teaching domain. These are model limits, not reference ranges.
export const gasLimits = {
  paCo2MmHg: [5, 150],
  bicarbonateMmolL: [1, 80],
  pH: [6.5, 7.9],
  alveolarVentilationLPerMinute: [0, 60],
  carbonDioxideProductionMlPerMinute: [50, 500],
  inspiredOxygenFraction: [0.21, 1],
  exhaledTidalVolumeMl: [0, 3000],
  ratePerMinute: [0, 120],
  deadSpaceMl: [0, 1500],
  maxStepSeconds: 600,
} as const;

/**
 * At steady state, PaCO2 ≈ 0.863 × VCO2 [mL/min, STPD] / VA [L/min, BTPS].
 * For a gradual response, use a single apparent storage factor S.
 * dPaCO2/d(min) = (0.863 × VCO2 − VA × PaCO2) / S.
 * S has units of L in this equation. It is not anatomical volume or a
 * patient-calibrated quantity. The selected constant gives an illustrative
 * time constant of 24 / 4.3 ≈ 5.6 simulated minutes at 4.3 L/min.
 */
export const modelCo2StorageL = 24;
const steadyStateFactor = 0.863;

export type GasState = {
  elapsedSeconds: number;
  paCo2MmHg: number;
  bicarbonateMmolL: number;
};

export type GasInputs = {
  alveolarVentilationLPerMinute: number;
  carbonDioxideProductionMlPerMinute: number;
  inspiredOxygenFraction: number;
};

export type GasSample = GasState & {
  pH: number;
  alveolarOxygenMmHg: number | null;
  equilibriumPaCo2MmHg: number | null;
  alveolarVentilationLPerMinute: number;
  inspiredOxygenFraction: number;
};

function within(
  value: number,
  range: readonly [number, number],
  label: string,
) {
  if (!Number.isFinite(value) || value < range[0] || value > range[1]) {
    throw new RangeError(
      `${label} must be between ${range[0]} and ${range[1]}.`,
    );
  }
}

function validateState(state: GasState) {
  if (!Number.isFinite(state.elapsedSeconds) || state.elapsedSeconds < 0) {
    throw new RangeError(
      "Elapsed simulated time must be finite and nonnegative.",
    );
  }
  within(state.paCo2MmHg, gasLimits.paCo2MmHg, "PaCO₂ in mm Hg");
  within(
    state.bicarbonateMmolL,
    gasLimits.bicarbonateMmolL,
    "Bicarbonate in mmol/L",
  );
  const pH = arterialBufferPH(state.paCo2MmHg, state.bicarbonateMmolL);
  within(pH, gasLimits.pH, "Calculated pH");
  return pH;
}

function validateInputs(inputs: GasInputs) {
  within(
    inputs.alveolarVentilationLPerMinute,
    gasLimits.alveolarVentilationLPerMinute,
    "Alveolar ventilation in L/min",
  );
  within(
    inputs.carbonDioxideProductionMlPerMinute,
    gasLimits.carbonDioxideProductionMlPerMinute,
    "CO₂ production in mL/min",
  );
  within(
    inputs.inspiredOxygenFraction,
    gasLimits.inspiredOxygenFraction,
    "Inspired oxygen fraction",
  );
}

export function createGasState({
  paCo2MmHg,
  bicarbonateMmolL,
  pH,
}: Pick<GasState, "paCo2MmHg" | "bicarbonateMmolL"> & {
  pH?: number;
}): GasState {
  const state = { elapsedSeconds: 0, paCo2MmHg, bicarbonateMmolL };
  const impliedPH = validateState(state);
  if (pH !== undefined) {
    within(pH, gasLimits.pH, "Starting pH");
    // Guard the decimal tolerance boundary against representational error.
    if (Math.abs(pH - impliedPH) - EDUCATIONAL_PH_TOLERANCE > 1e-12) {
      throw new RangeError(
        `The entered PaCO₂ and bicarbonate imply pH ${impliedPH.toFixed(3)}. Check the fictional inputs. They were kept as entered.`,
      );
    }
  }
  return state;
}

/** Effective fraction of a uniform breath after fixed physiological dead space. */
export function estimateAlveolarVentilation(
  exhaledTidalVolumeMl: number,
  ratePerMinute: number,
  deadSpaceMl: number,
): number {
  within(
    exhaledTidalVolumeMl,
    gasLimits.exhaledTidalVolumeMl,
    "Exhaled tidal volume in mL",
  );
  within(ratePerMinute, gasLimits.ratePerMinute, "Breaths per minute");
  within(deadSpaceMl, gasLimits.deadSpaceMl, "Dead space per breath in mL");
  return (
    (Math.max(0, exhaledTidalVolumeMl - deadSpaceMl) * ratePerMinute) / 1000
  );
}

export function advanceGasState(
  state: GasState,
  inputs: GasInputs,
  elapsedSeconds: number,
): GasState {
  validateState(state);
  validateInputs(inputs);
  within(
    elapsedSeconds,
    [0, gasLimits.maxStepSeconds],
    "Advance in simulated seconds",
  );
  const ventilation = inputs.alveolarVentilationLPerMinute;
  const production =
    steadyStateFactor * inputs.carbonDioxideProductionMlPerMinute;
  const scaledTime = elapsedSeconds / (60 * modelCo2StorageL);
  const exponent = ventilation * scaledTime;
  // Exact integration for fixed inputs. expm1 preserves very short advances,
  // and the limit at zero ventilation avoids dividing by VA or steady-state P.
  const integratedTime =
    exponent === 0
      ? scaledTime
      : scaledTime * (-Math.expm1(-exponent) / exponent);
  const next = {
    elapsedSeconds: state.elapsedSeconds + elapsedSeconds,
    paCo2MmHg:
      state.paCo2MmHg +
      (production - ventilation * state.paCo2MmHg) * integratedTime,
    bicarbonateMmolL: state.bicarbonateMmolL,
  };
  validateState(next);
  return next;
}

export function measureGasState(state: GasState, inputs: GasInputs): GasSample {
  const pH = validateState(state);
  validateInputs(inputs);
  const ventilation = inputs.alveolarVentilationLPerMinute;
  const steadyPaCo2 =
    (steadyStateFactor * inputs.carbonDioxideProductionMlPerMinute) /
    ventilation;
  // The simplified gas equation is a quasi-steady approximation. The
  // estimate is unavailable at zero alveolar ventilation or if nonpositive.
  const oxygenEstimate =
    ventilation === 0
      ? null
      : alveolarPo2({
          fiO2Fraction: inputs.inspiredOxygenFraction,
          paCO2: state.paCo2MmHg,
        });
  return {
    ...state,
    pH,
    alveolarOxygenMmHg: oxygenEstimate?.ok ? oxygenEstimate.value : null,
    equilibriumPaCo2MmHg:
      Number.isFinite(steadyPaCo2) &&
      steadyPaCo2 >= gasLimits.paCo2MmHg[0] &&
      steadyPaCo2 <= gasLimits.paCo2MmHg[1]
        ? steadyPaCo2
        : null,
    alveolarVentilationLPerMinute: ventilation,
    inspiredOxygenFraction: inputs.inspiredOxygenFraction,
  };
}
