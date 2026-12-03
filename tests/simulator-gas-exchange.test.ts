import { describe, expect, it } from "vitest";
import { bloodGasPresets } from "@/content/simulator/blood-gas";
import {
  advanceGasState,
  createGasState,
  estimateAlveolarVentilation,
  measureGasState,
} from "@/lib/simulator/gas-exchange";
import type { GasInputs } from "@/lib/simulator/gas-exchange";

const inputs: GasInputs = {
  alveolarVentilationLPerMinute: 4.315,
  carbonDioxideProductionMlPerMinute: 200,
  inspiredOxygenFraction: 0.21,
};
const initial = createGasState({ paCo2MmHg: 40, bicarbonateMmolL: 24 });

describe("fictional arterial gas model", () => {
  it("matches the steady-state CO₂ equation and the buffer and oxygen landmarks", () => {
    const after = advanceGasState(initial, inputs, 600);
    const observed = measureGasState(after, inputs);
    expect(after.elapsedSeconds).toBe(600);
    expect(after.bicarbonateMmolL).toBe(24);
    expect(after.paCo2MmHg).toBeCloseTo(40, 12);
    expect(observed.equilibriumPaCo2MmHg).toBeCloseTo(40);
    expect(observed.pH).toBeCloseTo(7.40103, 5);
    expect(observed.alveolarOxygenMmHg).toBe(99.73);
    expect(observed).not.toHaveProperty("paO2MmHg");
  });

  it("advances gradually toward a changed equilibrium, preserving bicarbonate", () => {
    const adjusted = { ...inputs, alveolarVentilationLPerMinute: 6 };
    const earlier = advanceGasState(initial, adjusted, 30);
    const later = advanceGasState(earlier, adjusted, 300);
    const equilibrium = measureGasState(initial, adjusted).equilibriumPaCo2MmHg;
    expect(equilibrium).toBeCloseTo(28.766667);
    expect(earlier.paCo2MmHg).toBeLessThan(40);
    expect(earlier.paCo2MmHg).toBeGreaterThan(later.paCo2MmHg);
    expect(later.paCo2MmHg).toBeGreaterThan(equilibrium!);
    expect(earlier.bicarbonateMmolL).toBe(later.bicarbonateMmolL);
    expect(measureGasState(later, adjusted).pH).toBeGreaterThan(
      measureGasState(initial, adjusted).pH,
    );
    expect(initial).toEqual({
      elapsedSeconds: 0,
      paCo2MmHg: 40,
      bicarbonateMmolL: 24,
    });
  });

  it("agrees between a single advance and repeated smaller steps", () => {
    const adjusted = { ...inputs, alveolarVentilationLPerMinute: 2.4 };
    const big = advanceGasState(initial, adjusted, 360);
    let small = initial;
    for (let i = 0; i < 720; i++) small = advanceGasState(small, adjusted, 0.5);
    expect(small.elapsedSeconds).toBe(big.elapsedSeconds);
    expect(small.paCo2MmHg).toBeCloseTo(big.paCo2MmHg, 12);
  });

  it("tracks differences in dead space at the same minute ventilation", () => {
    const lessDeadSpace = estimateAlveolarVentilation(500, 12, 100);
    const moreDeadSpace = estimateAlveolarVentilation(500, 12, 250);
    expect(lessDeadSpace).toBe(4.8);
    expect(moreDeadSpace).toBe(3);
    const better = advanceGasState(
      initial,
      { ...inputs, alveolarVentilationLPerMinute: lessDeadSpace },
      240,
    );
    const worse = advanceGasState(
      initial,
      { ...inputs, alveolarVentilationLPerMinute: moreDeadSpace },
      240,
    );
    expect(better.paCo2MmHg).toBeLessThan(worse.paCo2MmHg);
  });

  it("gives zero effective ventilation for apnea or non-clearing breaths", () => {
    expect(estimateAlveolarVentilation(500, 0, 200)).toBe(0);
    expect(estimateAlveolarVentilation(100, 12, 200)).toBe(0);
    const changed = { ...inputs, alveolarVentilationLPerMinute: 0 };
    const after = advanceGasState(initial, changed, 60);
    expect(after.paCo2MmHg).toBeCloseTo(40 + (0.863 * 200) / 24, 12);
    expect(measureGasState(after, changed)).toMatchObject({
      equilibriumPaCo2MmHg: null,
      alveolarOxygenMmHg: null,
    });
    const nearZero = advanceGasState(
      initial,
      { ...inputs, alveolarVentilationLPerMinute: 1e-16 },
      60,
    );
    expect(nearZero.paCo2MmHg).toBeCloseTo(after.paCo2MmHg, 12);
  });

  it("changes the alveolar oxygen estimate without changing the CO₂ response", () => {
    const changed = { ...inputs, inspiredOxygenFraction: 0.3 };
    expect(advanceGasState(initial, changed, 120)).toEqual(
      advanceGasState(initial, inputs, 120),
    );
    expect(measureGasState(initial, changed).alveolarOxygenMmHg).toBe(163.9);
    const highCO2 = createGasState({ paCo2MmHg: 130, bicarbonateMmolL: 40 });
    expect(measureGasState(highCO2, inputs).alveolarOxygenMmHg).toBeNull();
  });

  it("rejects incoherent or out-of-domain values without silently revising them", () => {
    expect(() =>
      createGasState({ paCo2MmHg: 60, bicarbonateMmolL: 26, pH: 7.4 }),
    ).toThrow(/imply pH 7.260/);
    expect(() =>
      createGasState({ paCo2MmHg: 60, bicarbonateMmolL: 26, pH: 7.26 }),
    ).not.toThrow();
    expect(() =>
      createGasState({ paCo2MmHg: 40, bicarbonateMmolL: NaN }),
    ).toThrow(RangeError);
    expect(() => estimateAlveolarVentilation(500, 12, -1)).toThrow(RangeError);
    expect(() => advanceGasState(initial, inputs, Infinity)).toThrow(
      RangeError,
    );
    expect(() =>
      measureGasState(initial, { ...inputs, inspiredOxygenFraction: 21 }),
    ).toThrow(RangeError);
    const extreme = {
      ...inputs,
      carbonDioxideProductionMlPerMinute: 500,
      alveolarVentilationLPerMinute: 0,
    };
    const edge = createGasState({ paCo2MmHg: 145, bicarbonateMmolL: 40 });
    expect(() => advanceGasState(edge, extreme, 600)).toThrow(RangeError);
    expect(edge).toEqual({
      elapsedSeconds: 0,
      paCo2MmHg: 145,
      bicarbonateMmolL: 40,
    });
  });

  it("keeps assigned starting samples coherent and answers unambiguous", () => {
    for (const preset of bloodGasPresets) {
      const state = createGasState(preset.gas);
      const observed = measureGasState(state, {
        carbonDioxideProductionMlPerMinute:
          preset.breathing.carbonDioxideProductionMlPerMinute,
        inspiredOxygenFraction: preset.breathing.inspiredOxygenFraction,
        alveolarVentilationLPerMinute: estimateAlveolarVentilation(
          preset.breathing.exhaledTidalVolumeMl,
          preset.breathing.ratePerMinute,
          preset.breathing.deadSpaceMl,
        ),
      });
      expect(observed.alveolarOxygenMmHg).toBeGreaterThan(
        preset.observedPaO2MmHg ?? 0,
      );
      expect(
        preset.check.choices.filter((choice) => choice.correct),
      ).toHaveLength(1);
    }
  });
});
