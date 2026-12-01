import { describe, expect, it } from "vitest";
import { getQuestion } from "@/content/questions";
import { isIndexable } from "@/lib/editorial";
import { questionChoiceFeedback } from "@/lib/question-feedback";

describe("asthma question correction", () => {
  it("places the heart rate in context without calling 96 tachycardia", () => {
    const question = getQuestion("q11")!;
    const selected = question.choices.findIndex((choice) =>
      choice.includes("heart rate of 96"),
    );
    expect(selected).toBeGreaterThanOrEqual(0);
    expect(selected).not.toBe(question.answer);
    const feedback = questionChoiceFeedback(question, selected);
    expect(feedback).toContain("alongside the person's other observations");
    expect(feedback).toContain("silent chest");
    expect(feedback).not.toMatch(/tachycardia/i);
    expect(question.editorial.version).toBe(2);
    expect(question.editorial.status).toBe("clinical_review_required");
    expect(question.editorial.reviewer).toBeNull();
    expect(isIndexable(question)).toBe(false);
    expect(question.references[0].url).toContain("GINA-Summary-Guide-2026");
  });
});
