import { describe, expect, it } from "vitest";
import { simulatorReferenceMetadata } from "@/components/simulator/reference-page";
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
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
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

  it("uses each directory edition's current publication eligibility in its metadata", () => {
    for (const [kind, record] of [
      ["modes", modeReference],
      ["equipment", equipmentReference],
    ] as const) {
      expect(
        record.references.every((source) => source.url.startsWith("https://")),
      ).toBe(true);
      expect(simulatorReferenceMetadata(kind).robots).toEqual(
        isPubliclyReadableItem(record)
          ? { index: isIndexable(record), follow: true }
          : undefined,
      );
    }
  });
});
