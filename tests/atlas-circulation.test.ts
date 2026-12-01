import { describe, expect, it } from "vitest";
import manifest from "@/content/generated/anatomy-meshes.json";
import {
  atlasFocusDisplay,
  circulationFocusVisibility,
  circulationOxygenation,
} from "@/lib/atlas-circulation";
import { visibleMeshIds } from "@/lib/atlas-model";
import { publicationRecords } from "@/lib/publication-records";
import { isIndexable } from "@/lib/editorial";
import { queryCatalog } from "@/lib/catalog";

describe("cardiopulmonary atlas presentation", () => {
  it("clears obstructing display transforms and supports the depth of every cardiac target", () => {
    const reset = atlasFocusDisplay();
    expect(reset.clips).toEqual({ sagittal: 0, coronal: 0, transverse: 0 });
    expect(reset.opacity).toEqual({});
    expect(reset.explode).toBe(0);
    expect(reset.breathe).toBe(false);
    for (const mesh of manifest.meshes.filter((item) =>
      item.layers.includes("cardiovascular"),
    ))
      expect(mesh.depth).toBeLessThanOrEqual(reset.depth);
  });
  it("makes circulation and hemodynamics directly discoverable", () => {
    expect(queryCatalog("hemodynamics")[0]?.href).toBe("/atlas#hemodynamics");
    expect(
      queryCatalog("pulmonary circulation").some(
        (item) => item.href === "/atlas#circulation",
      ),
    ).toBe(true);
  });
  it("colors the shipped adult pathways by oxygenation rather than artery/vein naming", () => {
    expect(circulationOxygenation("FMA50872")).toBe("poorer");
    expect(circulationOxygenation("FMA49911")).toBe("richer");
    expect(circulationOxygenation("FMA9291")).toBe("poorer");
    expect(circulationOxygenation("FMA9466")).toBe("richer");
    expect(circulationOxygenation("FMA7394")).toBeNull();
    expect(circulationOxygenation("unknown")).toBeNull();
    for (const mesh of manifest.meshes.filter((item) =>
      item.layers.includes("cardiovascular"),
    ))
      expect(circulationOxygenation(mesh.mesh)).not.toBeNull();
  });
  it("direct cardiac links expose all14cardiac meshes without obstructing unrelated layers", () => {
    for (const mesh of manifest.meshes.filter((item) =>
      item.layers.includes("cardiovascular"),
    )) {
      const visibility = circulationFocusVisibility(mesh.mesh)!;
      const visible = visibleMeshIds(
        manifest.meshes,
        visibility.enabled,
        visibility.hidden,
      );
      expect(visible).toHaveLength(14);
      expect(visible).toContain(mesh.mesh);
      expect(visible).not.toContain("FMA13295");
    }
    expect(circulationFocusVisibility("FMA7394")).toBeNull();
    expect(circulationFocusVisibility("missing")).toBeNull();
  });
  it("keeps allnewcirculatory teaching in the editorial review inventory and out of indexing", () => {
    const records = publicationRecords().filter((item) =>
      [
        "/atlas#circulation",
        "/atlas#hemodynamics",
        "/atlas?mode=guided&tour=pulmonary-circulation",
        "/atlas?mode=guided&tour=heart-chambers",
      ].includes(item.href),
    );
    expect(records).toHaveLength(4);
    for (const record of records) {
      expect(record.item.editorial.status).toBe("clinical_review_required");
      expect(record.item.editorial.reviewer).toBeNull();
      expect(isIndexable(record.item)).toBe(false);
    }
  });
});
