import { describe, expect, it } from "vitest";
import {
  scenarioLibrary,
  simulatorScenarios,
  waveformChallenges,
} from "@/content/simulator/scenarios";
import { buildWaveformChallenges } from "@/content/simulator/waveform-challenges";
import { publicationRecords } from "@/lib/publication-records";
import {
  createVentilationEngine,
  mechanicsStepSeconds,
  validateLungParameters,
  validateVentilatorSettings,
} from "@/lib/simulator/mechanics";

describe("virtual lung scenarios", () => {
  it("uses unique, replayable presets within the supported teaching model", () => {
    expect(new Set(simulatorScenarios.map(({ id }) => id)).size).toBe(6);
    for (const scenario of simulatorScenarios) {
      expect(validateVentilatorSettings(scenario.settings)).toEqual([]);
      expect(validateLungParameters(scenario.lung)).toEqual([]);
      expect(scenario.references.length).toBeGreaterThan(0);

      function run() {
        const engine = createVentilationEngine(
          scenario.settings,
          scenario.lung,
        );
        for (let step = 0; step < 24 / mechanicsStepSeconds; step++)
          engine.step();
        return {
          sample: engine.latest(),
          breaths: engine.completedBreaths(),
        };
      }

      const result = run();
      expect(result).toEqual(run());
      expect(result.breaths.length).toBeGreaterThan(1);
      if (scenario.id === "spontaneous-effort") {
        expect(
          result.breaths.some(
            (breath) =>
              breath.kind === "spontaneous" && breath.trigger === "patient",
          ),
        ).toBe(true);
      }
    }
  });

  it("registers the scenario and waveform collections as clinical education", () => {
    const records = publicationRecords();
    for (const collection of [scenarioLibrary, waveformChallenges]) {
      expect(records.find(({ href }) => href === collection.href)?.item).toBe(
        collection,
      );
      expect(collection.editorial.contentClass).toBe("clinical_education");
    }
    for (const scenario of simulatorScenarios)
      expect(scenario.editorial.contentClass).toBe("clinical_education");
  });
});

describe("recorded waveform exercises", () => {
  const challenges = buildWaveformChallenges();
  const [resistance, compliance, expiration, controlledVariable] = challenges;

  it("uses complete, finite, fixed-length engine records", () => {
    expect(challenges.map(({ id }) => id)).toEqual([
      "resistive-pressure",
      "elastic-pressure",
      "residual-volume",
      "controlled-variable",
    ]);
    for (const challenge of challenges) {
      expect(challenge.choices[challenge.answer]).toBeDefined();
      for (const trace of challenge.traces) {
        expect(trace.points.length).toBeGreaterThan(75);
        expect(trace.points.length).toBeLessThan(400);
        expect(trace.points[0].timeSeconds).toBe(0);
        expect(
          trace.points.every(
            (point, index, points) =>
              Number.isFinite(point.pressureCmH2O) &&
              Number.isFinite(point.flowLPerMinute) &&
              (index === 0 ||
                point.timeSeconds >= points[index - 1].timeSeconds),
          ),
        ).toBe(true);
      }
    }
  });

  it("isolates the increased resistive and elastic pressure contributions", () => {
    const [baseline, higherResistance] = resistance.traces;
    const [, lowerCompliance] = compliance.traces;
    expect(baseline.peakPressure).toBeCloseTo(18.5, 1);
    expect(baseline.pausePressure).toBeCloseTo(14, 1);
    expect(higherResistance.pausePressure).toBeCloseTo(14, 0);
    // From the equation of motion, high-resistance peak minus pause = 24 × 0.45.
    expect(
      Number(higherResistance.peakPressure) -
        Number(higherResistance.pausePressure),
    ).toBeCloseTo(10.8, 2);
    // Series lung and chest-wall elastances yield 28.571 mL/cm H₂O.
    expect(lowerCompliance.pausePressure).toBeCloseTo(20.75, 1);
    expect(lowerCompliance.peakPressure).toBeCloseTo(25.25, 1);
  });

  it("uses observed negative expiratory flow at the next scheduled breath", () => {
    const [trace] = expiration.traces;
    expect(trace.endingFlow).toBeLessThan(-5);
    expect(trace.points.at(-1)?.flowLPerMinute).toBe(trace.endingFlow);
    expect(trace.points.at(-1)?.timeSeconds).toBeCloseTo(2.5, 2);
  });

  it("records distinct pressure-targeted and constant-flow inspiration", () => {
    const [volumeControl, pressureControl] = controlledVariable.traces;
    const pointAt = (trace: typeof volumeControl, seconds: number) =>
      trace.points.find((point) => point.timeSeconds >= seconds)!;
    expect(pointAt(volumeControl, 0.25).flowLPerMinute).toBeCloseTo(27, 1);
    expect(pointAt(volumeControl, 0.75).flowLPerMinute).toBeCloseTo(27, 1);
    expect(pressureControl.peakPressure).toBeCloseTo(17, 1);
    const early = pointAt(pressureControl, 0.25);
    const late = pointAt(pressureControl, 0.75);
    expect(late.pressureCmH2O).toBeCloseTo(early.pressureCmH2O, 2);
    expect(late.flowLPerMinute).toBeGreaterThan(0);
    expect(late.flowLPerMinute).toBeLessThan(early.flowLPerMinute * 0.5);
    expect(pressureControl.pausePressure).toBeNull();
  });
});
