import { describe, expect, it } from "vitest";
import { ceProviders, filterCeProviders } from "@/lib/ce-finder";

describe("new continuing education sources", () => {
  it.each([
    ["ala-asthma-basics", "asthma", "www.lung.org"],
    ["ala-tobacco-basics", "tobacco", "www.lung.org"],
    ["bunnell-hfjv-history", "hfjv", "bunl.com"],
    ["bunnell-hfjv-protective", "hfjv", "bunl.com"],
    ["bunnell-nicu-ethics", "ethics", "bunl.com"],
    ["medline-airway-suctioning", "suctioning", "www.medlineuniversity.com"],
    ["medline-cuff-pressure", "cuff pressure", "www.medlineuniversity.com"],
    ["medline-niv", "niv", "www.medlineuniversity.com"],
  ])(
    "finds %s as a free online course with a direct provider link",
    (id, query, host) => {
      const results = filterCeProviders(
        ceProviders,
        query,
        "free",
        "course",
        "online",
      );
      const listing = results.find((item) => item.id === id);
      expect(listing).toBeDefined();
      expect(new URL(listing!.url).hostname).toBe(host);
      expect(listing!.creditNote).toMatch(/confirm|verify/i);
    },
  );

  it("does not present the asthma course's unverified in-person terms as a free offer", () => {
    const results = filterCeProviders(
      ceProviders,
      "asthma basics",
      "free",
      "course",
      "in-person",
    );
    expect(results.some((entry) => entry.id === "ala-asthma-basics")).toBe(
      false,
    );
  });

  it("distinguishes three neonatal presentations on their shared provider page", () => {
    const bunnell = ceProviders.filter((item) => item.provider === "Bunnell");
    expect(bunnell).toHaveLength(3);
    expect(new Set(bunnell.map((item) => new URL(item.url).hash))).toEqual(
      new Set(["#history", "#rescue", "#ethics"]),
    );
    expect(bunnell.every((item) => /test.*survey/i.test(item.accessNote))).toBe(
      true,
    );
  });
});
