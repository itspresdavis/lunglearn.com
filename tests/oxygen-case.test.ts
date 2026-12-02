import { describe, expect, it } from "vitest";
import { getSimulation } from "@/content/simulation-cases";
import { getLesson } from "@/content/curriculum";
import { isIndexable } from "@/lib/editorial";
import { applySimulationAction, startSimulation } from "@/lib/simulation";

describe("oxygenation case", () => {
  const scenario = getSimulation("oxygen-device")!;

  it("keeps the observation distinct from a predicted response or diagnosis", () => {
    expect(scenario.stem).toContain("88% on room air");
    expect(scenario.initial.SpO2).toContain("2 L/min");
    expect(scenario.assumptions.join(" ")).toMatch(
      /does not establish an exact inhaled FiO2/i,
    );
    expect(scenario.review?.limitations.join(" ")).toMatch(
      /SpO2 does not measure PaCO2/i,
    );
  });

  it("explains a poor choice and lets the learner reconsider the same decision", () => {
    const result = applySimulationAction(
      scenario,
      startSimulation(scenario),
      "leave",
    );
    expect("error" in result).toBe(false);
    if ("error" in result) return;
    expect(result.completed).toBe(false);
    expect(result.step).toBe(0);
    expect(result.log[0].explanation).toMatch(/reassess/i);
    const reconsidered = applySimulationAction(scenario, result, "mask");
    expect("error" in reconsidered).toBe(false);
    if ("error" in reconsidered) return;
    expect(reconsidered.completed).toBe(true);
    expect(reconsidered.log).toHaveLength(2);
  });

  it("links to a real follow-up lesson and remains a sourced clinical draft", () => {
    const lesson = getLesson(
      "gases-and-ventilation",
      "oxygen-content-and-delivery",
    );
    expect(lesson).toBeDefined();
    expect(
      scenario.review?.related.some(
        (item) => item.href === `/academy/${lesson?.course}/${lesson?.slug}`,
      ),
    ).toBe(true);
    expect(
      scenario.references.some(
        (item) =>
          item.url === "https://ginasthma.org/2026-gina-strategy-report/",
      ),
    ).toBe(true);
    expect(scenario.editorial.version).toBe(2);
    expect(scenario.editorial.status).toBe("clinical_review_required");
    expect(scenario.editorial.reviewer).toBeNull();
    expect(isIndexable(scenario)).toBe(false);
  });
});

describe("blood-gas case feedback", () => {
  it("explains the values without treating a normal pH as proof of compensation", () => {
    const scenario = getSimulation("abg-ward-round")!;
    const result = applySimulationAction(
      scenario,
      startSimulation(scenario),
      "fully",
    );
    expect("error" in result).toBe(false);
    if ("error" in result) return;
    expect(result.log[0].explanation).toMatch(
      /increased? in bicarbonate|increase in bicarbonate/i,
    );
    expect(result.log[0].explanation).toMatch(
      /would not prove complete compensation/i,
    );
    expect(scenario.editorial.version).toBe(2);
    expect(isIndexable(scenario)).toBe(false);
  });
});
