import { describe, expect, it } from "vitest";
import { getLesson, findLesson } from "@/content/curriculum";
import {
  airwayResistance,
  staticCompliance,
  timeConstant,
} from "@/lib/calculators";
import { isIndexable } from "@/lib/editorial";
import { lessonFeedback } from "@/lib/lesson-feedback";

const lesson = getLesson("cardiopulmonary", "mechanics-of-breathing")!;

describe("breathing mechanics lesson", () => {
  it("keeps the materially revised lesson under clinical review", () => {
    expect(lesson.editorial).toMatchObject({
      version: 2,
      status: "clinical_review_required",
      reviewer: null,
    });
    expect(isIndexable(lesson)).toBe(false);
    expect(lesson.references.map((reference) => reference.url)).toEqual(
      expect.arrayContaining([
        "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing",
        "https://pubmed.ncbi.nlm.nih.gov/4008404/",
      ]),
    );
    for (const prerequisite of lesson.prerequisites ?? []) {
      expect(findLesson(prerequisite)?.access).toBe("free");
    }
  });

  it("matches the independent worked-example values and unit conversion", () => {
    const compliance = staticCompliance(500, 25, 5);
    const resistance = airwayResistance(35, 25, 60);
    expect(compliance.ok && compliance.value).toBe(25);
    expect(resistance.ok && resistance.value).toBe(10);
    // 10 cm H2O/(L/s) × 0.025 L/cm H2O = 0.25 seconds.
    const tau = timeConstant(10, 25);
    expect(tau.ok && tau.value).toBe(0.25);
    const example = lesson.example?.steps.join(" ") ?? "";
    expect(example).toContain("25 mL/cm H2O");
    expect(example).toContain("10 cm H2O/(L/s)");
    expect(example).toContain("60 L/min to 1 L/s");
  });

  it("offers a source and meaningful feedback for every choice", () => {
    expect(lesson.checks).toHaveLength(4);
    for (const check of lesson.checks) {
      expect(check.reference?.href).toMatch(/^https:\/\//);
      expect(check.choiceRationales).toHaveLength(check.choices.length);
      check.choices.forEach((_, choice) => {
        const feedback = lessonFeedback(check, choice);
        expect(feedback?.correct).toBe(choice === check.answer);
        expect(feedback?.rationale).toBeTruthy();
      });
    }
  });
});
