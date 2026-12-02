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

  it("combines cost and format with the search and listing type", () => {
    const onlineCourse: CeProvider = {
      ...ceProviders[0],
      id: "online-course",
      kind: "course",
      name: "Ventilation course",
      topics: ["ventilation"],
      cost: ["free"],
      formats: ["online"],
    };
    const inPersonCourse: CeProvider = {
      ...onlineCourse,
      id: "in-person-course",
      formats: ["in-person"],
    };
    const paidOnline: CeProvider = {
      ...onlineCourse,
      id: "paid-online-course",
      cost: ["paid"],
    };
    const freeCatalog: CeProvider = {
      ...onlineCourse,
      id: "online-catalog",
      kind: "catalog",
    };
    const entries = [onlineCourse, inPersonCourse, paidOnline, freeCatalog];

    expect(
      filterCeProviders(entries, "ventilation", "free", "course", "online"),
    ).toEqual([onlineCourse]);
    expect(
      filterCeProviders(entries, "ventilation", "free", "course", "in-person"),
    ).toEqual([inPersonCourse]);
    expect(
      filterCeProviders(entries, "ventilation", "paid", "course", "online"),
    ).toEqual([paidOnline]);
    expect(
      filterCeProviders(entries, "ventilation", "free", "catalog", "online"),
    ).toEqual([freeCatalog]);
  });

  it("lets learners search actual course listings separately from provider catalogs", () => {
    const courses = filterCeProviders(ceProviders, "", "all", "course");
    const catalogs = filterCeProviders(ceProviders, "", "all", "catalog");
    expect(courses.length).toBeGreaterThanOrEqual(6);
    expect(catalogs.length).toBeGreaterThan(0);
    expect(courses.every((item) => item.kind === "course")).toBe(true);
    expect(catalogs.every((item) => item.kind === "catalog")).toBe(true);
    expect(courses.length + catalogs.length).toBe(ceProviders.length);
    expect(
      filterCeProviders(ceProviders, "COPD", "free", "course"),
    ).toContainEqual(expect.objectContaining({ id: "vapotherm-hyperact" }));
    expect(filterCeProviders(ceProviders, "COPD", "paid", "course")).toEqual(
      [],
    );
    expect(
      filterCeProviders(ceProviders, "COPD", "online", "course"),
    ).toContainEqual(expect.objectContaining({ id: "vapotherm-copd-nursing" }));
    expect(
      filterCeProviders(ceProviders, "home", "paid", "course"),
    ).toContainEqual(
      expect.objectContaining({
        id: "aarc-neurorespiratory-home",
        accessNote: expect.stringMatching(/free for members/i),
      }),
    );
  });

  it("records unique identifiers, official https links, checked dates, costs and limitations", () => {
    expect(new Set(ceProviders.map((item) => item.id)).size).toBe(
      ceProviders.length,
    );
    for (const item of ceProviders) {
      expect(new URL(item.url).protocol).toBe("https:");
      expect(item.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const checkedAt = new Date(`${item.checkedOn}T00:00:00Z`);
      expect(Number.isFinite(checkedAt.getTime())).toBe(true);
      expect(checkedAt.toISOString().slice(0, 10)).toBe(item.checkedOn);
      expect(checkedAt.getTime()).toBeLessThanOrEqual(Date.now());
      expect(item.cost.length).toBeGreaterThan(0);
      expect(["course", "catalog"]).toContain(item.kind);
      expect(item.formats.length).toBeGreaterThan(0);
      expect(item.accessNote.length).toBeGreaterThan(20);
      expect(item.creditNote).toMatch(
        /course|module|recording|webinar|lecture/i,
      );
    }
  });
});
