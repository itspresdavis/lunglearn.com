import { describe, expect, it } from "vitest";
import { getQuestion } from "@/content/questions";
import { isIndexable } from "@/lib/editorial";
import { questionChoiceFeedback } from "@/lib/question-feedback";
import { practiceTopics } from "@/lib/practice-topics";

describe("respiratory mechanics practice", () => {
  it("uses independently calculated answers for the two fictional examples", () => {
    const compliance = getQuestion("q19")!;
    const resistance = getQuestion("q20")!;
    expect(compliance.choices[compliance.answer]).toBe("25 mL/cm H2O");
    expect(400 / (24 - 8)).toBe(25);
    expect(resistance.choices[resistance.answer]).toBe("12");
    expect((36 - 30) / (30 / 60)).toBe(12);
  });

  it("offers sourced, review-pending questions with explanations for each distractor", () => {
    const topic = practiceTopics().find((item) => item.title === "Mechanics")!;
    for (const id of ["q18", "q19", "q20"]) {
      const item = getQuestion(id)!;
      expect(topic.questions).toContain(item);
      expect(item.editorial.status).toBe("clinical_review_required");
      expect(item.editorial.reviewer).toBeNull();
      expect(isIndexable(item)).toBe(false);
      expect(item.references.length).toBeGreaterThan(0);
      item.choices.forEach((_, index) => {
        if (index !== item.answer)
          expect(questionChoiceFeedback(item, index)).toBeTruthy();
      });
    }
  });
});
