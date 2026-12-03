import { describe, expect, it } from "vitest";
import { WorkstationRun } from "@/components/simulator/workstation-session";
import {
  defaultLungParameters,
  defaultVentilatorSettings,
  mechanicsStepSeconds,
} from "@/lib/simulator/mechanics";

const initial = {
  settings: { ...defaultVentilatorSettings },
  lung: { ...defaultLungParameters },
};

describe("workstation replay", () => {
  it("recreates the same sample, completed breaths and settings at a different frame cadence", () => {
    const original = new WorkstationRun(initial);
    for (let frame = 0; frame < 70; frame += 1) original.runFor(0.1);
    const changed = {
      settings: { ...initial.settings, mode: "pc" as const, peepCmH2O: 8 },
      lung: { ...initial.lung, effortCmH2O: 5 },
    };
    original.change(changed, "Change mode and effort");
    for (let frame = 0; frame < 38; frame += 1) original.runFor(0.1);
    original.change(
      { ...changed, settings: { ...changed.settings, peepCmH2O: 10 } },
      "Change PEEP at last tick",
    );

    const replay = original.replayFromStart();
    expect(replay).not.toBeNull();
    expect(replay!.snapshot().replaying).toBe(true);
    let finished = false;
    for (let frame = 0; frame < 1500 && !finished; frame += 1)
      finished = replay!.runFor(0.0166);
    expect(finished).toBe(true);

    const actual = replay!.snapshot();
    const expected = original.snapshot();
    expect(actual.replaying).toBe(false);
    expect(actual.sample).toEqual(expected.sample);
    expect(actual.breaths).toEqual(expected.breaths);
    expect(actual.history).toEqual(expected.history);
    expect(actual.measurements).toEqual(expected.measurements);
    expect(actual.settings).toEqual(expected.settings);
    expect(actual.lung).toEqual(expected.lung);
    expect(actual.events[0].label).toBe("Replay finished");
  });

  it("bounds capture with continued deterministic mechanics", () => {
    const run = new WorkstationRun(initial);
    for (let action = 0; action < 121; action += 1)
      run.change(initial, "Record a change");
    run.runFor(mechanicsStepSeconds * 2);
    expect(run.replayFromStart()).toBeNull();
    expect(run.snapshot().events).toHaveLength(24);
    expect(run.snapshot().sample.timeSeconds).toBeGreaterThan(0);
  });
});
