import {
  advanceGasState,
  createGasState,
  measureGasState,
  type GasInputs,
  type GasSample,
  type GasState,
} from "@/lib/simulator/gas-exchange";
import type { CompletedVentilationBreath } from "@/lib/simulator/mechanics";

export const workstationGasAssumptions = {
  deadSpaceMl: 150,
  carbonDioxideProductionMlPerMinute: 200,
  inspiredOxygenFraction: 0.21,
  baselinePaCo2MmHg: 40,
  baselineBicarbonateMmolL: 24,
};

type WorkstationGasState = {
  timeSeconds: number;
  lastBreathId: number;
  state: GasState;
  sample: GasSample | null;
  issue: string | null;
};

export function startWorkstationGas(): WorkstationGasState {
  return {
    timeSeconds: 0,
    lastBreathId: 0,
    state: createGasState({
      paCo2MmHg: workstationGasAssumptions.baselinePaCo2MmHg,
      bicarbonateMmolL: workstationGasAssumptions.baselineBicarbonateMmolL,
    }),
    sample: null,
    issue: null,
  };
}

/** Use full breath intervals, with dead space removed separately per breath. */
export function estimateObservedAlveolarVentilation(
  breaths: readonly CompletedVentilationBreath[],
): number | null {
  const first = breaths[0];
  const last = breaths.at(-1);
  if (!first || !last) return null;
  const duration = last.endSeconds - first.startSeconds;
  if (duration <= 0) return null;
  const effectiveLiters =
    breaths.reduce(
      (volume, { exhaledTidalVolumeMl }) =>
        volume +
        Math.max(
          0,
          exhaledTidalVolumeMl - workstationGasAssumptions.deadSpaceMl,
        ),
      0,
    ) / 1000;
  return (effectiveLiters * 60) / duration;
}

/**
 * Advance once for each completed interval. Processing the same records in
 * different frame batches gives identical blood gases for that breath.
 */
export function trackWorkstationGas(
  previous: WorkstationGasState,
  breaths: readonly CompletedVentilationBreath[],
): WorkstationGasState {
  if (previous.issue) return previous;
  const newest = breaths.at(-1);
  if (!newest)
    return previous.sample ? { ...previous, sample: null } : previous;
  if (newest.id <= previous.lastBreathId) return previous;
  const observed = estimateObservedAlveolarVentilation(breaths);
  if (observed === null) return previous;
  const inputs: GasInputs = {
    alveolarVentilationLPerMinute: observed,
    carbonDioxideProductionMlPerMinute:
      workstationGasAssumptions.carbonDioxideProductionMlPerMinute,
    inspiredOxygenFraction: workstationGasAssumptions.inspiredOxygenFraction,
  };
  try {
    let state = previous.state;
    let lastBreathId = previous.lastBreathId;
    for (const breath of breaths) {
      if (breath.id <= lastBreathId) continue;
      if (breath.id !== lastBreathId + 1)
        throw new RangeError("The complete breath history is unavailable.");
      const ventilation = estimateObservedAlveolarVentilation([breath]);
      if (ventilation === null)
        throw new RangeError("A completed breath has no usable duration.");
      state = advanceGasState(
        state,
        { ...inputs, alveolarVentilationLPerMinute: ventilation },
        breath.endSeconds - breath.startSeconds,
      );
      lastBreathId = breath.id;
    }
    return {
      state,
      timeSeconds: newest.endSeconds,
      lastBreathId,
      sample: measureGasState(state, inputs),
      issue: null,
    };
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return {
      ...previous,
      sample: null,
      issue: error.message,
    };
  }
}
