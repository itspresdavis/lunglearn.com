import { describe, expect, it } from "vitest";
import {
  ceProviders,
  filterCeProviders,
  type CeProvider,
} from "@/lib/ce-finder";

describe("continuing education provider finder", () => {
  it("returns the complete curated directory for a blank search", () => {
    expect(filterCeProviders(ceProviders, "  ", "all")).toEqual(ceProviders);
    expect(ceProviders.length).toBeGreaterThanOrEqual(12);
  });

  it("matches all search terms across metadata and handles common aliases", () => {
    expect(
      filterCeProviders(ceProviders, " HAMILTON  ventilation ", "all"),
    ).toEqual([expect.objectContaining({ id: "hamilton" })]);
    expect(filterCeProviders(ceProviders, "asthma methapharm", "all")).toEqual([
      expect.objectContaining({ id: "methapharm" }),
    ]);
    expect(
      filterCeProviders(ceProviders, "ventilation nonexistent", "all"),
    ).toEqual([]);
    expect(filterCeProviders(ceProviders, "ventilator", "all")).toContainEqual(
      expect.objectContaining({ id: "hamilton" }),
    );
    expect(
      filterCeProviders(ceProviders, "CEUs", "all").length,
    ).toBeGreaterThan(0);
  });

  it("includes verified mixed offers in both free and paid results with restrictions visible", () => {
    const free = filterCeProviders(ceProviders, "", "free");
    const paid = filterCeProviders(ceProviders, "", "paid");
    expect(free).toContainEqual(
      expect.objectContaining({
        id: "continued",
        accessNote: expect.stringMatching(/one free course/i),
      }),
    );
    expect(paid).toContainEqual(expect.objectContaining({ id: "continued" }));
    expect(free).toContainEqual(
      expect.objectContaining({
        id: "respiratory-associates",
        accessNote: expect.stringMatching(/limited free course/i),
      }),
    );
    expect(paid).toContainEqual(
      expect.objectContaining({ id: "respiratory-associates" }),
    );
    expect(free).toContainEqual(
      expect.objectContaining({
        id: "aarc",
        accessNote: expect.stringMatching(/membership/i),
      }),
    );
    expect(paid).toContainEqual(
      expect.objectContaining({
        id: "aarc",
        accessNote: expect.stringMatching(/members/i),
      }),
    );
    expect(filterCeProviders(ceProviders, "neonatal", "paid")).toContainEqual(
      expect.objectContaining({ id: "continued" }),
    );
  });

  it("filters by online format independently of cost", () => {
    const inPersonOnly: CeProvider = {
      ...ceProviders[0],
      id: "synthetic-in-person",
      formats: ["in-person"],
    };
    const entries = [...ceProviders, inPersonOnly];
    expect(filterCeProviders(entries, "", "online")).toEqual(ceProviders);
    expect(filterCeProviders(entries, "", "all")).toContain(inPersonOnly);
  });

  it("records unique identifiers, official https links, checked dates, costs and limitations", () => {
    expect(new Set(ceProviders.map((item) => item.id)).size).toBe(
      ceProviders.length,
    );
    for (const item of ceProviders) {
      expect(new URL(item.url).protocol).toBe("https:");
      expect(item.checkedOn).toBe("2026-12-01");
      expect(item.cost.length).toBeGreaterThan(0);
      expect(item.formats.length).toBeGreaterThan(0);
      expect(item.accessNote.length).toBeGreaterThan(20);
      expect(item.creditNote).toMatch(
        /course|module|recording|webinar|lecture/i,
      );
    }
  });
});
