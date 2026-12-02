import { describe, expect, it } from "vitest";
import { getCalculator } from "@/content/tools";
import { isIndexable } from "@/lib/editorial";
import { alveolarPo2 } from "@/lib/calculators";

describe("calculator educational context", () => {
  it("places RSBI in the context of adult SBT guidance without treating it as an extubation decision", () => {
    const spec = getCalculator("rsbi")!;
    expect(
      spec.references.some((reference) => reference.url.includes("11735")),
    ).toBe(true);
    expect(spec.limitations.join(" ")).toContain("not needed");
    expect(spec.limitations.join(" ")).toContain("extubation");
    expect(spec.editorial.status).toBe("clinical_review_required");
    expect(isIndexable(spec)).toBe(false);
  });

  it("explains the assumptions shared by the alveolar oxygen and A–a calculators", () => {
    for (const slug of ["alveolar-gas", "aa-gradient"]) {
      const spec = getCalculator(slug)!;
      expect(spec.inputs.map((input) => input.name)).toEqual(
        expect.arrayContaining(["pb", "r"]),
      );
      expect(spec.limitations.join(" ")).toContain("simplified");
      expect(spec.limitations.join(" ")).toContain("47 mm Hg");
      expect(spec.limitations.join(" ")).toContain("higher FiO2");
      expect(spec.editorial.status).toBe("clinical_review_required");
    }
  });

  it("reports the actual assumptions used rather than claiming defaults", () => {
    const result = alveolarPo2({
      fiO2Fraction: 0.3,
      paCO2: 40,
      waterVaporPressure: 45,
      respiratoryQuotient: 1,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.steps.join(" ")).toContain("Water vapor pressure used: 45");
      expect(result.steps.join(" ")).toContain("R used: 1");
    }
  });

  it("distinguishes total PEEP and respiratory-system compliance", () => {
    for (const slug of ["static-compliance", "dynamic-compliance"]) {
      const spec = getCalculator(slug)!;
      expect(spec.inputs.find((input) => input.name === "peep")?.label).toBe(
        "Total PEEP",
      );
      expect(spec.limitations.join(" ")).toContain("respiratory-system");
      expect(spec.editorial.status).toBe("clinical_review_required");
    }
  });
});
