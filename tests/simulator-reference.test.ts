import { describe, expect, it } from "vitest";
import {
  equipmentProfiles,
  equipmentReference,
  type VentilatorEquipment,
} from "@/content/simulator/equipment";
import {
  modeReference,
  ventilationModeEntries,
  type VentilationMode,
} from "@/content/simulator/modes";
import { isIndexable, publishBlockers } from "@/lib/editorial";
import { simulatorModes } from "@/lib/simulator/mechanics";

describe("simulator reference crosswalk", () => {
  const modes: VentilationMode[] = ventilationModeEntries;
  const equipment: VentilatorEquipment[] = equipmentProfiles;

  it("offers practice for exactly the modes in the generic workstation", () => {
    expect(
      modes.flatMap((entry) => (entry.practice ? [entry.practice] : [])),
    ).toEqual([...simulatorModes]);
  });

  it("keeps unique anchors and source-backed device references", () => {
    const families = new Set(modes.map((mode) => mode.id));
    expect(families.size).toBe(modes.length);
    expect(new Set(equipment.map((device) => device.id)).size).toBe(
      equipment.length,
    );
    for (const device of equipment) {
      expect(new Set(device.modes.map((mode) => mode.family)).size).toBe(
        device.modes.length,
      );
      for (const mode of device.modes) {
        expect(families.has(mode.family)).toBe(true);
        expect(device.references).toContain(mode.source);
        expect(mode.locator.length).toBeGreaterThan(0);
      }
    }
  });

  it("requires actual clinical sign-off for both directory editions", () => {
    for (const record of [modeReference, equipmentReference]) {
      expect(
        record.references.every((source) => source.url.startsWith("https://")),
      ).toBe(true);
      expect(record.editorial.reviewedOn).toBeNull();
      expect(record.editorial.status).toBe("clinical_review_required");
      expect(isIndexable(record)).toBe(false);
      expect(publishBlockers(record)).toContain(
        "A completed human review needs a valid review date, not a future date.",
      );
    }
  });
});
