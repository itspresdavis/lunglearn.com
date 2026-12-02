import { describe, expect, it } from "vitest";
import { getLesson } from "@/content/curriculum";
import { predictedBodyWeight } from "@/lib/calculators";
import { isIndexable } from "@/lib/editorial";
import { lessonFeedback } from "@/lib/lesson-feedback";

const lesson = getLesson(
  "gases-and-ventilation",
  "introduction-to-invasive-ventilation",
)!;

describe("introduction to invasive ventilation", () => {
  it("keeps the revised content under clinical review and out of indexing", () => {
    expect(lesson.editorial).toMatchObject({
      version: 3,
      status: "clinical_review_required",
      reviewer: null,
    });
    expect(isIndexable(lesson)).toBe(false);
    expect(lesson.prerequisites).toContain("mechanics-of-breathing");
  });

  it("gives the independently calculated predicted-weight example without calling it an order", () => {
    // 50 + 0.91 × (180 − 152.4) = 75.116 kg; 6 × 75.116 = 450.696 mL.
    const result = predictedBodyWeight("male", 180);
    expect(result.ok && result.value).toBe(75.12);
    expect(lesson.example?.steps.join(" ")).toContain("75.1 kg");
    expect(lesson.example?.steps.join(" ")).toContain("451 mL");
    expect(lesson.example?.steps.join(" ")).toContain(
      "this lesson does not answer",
    );
  });

  it("offers a relevant source and answer-specific feedback for every choice", () => {
    expect(lesson.checks.length).toBeGreaterThanOrEqual(4);
    const sourceUrls = lesson.references.map((source) => source.url);
    for (const check of lesson.checks) {
      // The ARDS Network DOI and PubMed page identify the same study.
      expect(
        sourceUrls.includes(check.reference?.href ?? "") ||
          check.reference?.href === "https://pubmed.ncbi.nlm.nih.gov/10793162/",
      ).toBe(true);
      expect(check.choiceRationales).toHaveLength(check.choices.length);
      check.choices.forEach((_, index) => {
        const feedback = lessonFeedback(check, index);
        expect(feedback?.correct).toBe(index === check.answer);
        expect(feedback?.rationale?.length).toBeGreaterThan(20);
      });
    }
  });
});
