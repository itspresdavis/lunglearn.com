import { describe, expect, it } from "vitest";
import { ceProviders, filterCeProviders } from "@/lib/ce-finder";

describe("continuing education provider finder", () => {
  it("returns the full directory for blank queries without altering its order", () => {
    expect(filterCeProviders(ceProviders, "  ", "all")).toEqual(ceProviders);
    expect(ceProviders).toHaveLength(5);
  });

  it("matches every search term across provider and topic, ignoring case", () => {
    expect(
      filterCeProviders(ceProviders, " HAMILTON  ventilation ", "all"),
    ).toEqual([expect.objectContaining({ id: "hamilton" })]);
    expect(filterCeProviders(ceProviders, "asthma methapharm", "all")).toEqual([
      expect.objectContaining({ id: "methapharm" }),
    ]);
    expect(
      filterCeProviders(ceProviders, "ventilation nonexistent", "all"),
    ).toEqual([]);
  });

  it("recognizes common respiratory education search terms", () => {
    expect(filterCeProviders(ceProviders, "ventilator", "all")).toEqual([
      expect.objectContaining({ id: "hamilton" }),
    ]);
    expect(filterCeProviders(ceProviders, "CEUs", "all")).toHaveLength(5);
  });

  it("combines access category with search rather than implying paid offers are free", () => {
    expect(
      filterCeProviders(ceProviders, "", "free").map((item) => item.id),
    ).toEqual(["hamilton", "methapharm", "passy-muir"]);
    expect(filterCeProviders(ceProviders, "respiratory", "member")).toEqual([
      expect.objectContaining({ id: "aarc" }),
    ]);
    expect(filterCeProviders(ceProviders, "", "introductory")).toEqual([
      expect.objectContaining({ id: "continued" }),
    ]);
    expect(filterCeProviders(ceProviders, "aarc", "free")).toHaveLength(3);
  });

  it("records unique catalog IDs, official https sources and dated limitations", () => {
    expect(new Set(ceProviders.map((item) => item.id)).size).toBe(
      ceProviders.length,
    );
    for (const item of ceProviders) {
      expect(new URL(item.url).protocol).toBe("https:");
      expect(item.checkedOn).toBe("2026-12-01");
      expect(item.accessNote.length).toBeGreaterThan(20);
      expect(item.creditNote).toMatch(/course|module|recording/i);
    }
  });
});
