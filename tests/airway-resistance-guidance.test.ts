import { describe, expect, it } from "vitest";
import { getCalculator } from "@/content/tools";
import { airwayResistance } from "@/lib/calculators";
import { isIndexable } from "@/lib/editorial";

describe("airway resistance educational guidance", () => {
  it("calculates the pressure difference using flow in liters per second and explains what is included", () => {
    // 12 cm H2O divided by 0.5 L/s is 24 cm H2O/(L/s).
    const result = airwayResistance(32, 20, 30);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toBe(24);
    expect(result.steps.join(" ")).toContain(
      "includes resistance from the artificial airway",
    );
    expect(result.steps.join(" ")).toContain(
      "does not isolate the patient's airways",
    );
    expect(result.steps.join(" ")).not.toContain("ignores the contribution");
  });

  it("keeps the revised calculator sourced and awaiting clinical review", () => {
    const tool = getCalculator("airway-resistance")!;
    expect(tool.editorial).toMatchObject({
      version: 2,
      status: "clinical_review_required",
      reviewer: null,
    });
    expect(isIndexable(tool)).toBe(false);
    expect(tool.limitations.join(" ")).toContain("passive respiratory system");
    expect(tool.references.map((reference) => reference.url)).toContain(
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC137332/",
    );
  });
});
