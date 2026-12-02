import { describe, expect, it } from "vitest";
import { getLesson } from "@/content/curriculum";
import { isIndexable } from "@/lib/editorial";
import { lessonFeedback } from "@/lib/lesson-feedback";

const lesson = getLesson("foundations", "cardiopulmonary-terminology")!;

describe("cardiopulmonary terminology", () => {
  it("distinguishes low PaO2 from low content due to anemia", () => {
    const explanation = lesson.blocks
      .filter((block) => block.type === "p")
      .map((block) => block.text)
      .join(" ");
    expect(explanation).toContain(
      "abnormally low arterial oxygen partial pressure",
    );
    expect(explanation).toContain(
      "Anemia can reduce oxygen content even when PaO2 is normal",
    );
    expect(explanation).toContain(
      "does not establish adequate tissue oxygen delivery",
    );
    const hypoxemia = lesson.terms.find((term) => term.term === "Hypoxemia");
    expect(hypoxemia?.definition).toContain("PaO2");
    expect(hypoxemia?.definition).not.toContain("content");
  });

  it("provides source-linked reasoning for each answer while awaiting clinical review", () => {
    expect(lesson.editorial).toMatchObject({
      version: 2,
      status: "clinical_review_required",
      reviewer: null,
    });
    expect(isIndexable(lesson)).toBe(false);
    const sourceUrls = lesson.references.map((source) => source.url);
    for (const check of lesson.checks) {
      expect(sourceUrls).toContain(check.reference?.href);
      expect(check.choiceRationales).toHaveLength(check.choices.length);
      check.choices.forEach((_, index) => {
        const feedback = lessonFeedback(check, index);
        expect(feedback?.correct).toBe(index === check.answer);
        expect(feedback?.rationale?.length).toBeGreaterThan(20);
      });
    }
  });
});
