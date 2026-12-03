import { describe, expect, it } from "vitest";
import { publicSimulatorModules } from "@/content/simulator/modules";
import { indexablePaths, queryCatalog } from "@/lib/catalog";
import { publicationRecords } from "@/lib/publication-records";
import { editorialQueue } from "@/lib/editorial-queue";
import {
  acknowledgeSimulatorAlarm,
  hasPatientTriggerTimeout,
  startSimulatorAlarms,
  updateSimulatorAlarms,
} from "@/lib/simulator/alarms";
import { simulatorReturnLink } from "@/lib/simulator/learning-context";
import type { CompletedVentilationBreath } from "@/lib/simulator/mechanics";
import {
  estimateObservedAlveolarVentilation,
  startWorkstationGas,
  trackWorkstationGas,
} from "@/lib/simulator/workstation-gas";

function breath(id: number, volume: number): CompletedVentilationBreath {
  return {
    id,
    startSeconds: (id - 1) * 6,
    endSeconds: id * 6,
    inspiredTidalVolumeMl: volume,
    exhaledTidalVolumeMl: volume,
    kind: "mandatory",
    trigger: "time",
    pressureLimited: false,
  };
}

describe("simulator integrations", () => {
  it("discovers workbench modules without treating drafts as approved or indexable", () => {
    const modules = publicSimulatorModules();
    const records = publicationRecords().filter(({ href }) =>
      href.startsWith("/simulator/"),
    );
    expect(modules).toHaveLength(6);
    expect(records.map(({ href }) => href).sort()).toEqual(
      modules.map(({ href }) => href).sort(),
    );
    expect(
      records.every(({ item }) => item.editorial.reviewedOn === null),
    ).toBe(true);
    expect(indexablePaths().some((path) => path.startsWith("/simulator"))).toBe(
      false,
    );
    expect(editorialQueue(records, { group: "simulator" }).counts.pending).toBe(
      6,
    );
    expect(
      queryCatalog("ventilator workstation").some(
        ({ href }) => href === "/simulator/ventilator",
      ),
    ).toBe(true);
  });

  it("returns only to known authored lesson context", () => {
    expect(simulatorReturnLink("ventilation-pressure-patterns")?.href).toBe(
      "/academy/gases-and-ventilation/ventilation-pressure-patterns#practice",
    );
    for (const value of [
      "//other.example/",
      "constructor",
      ["mechanics-of-breathing"],
    ]) {
      expect(simulatorReturnLink(value)).toBeUndefined();
    }
  });

  it("subtracts dead space per observed breath and evolves gas only over simulated time", () => {
    const slow = [breath(1, 500), breath(2, 50)];
    expect(estimateObservedAlveolarVentilation(slow)).toBeCloseTo(1.75, 12);
    const empty = startWorkstationGas();
    expect(trackWorkstationGas(empty, []).sample).toBeNull();
    const first = trackWorkstationGas(empty, slow.slice(0, 1));
    const later = trackWorkstationGas(first, slow);
    expect(later.sample?.paCo2MmHg).toBeGreaterThan(40);
    expect(later.sample?.pH).toBeLessThan(first.sample?.pH ?? 0);
    expect(later.sample?.bicarbonateMmolL).toBe(24);
    expect(later).toEqual(trackWorkstationGas(empty, slow));
    expect(trackWorkstationGas(later, slow)).toBe(later);
    expect(trackWorkstationGas(later, []).sample).toBeNull();
  });

  it("keeps alarms active after acknowledgment and records recurrence as a fresh episode", () => {
    const first = updateSimulatorAlarms(
      startSimulatorAlarms(),
      { "pressure-limit": true },
      1,
    );
    const acknowledged = acknowledgeSimulatorAlarm(first, "pressure-limit", 2);
    expect(acknowledged.active["pressure-limit"]?.acknowledged).toBe(true);
    const resolved = updateSimulatorAlarms(acknowledged, {}, 3);
    expect(resolved.active).toEqual({});
    const repeat = updateSimulatorAlarms(
      resolved,
      { "pressure-limit": true },
      4,
    );
    expect(repeat.active["pressure-limit"]?.acknowledged).toBe(false);
    expect(repeat.events.map(({ kind }) => kind)).toEqual([
      "Onset",
      "Acknowledged",
      "Resolved",
      "Onset",
    ]);
  });

  it("gives pressure support a full trigger window after mode entry and does not fault CPAP", () => {
    expect(hasPatientTriggerTimeout("psv", 48, 44, 39, 12)).toBe(false);
    expect(hasPatientTriggerTimeout("psv", 56, 44, 39, 12)).toBe(true);
    expect(hasPatientTriggerTimeout("psv", 57, 44, 51, 12)).toBe(false);
    expect(hasPatientTriggerTimeout("cpap", 120, 0, 0, 12)).toBe(false);
  });
});
