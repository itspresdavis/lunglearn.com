import { describe, expect, it } from "vitest";
import {
  createVentilationEngine,
  defaultLungParameters,
  defaultVentilatorSettings,
  mechanicsStepSeconds,
  validateLungParameters,
  validateVentilatorSettings,
  type VentilationSample,
} from "@/lib/simulator/mechanics";

function advance(
  engine: ReturnType<typeof createVentilationEngine>,
  seconds: number,
) {
  const samples: VentilationSample[] = [];
  for (let i = 0; i < Math.round(seconds / mechanicsStepSeconds); i++) {
    samples.push(engine.step());
  }
  return samples;
}

const effort = {
  ...defaultLungParameters,
  effortCmH2O: 7,
  spontaneousRatePerMinute: 16,
};

describe("adult ventilation mechanics", () => {
  it("matches the unit-consistent analytic VC breath and passive expiratory decay", () => {
    const engine = createVentilationEngine();
    const inspiration = advance(engine, 1).at(-1)!;
    expect(inspiration.volumeMl).toBeCloseTo(750, 8);
    expect(inspiration.flowLPerMinute).toBeCloseTo(30, 8);
    expect(inspiration.pressureCmH2O).toBeCloseTo(20, 8);
    const hold = advance(engine, 0.3);
    expect(
      hold.every(
        (sample) => sample.phase === "hold" && sample.flowLPerMinute === 0,
      ),
    ).toBe(true);
    expect(hold.at(-1)!.pressureCmH2O).toBeCloseTo(15, 8);
    const expiration = advance(engine, 1).at(-1)!;
    const residualVolume = 500 * Math.exp(-1 / 0.6);
    expect(expiration.volumeMl).toBeCloseTo(250 + residualVolume, 8);
    expect(expiration.pressureCmH2O).toBe(5);
    expect(expiration.flowLPerMinute).toBeCloseTo(-residualVolume / 10, 8);
    expect(engine.measurements().plateauPressureCmH2O).toBeNull();
    advance(engine, 2.705);
    const measured = engine.measurements();
    expect(measured.totalComplianceMlPerCmH2O).toBe(50);
    expect(measured.inspiredTidalVolumeMl).toBeCloseTo(500, 8);
    expect(measured.exhaledTidalVolumeMl).toBeCloseTo(
      500 * (1 - Math.exp(-3.7 / 0.6)),
      8,
    );
    expect(measured.plateauPressureCmH2O).toBeCloseTo(15, 8);
    expect(measured.meanPressureCmH2O).toBeCloseTo((15 * 1.3 + 5 * 3.7) / 5, 8);
    expect(measured.drivingPressureCmH2O).toBeCloseTo(10, 8);
    const remainingVolume = 500 * Math.exp(-3.7 / 0.6);
    expect(measured.endExpiratoryVolumeMl).toBeCloseTo(
      250 + remainingVolume,
      8,
    );
    expect(measured.totalPeepCmH2O).toBeCloseTo(5 + remainingVolume / 50, 8);
    expect(measured.intrinsicPeepCmH2O).toBeCloseTo(remainingVolume / 50, 8);
  });

  it("measures rates and exhaled minute ventilation across matching completed intervals", () => {
    const engine = createVentilationEngine();
    advance(engine, 65.005);
    for (let second = 0; second < 5; second++) {
      const measured = engine.measurements();
      expect(measured.ratePerMinute).toBeCloseTo(12, 8);
      expect(measured.mandatoryRatePerMinute).toBeCloseTo(12, 8);
      expect(measured.spontaneousRatePerMinute).toBe(0);
      expect(measured.minuteVentilationLPerMinute).toBeCloseTo(6, 8);
      advance(engine, 1);
    }

    engine.applySettings({ ...defaultVentilatorSettings, mode: "cpap" });
    advance(engine, 31);
    expect(engine.measurements().ratePerMinute).toBeNull();
    expect(engine.measurements().minuteVentilationLPerMinute).toBeNull();
  });

  it("matches the exact pressure-ramp endpoint within 0.02 mL and separates VC from PC", () => {
    const settings = { ...defaultVentilatorSettings, mode: "pc" as const };
    const engine = createVentilationEngine(settings);
    const samples = advance(engine, 1);
    const tau = 0.5;
    const targetMlAbovePeep = 50 * settings.inspiratoryPressureCmH2O;
    const unfilledAtEndOfRamp =
      ((targetMlAbovePeep * tau) / settings.riseTimeSeconds) *
      (1 - Math.exp(-settings.riseTimeSeconds / tau));
    const analyticVolume =
      250 +
      targetMlAbovePeep -
      unfilledAtEndOfRamp * Math.exp(-(1 - settings.riseTimeSeconds) / tau);
    expect(Math.abs(samples.at(-1)!.volumeMl - analyticVolume)).toBeLessThan(
      0.02,
    );
    expect(samples.at(-1)!.pressureCmH2O).toBeCloseTo(20, 8);
    expect(samples.at(-1)!.flowLPerMinute).toBeLessThan(
      samples[39].flowLPerMinute,
    );
    const resistant = createVentilationEngine(settings, {
      ...defaultLungParameters,
      inspiratoryResistanceCmH2OPerLPerSecond: 35,
    });
    expect(advance(resistant, 1).at(-1)!.volumeMl).toBeLessThan(analyticVolume);
    advance(engine, 4.005);
    expect(engine.measurements().plateauPressureCmH2O).toBeNull();
  });

  it("isolates compliance from resistance in VC with a real modeled hold", () => {
    const resistant = createVentilationEngine(defaultVentilatorSettings, {
      ...defaultLungParameters,
      inspiratoryResistanceCmH2OPerLPerSecond: 18,
    });
    const stiff = createVentilationEngine(defaultVentilatorSettings, {
      ...defaultLungParameters,
      chestWallComplianceMlPerCmH2O: 50,
    });
    advance(resistant, 5.005);
    advance(stiff, 5.005);
    expect(resistant.measurements().peakPressureCmH2O).toBeCloseTo(25, 8);
    expect(resistant.measurements().plateauPressureCmH2O).toBeCloseTo(15, 8);
    expect(stiff.measurements().peakPressureCmH2O).toBeCloseTo(25, 8);
    expect(stiff.measurements().plateauPressureCmH2O).toBeCloseTo(20, 8);
  });

  it("develops intrinsic PEEP from accumulated volume and retains state through a PEEP change", () => {
    const settings = {
      ...defaultVentilatorSettings,
      ratePerMinute: 24,
      inspiratoryPauseSeconds: 0,
    };
    const lung = {
      ...defaultLungParameters,
      expiratoryResistanceCmH2OPerLPerSecond: 48,
    };
    const engine = createVentilationEngine(settings, lung);
    advance(engine, 15.25);
    const simulated = engine.measurements();
    const fraction = Math.exp(-1.5 / 2.5);
    const expectedTrapped =
      (500 * fraction * (1 - fraction ** 6)) / (1 - fraction);
    expect(simulated.endExpiratoryVolumeMl).toBeCloseTo(
      250 + expectedTrapped,
      7,
    );
    expect(simulated.intrinsicPeepCmH2O).toBeCloseTo(expectedTrapped / 50, 7);
    expect(simulated.plateauPressureCmH2O).toBeNull();
    advance(engine, 1.25);
    const previous = engine.latest();
    engine.applySettings({ ...settings, peepCmH2O: 10 });
    expect(engine.latest()).toEqual(previous);
    const after = engine.step();
    expect(after.pressureCmH2O).toBe(10);
    expect(after.volumeMl).toBeCloseTo(
      500 + (previous.volumeMl - 500) * Math.exp(-mechanicsStepSeconds / 2.5),
      8,
    );
  });

  it("ends VC at a modeled pressure limit and never credits undelivered volume", () => {
    const engine = createVentilationEngine({
      ...defaultVentilatorSettings,
      pressureLimitCmH2O: 17,
    });
    const samples = advance(engine, 5.005);
    expect(
      Math.max(...samples.map((sample) => sample.pressureCmH2O)),
    ).toBeCloseTo(17, 8);
    expect(samples.some((sample) => sample.pressureLimited)).toBe(true);
    expect(engine.measurements().lastBreathPressureLimited).toBe(true);
    expect(engine.measurements().inspiredTidalVolumeMl).toBeCloseTo(350, 8);
    expect(engine.measurements().plateauPressureCmH2O).toBeNull();
    const impossibleAtRequestedFlow = createVentilationEngine(
      { ...defaultVentilatorSettings, pressureLimitCmH2O: 10 },
      { ...defaultLungParameters, inspiratoryResistanceCmH2OPerLPerSecond: 30 },
    );
    const first = impossibleAtRequestedFlow.step();
    expect(first.pressureLimited).toBe(true);
    expect(first.volumeMl).toBe(250);
    expect(first.pressureCmH2O).toBe(5);
  });

  it("ends a VC pause at the pressure limit when inspiratory effort wanes", () => {
    const engine = createVentilationEngine(
      {
        ...defaultVentilatorSettings,
        pressureLimitCmH2O: 40,
        tidalVolumeMl: 400,
        inspiratoryTimeSeconds: 0.5,
        inspiratoryPauseSeconds: 0.6,
      },
      {
        ...defaultLungParameters,
        effortCmH2O: 15,
        lungComplianceMlPerCmH2O: 20,
        chestWallComplianceMlPerCmH2O: 20,
        inspiratoryResistanceCmH2OPerLPerSecond: 1,
        airwayResistanceCmH2OPerLPerSecond: 0,
      },
    );
    const samples = advance(engine, 1.2);
    const cutoffIndex = samples.findIndex((sample) => sample.pressureLimited);
    expect(cutoffIndex).toBeGreaterThan(1);
    const cutoff = samples[cutoffIndex];
    expect(samples[cutoffIndex - 1].phase).toBe("hold");
    expect(cutoff.phase).toBe("expiration");
    expect(cutoff.flowLPerMinute).toBeLessThan(0);
    expect(cutoff.volumeMl).toBeGreaterThan(400);
    expect(cutoff.timeSeconds).toBeLessThan(1.1);
    expect(samples.every((sample) => sample.pressureCmH2O <= 40)).toBe(true);
    advance(engine, 4.1);
    const measured = engine.measurements();
    expect(measured.lastBreathPressureLimited).toBe(true);
    expect(measured.inspiredTidalVolumeMl).toBeCloseTo(400, 8);
    expect(measured.plateauPressureCmH2O).toBeNull();
  });

  it("patient-triggers mandatory breaths without a timer and withholds passive-only values", () => {
    const engine = createVentilationEngine(defaultVentilatorSettings, effort);
    const samples = advance(engine, 12);
    expect(
      samples.some(
        (sample) =>
          sample.trigger === "patient" &&
          sample.breath === "mandatory" &&
          sample.timeSeconds < 5,
      ),
    ).toBe(true);
    expect(engine.measurements().plateauPressureCmH2O).toBeNull();
    expect(engine.measurements().intrinsicPeepCmH2O).toBeNull();
  });

  it("uses flow cycling in pressure support and timed backup during apnea", () => {
    const settings = {
      ...defaultVentilatorSettings,
      mode: "psv" as const,
      inspiratoryTimeSeconds: 1.6,
    };
    const early = createVentilationEngine(
      { ...settings, cyclePercent: 65 },
      effort,
    );
    const late = createVentilationEngine(
      { ...settings, cyclePercent: 10 },
      effort,
    );
    const assisted = advance(early, 8);
    advance(late, 8);
    expect(assisted[0].phase).toBe("expiration");
    expect(
      assisted.some(
        (sample) =>
          sample.trigger === "patient" && sample.breath === "spontaneous",
      ),
    ).toBe(true);
    expect(early.measurements().inspiratoryTimeSeconds!).toBeLessThan(
      late.measurements().inspiratoryTimeSeconds!,
    );
    expect(early.measurements().spontaneousRatePerMinute!).toBeGreaterThan(0);
    const apneic = createVentilationEngine(settings);
    const backups = advance(apneic, 12).filter((sample) => sample.trigger);
    expect(backups.map((sample) => [sample.trigger, sample.breath])).toEqual([
      ["backup", "mandatory"],
      ["backup", "mandatory"],
    ]);
    expect(backups[0].timeSeconds).toBeCloseTo(5.005, 8);
    expect(apneic.measurements().spontaneousRatePerMinute).toBe(0);
  });

  it("latches pressure settings for the active breath when switching to pressure support", () => {
    const pressureControl = {
      ...defaultVentilatorSettings,
      mode: "pc" as const,
    };
    const engine = createVentilationEngine(pressureControl);
    const beforeSwitch = advance(engine, 0.5).at(-1)!;
    engine.applySettings({
      ...pressureControl,
      mode: "psv",
      peepCmH2O: 7,
      inspiratoryPressureCmH2O: 10,
      backupAfterSeconds: 3,
    });
    expect(engine.latest()).toEqual(beforeSwitch);
    const latchedBreath = advance(engine, 0.5);
    expect(
      latchedBreath.every(
        (sample) =>
          sample.pressureCmH2O === 20 && sample.phase === "inspiration",
      ),
    ).toBe(true);
    expect(engine.step().pressureCmH2O).toBe(7);
    const following = advance(engine, 2.3);
    expect(
      following.find((sample) => sample.trigger === "backup")?.timeSeconds,
    ).toBeCloseTo(3.005, 8);
    expect(following.at(-1)?.pressureCmH2O).toBe(17);
  });

  it("holds airway pressure constant in CPAP, permits patient breathing and never adds backup", () => {
    const settings = {
      ...defaultVentilatorSettings,
      mode: "cpap" as const,
      peepCmH2O: 8,
    };
    const passive = createVentilationEngine(settings);
    const spontaneous = createVentilationEngine(settings, effort);
    const noDrive = advance(passive, 12);
    const selfDriven = advance(spontaneous, 12);
    expect(
      noDrive.every(
        (sample) => sample.flowLPerMinute === 0 && sample.breath === null,
      ),
    ).toBe(true);
    expect(
      selfDriven.every(
        (sample) => sample.pressureCmH2O === 8 && sample.trigger === null,
      ),
    ).toBe(true);
    expect(selfDriven.some((sample) => sample.flowLPerMinute > 0)).toBe(true);
    expect(selfDriven.some((sample) => sample.flowLPerMinute < 0)).toBe(true);
    expect(spontaneous.measurements().mandatoryRatePerMinute).toBe(0);
    expect(
      spontaneous.measurements().spontaneousRatePerMinute!,
    ).toBeGreaterThan(0);
    expect(spontaneous.measurements().plateauPressureCmH2O).toBeNull();
  });

  it("validates settings atomically and reproduces replay with bounded complete-breath history", () => {
    expect(
      validateVentilatorSettings({
        ...defaultVentilatorSettings,
        tidalVolumeMl: NaN,
      }),
    ).toHaveLength(1);
    expect(
      validateVentilatorSettings({
        ...defaultVentilatorSettings,
        ratePerMinute: 40,
        inspiratoryTimeSeconds: 1.5,
      }),
    ).toHaveLength(1);
    expect(
      validateLungParameters({ ...effort, effortTimeSeconds: Infinity }),
    ).toHaveLength(1);
    expect(
      validateLungParameters({
        ...effort,
        effortTimeSeconds: 2,
        spontaneousRatePerMinute: 40,
      }),
    ).toHaveLength(1);
    const first = createVentilationEngine();
    const replay = createVentilationEngine();
    const start = first.latest();
    expect(() =>
      first.applySettings({
        ...defaultVentilatorSettings,
        peepCmH2O: Infinity,
      }),
    ).toThrow(RangeError);
    expect(first.latest()).toEqual(start);
    for (const instance of [first, replay]) {
      advance(instance, 11);
      instance.applySettings({
        ...defaultVentilatorSettings,
        mode: "pc",
        peepCmH2O: 8,
      });
      advance(instance, 8);
      instance.applyLung(effort);
      advance(instance, 65);
    }
    expect(replay.latest()).toEqual(first.latest());
    expect(replay.completedBreaths()).toEqual(first.completedBreaths());
    expect(first.completedBreaths().length).toBeLessThan(20);
    const records = first.completedBreaths();
    expect(records[0].endSeconds).toBeGreaterThanOrEqual(
      first.latest().timeSeconds - 30,
    );
    expect(records.at(-1)!.id).toBeGreaterThan(records[0].id);
  });

  it("stops explicitly if a combination leaves the supported volume domain", () => {
    const engine = createVentilationEngine(
      {
        ...defaultVentilatorSettings,
        mode: "pc",
        peepCmH2O: 20,
        inspiratoryPressureCmH2O: 35,
        pressureLimitCmH2O: 60,
        inspiratoryTimeSeconds: 2.5,
      },
      {
        ...defaultLungParameters,
        lungComplianceMlPerCmH2O: 200,
        chestWallComplianceMlPerCmH2O: 250,
        inspiratoryResistanceCmH2OPerLPerSecond: 1,
        airwayResistanceCmH2OPerLPerSecond: 0,
      },
    );
    expect(() => advance(engine, 2)).toThrow(/supported volume range/);
    expect(engine.latest().volumeMl).toBeLessThanOrEqual(5000);
    expect(() => engine.step()).toThrow(/Reset/);
  });
});
