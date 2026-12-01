import { describe, expect, it } from "vitest";
import {
  atlasHref,
  parseAtlasLocation,
  shouldLoadAtlas,
} from "@/lib/atlas-location";
import { parseAtlasSelections } from "@/lib/atlas-selections";

describe("atlas navigation and preferences", () => {
  it("opens a canonical supported structure in a validated mode", () => {
    expect(
      parseAtlasLocation({
        structure: "fma-7394",
        mode: "guided",
        tour: "airway",
      }),
    ).toMatchObject({ highlight: "FMA7394", mode: "guided", tour: "airway" });
    expect(
      parseAtlasLocation({
        structure: "FMA7394",
        mode: "__proto__",
        tour: ["airway"],
      }),
    ).toMatchObject({ highlight: undefined, mode: "explore", tour: "airway" });
    expect(
      parseAtlasLocation({ structure: "text-alveolus" }).highlight,
    ).toBeUndefined();
  });
  it("starts each guided module at its first real structure, preserving explicit links", () => {
    expect(
      parseAtlasLocation({ mode: "guided", tour: "landmarks" }).highlight,
    ).toBe("FMA55130");
    expect(
      parseAtlasLocation({ mode: "guided", tour: "breathing" }).highlight,
    ).toBe("FMA13295");
    expect(
      parseAtlasLocation({
        mode: "guided",
        tour: "landmarks",
        structure: "fma-7394",
      }).highlight,
    ).toBe("FMA7394");
  });
  it("builds only safe in-app URLs and retains mode and tour", () => {
    expect(
      atlasHref({ structure: "fma-7394", mode: "guided", tour: "airway" }),
    ).toBe("/atlas?structure=fma-7394&mode=guided&tour=airway");
    expect(atlasHref({ structure: "https://other.test" })).toBe("/atlas");
    expect(atlasHref({ mode: "practice", lightweight: true })).toBe(
      "/atlas?mode=practice&view=text",
    );
  });
  it("automatically loads only when no data-saving preference applies", () => {
    const base = {
      explicitLightweight: false,
      savedLightweight: false,
      saveData: false,
      reducedData: false,
    };
    expect(shouldLoadAtlas(base)).toBe(true);
    for (const key of Object.keys(base))
      expect(shouldLoadAtlas({ ...base, [key]: true })).toBe(false);
  });
  it("retains supported legacy saved selections without accepting unknown geometry or layers", () => {
    const result = parseAtlasSelections({
      legacy: {
        selected: ["FMA7394", "fake", "FMA7394"],
        enabled: ["respiratory", "fake"],
      },
      bad: { selected: "FMA7394", enabled: [] },
    });
    expect(result.legacy).toEqual({
      selected: ["FMA7394"],
      enabled: ["respiratory"],
    });
    expect(result.bad).toBeUndefined();
    expect(Object.keys(parseAtlasSelections(Array(60).fill({})))).toHaveLength(
      0,
    );
  });
});
