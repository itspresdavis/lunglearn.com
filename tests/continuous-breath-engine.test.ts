import { describe, expect, it } from "vitest";
import {
  advanceBreath,
  initialBreathState,
  restartBreathWithSettings,
  sampleBreath,
  validateBreathSettings,
  type BreathSettings,
} from "@/lib/ventilation/breath-engine";

const volume: BreathSettings = {
  mode: "volume-control",
  tidalVolumeMl: 500,
  ratePerMinute: 12,
  inspiratoryTimeSeconds: 1,
  complianceMlPerCmH2O: 50,
  resistanceCmH2OPerLPerSecond: 10,
  peepCmH2O: 5,
};
const pressure: BreathSettings = {
  mode: "pressure-control",
  pressureAbovePeepCmH2O: 15,
  ratePerMinute: 12,
  inspiratoryTimeSeconds: 1,
  complianceMlPerCmH2O: 50,
  resistanceCmH2OPerLPerSecond: 10,
  peepCmH2O: 5,
};

describe("continuous passive single-compartment engine", () => {
  it("matches an independently worked volume-control example", () => {
    // V above zero-pressure equilibrium starts at C × PEEP = 0.25 L.
    // At 0.5 s: V = 0.25 + 0.25 = 0.50 L, flow = 0.5 L/s,
    // P = (0.50 / 0.05) + (10 × 0.5) = 15 cm H2O.
    const sample = sampleBreath(
      advanceBreath(initialBreathState(volume), volume, 0.5),
      volume,
    );
    expect(sample.volumeLiters).toBeCloseTo(0.5, 12);
    expect(sample.flowLitersPerSecond).toBeCloseTo(0.5, 12);
    expect(sample.airwayPressureCmH2O).toBeCloseTo(15, 12);
    // At the end of inspiration P immediately switches to PEEP, without a hold.
    const end = sampleBreath(
      advanceBreath(initialBreathState(volume), volume, 1),
      volume,
    );
    expect(end.volumeLiters).toBeCloseTo(0.75, 12);
    expect(end.airwayPressureCmH2O).toBe(5);
    expect(end.flowLitersPerSecond).toBeCloseTo(-1, 12);
    expect(end.phase).toBe("expiration");
  });

  it("matches a separately evaluated pressure-control exponential response", () => {
    // tau = R*C = 0.5 s; ΔV = C * ΔP * (1 - exp(-t/tau)).
    // At one second ΔV = 0.75 * (1 - exp(-2)) = 0.6484985375725405 L.
    const nearEnd = sampleBreath(
      advanceBreath(initialBreathState(pressure), pressure, 0.5),
      pressure,
    );
    expect(nearEnd.airwayPressureCmH2O).toBe(20);
    expect(nearEnd.volumeLiters).toBeCloseTo(0.7240904191214182, 12);
    expect(nearEnd.flowLitersPerSecond).toBeCloseTo(0.5518191617571635, 12);
    const end = advanceBreath(initialBreathState(pressure), pressure, 1);
    expect(end.volumeLiters).toBeCloseTo(0.8984985375725405, 12);
  });

  it("carries incomplete expiration into the next breath and converges to its independent steady state", () => {
    const fast: BreathSettings = {
      ...volume,
      ratePerMinute: 30,
      resistanceCmH2OPerLPerSecond: 20,
    };
    // Te = 1 s, tau = 1 s, r = exp(-1). Fixed residual above PEEP:
    // x = (x + 0.5)r, so x = 0.5 / (exp(1) - 1) = 0.2909883534 L.
    const first = advanceBreath(initialBreathState(fast), fast, 2);
    const second = advanceBreath(first, fast, 2);
    expect(first.volumeLiters - 0.25).toBeCloseTo(0.18393972058572117, 12);
    expect(second.volumeLiters).toBeGreaterThan(first.volumeLiters);
    const steady = advanceBreath(initialBreathState(fast), fast, 60);
    expect(steady.volumeLiters - 0.25).toBeCloseTo(0.2909883534346632, 12);
  });

  it("converges to the independent pressure-control repeated-breath solution", () => {
    const fast: BreathSettings = {
      ...pressure,
      ratePerMinute: 30,
      resistanceCmH2OPerLPerSecond: 20,
    };
    // Ti = Te = tau = 1 s. At each cycle x becomes
    // x*e^-2 + (0.75*(1-e^-1))*e^-1, with steady x = 0.75/(e+1).
    const steady = advanceBreath(initialBreathState(fast), fast, 60);
    expect(steady.volumeLiters - 0.25).toBeCloseTo(0.20170606602749636, 12);
  });

  it.each([volume, pressure])(
    "is independent of display sampling intervals ($mode)",
    (settings) => {
      const initial = initialBreathState(settings);
      const direct = advanceBreath(initial, settings, 13.7);
      let partitioned = initial;
      for (let i = 0; i < 137; i++)
        partitioned = advanceBreath(partitioned, settings, 0.1);
      expect(partitioned.timeSeconds).toBeCloseTo(direct.timeSeconds, 10);
      expect(partitioned.cycleElapsedSeconds).toBeCloseTo(
        direct.cycleElapsedSeconds,
        10,
      );
      expect(partitioned.volumeLiters).toBeCloseTo(direct.volumeLiters, 10);
    },
  );

  it("preserves model volume when settings, including PEEP, change at a new breath", () => {
    const before = advanceBreath(initialBreathState(volume), volume, 1.5);
    const next = { ...pressure, peepCmH2O: 10 };
    const restarted = restartBreathWithSettings(before, volume, next);
    expect(restarted.volumeLiters).toBe(before.volumeLiters);
    expect(restarted.timeSeconds).toBe(before.timeSeconds);
    expect(restarted.cycleElapsedSeconds).toBe(0);
    expect(sampleBreath(restarted, next).airwayPressureCmH2O).toBe(25);
  });

  it("keeps the paused state unchanged and remains finite during a long run", () => {
    let state = initialBreathState(volume);
    expect(advanceBreath(state, volume, 0)).toEqual(state);
    for (let i = 0; i < 60; i++) state = advanceBreath(state, volume, 60);
    expect(state.timeSeconds).toBe(3600);
    expect(state.cycleElapsedSeconds).toBe(0);
    expect(Number.isFinite(state.volumeLiters)).toBe(true);
    expect(state.volumeLiters).toBeGreaterThanOrEqual(0);
  });

  it("handles repeated non-integer cycle boundaries without losing phase or volume", () => {
    const awkward: BreathSettings = {
      ...volume,
      ratePerMinute: 13,
      inspiratoryTimeSeconds: 1.23,
    };
    let smallSteps = initialBreathState(awkward);
    for (let i = 0; i < 10_000; i++)
      smallSteps = advanceBreath(smallSteps, awkward, 0.0037);
    const direct = advanceBreath(initialBreathState(awkward), awkward, 37);
    expect(smallSteps.cycleElapsedSeconds).toBeCloseTo(
      direct.cycleElapsedSeconds,
      9,
    );
    expect(smallSteps.volumeLiters).toBeCloseTo(direct.volumeLiters, 9);
    expect(sampleBreath(smallSteps, awkward).phase).toBe(
      sampleBreath(direct, awkward).phase,
    );
  });

  it("switches phase at accumulated decimal boundaries without erasing meaningful nearby times", () => {
    let state = initialBreathState(pressure);
    for (let index = 0; index < 60; index++)
      state = advanceBreath(state, pressure, 0.1);
    const sample = sampleBreath(state, pressure);
    expect(sample.timeSeconds).toBeCloseTo(6, 11);
    expect(sample.cycleElapsedSeconds).toBe(1);
    expect(sample.phase).toBe("expiration");
    expect(sample.airwayPressureCmH2O).toBe(5);

    const initial = initialBreathState(pressure);
    const before = sampleBreath(
      advanceBreath(initial, pressure, 1 - 1e-8),
      pressure,
    );
    const after = sampleBreath(
      advanceBreath(initial, pressure, 1 + 1e-8),
      pressure,
    );
    expect(before.phase).toBe("inspiration");
    expect(before.airwayPressureCmH2O).toBe(20);
    expect(after.phase).toBe("expiration");
    expect(after.airwayPressureCmH2O).toBe(5);
    expect(after.volumeLiters).toBeCloseTo(before.volumeLiters, 7);
  });

  it("rejects nonfinite, out-of-range, unknown mode and impossible timing inputs", () => {
    for (const bad of [NaN, Infinity, -1, 101]) {
      expect(
        validateBreathSettings({ ...volume, complianceMlPerCmH2O: bad }).length,
      ).toBeGreaterThan(0);
    }
    expect(
      validateBreathSettings({ ...volume, mode: "unknown" } as never),
    ).not.toHaveLength(0);
    expect(
      validateBreathSettings({
        ...volume,
        ratePerMinute: 40,
        inspiratoryTimeSeconds: 1.5,
      }),
    ).not.toHaveLength(0);
    const state = initialBreathState(volume);
    for (const bad of [NaN, -1, 61, Infinity])
      expect(() => advanceBreath(state, volume, bad)).toThrow(RangeError);
    expect(() => sampleBreath({ ...state, volumeLiters: NaN }, volume)).toThrow(
      RangeError,
    );
    expect(() =>
      sampleBreath({ ...state, volumeLiters: 1e308 }, volume),
    ).toThrow(RangeError);
    expect(() =>
      sampleBreath({ ...state, cycleElapsedSeconds: 5 }, volume),
    ).toThrow(RangeError);
    expect(() =>
      advanceBreath({ ...state, timeSeconds: 1e9 }, volume, 1),
    ).toThrow(RangeError);
    expect(() =>
      advanceBreath({ ...state, volumeLiters: 100 }, volume, 1),
    ).toThrow(RangeError);
  });

  it("changes modeled response to compliance and resistance in the expected direction", () => {
    const lowCompliance = { ...pressure, complianceMlPerCmH2O: 25 };
    const highResistance = { ...pressure, resistanceCmH2OPerLPerSecond: 20 };
    const inspired = (settings: BreathSettings) =>
      advanceBreath(initialBreathState(settings), settings, 1).volumeLiters -
      initialBreathState(settings).volumeLiters;
    expect(inspired(lowCompliance)).toBeLessThan(inspired(pressure));
    expect(inspired(highResistance)).toBeLessThan(inspired(pressure));
  });
});
