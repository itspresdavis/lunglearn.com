import { describe, expect, it } from "vitest";
import { getQuestion, practiceForms } from "@/content/questions";
import { isIndexable, publishBlockers } from "@/lib/editorial";
import { questionChoiceFeedback } from "@/lib/question-feedback";
import { getPracticeTopic } from "@/lib/practice-topics";

describe("cardiopulmonary circulation practice", () => {
  const ids = ["q13", "q14", "q15", "q16", "q17"];

  it("offers all five questions freely in one focused session, with an explanation for each distractor", () => {
    const topic = getPracticeTopic("cardiopulmonary-circulation");
    expect(topic?.questions.map((question) => question.id)).toEqual(ids);
    for (const id of ids) {
      const question = getQuestion(id)!;
      expect(question.access).toBe("free");
      expect(question.explanation.trim()).not.toBe("");
      question.choices.forEach((_, index) => {
        if (index === question.answer) {
          expect(questionChoiceFeedback(question, index)).toBeNull();
        } else {
          expect(questionChoiceFeedback(question, index)?.trim()).toBeTruthy();
        }
      });
    }
  });

  it("uses independently checked examples and preserves the original 12-item form", () => {
    expect(getQuestion("q13")?.choices[getQuestion("q13")!.answer]).toContain(
      "pulmonary veins → left atrium",
    );
    expect(getQuestion("q14")?.answer).toBe(1);
    expect(getQuestion("q15")?.choices[getQuestion("q15")!.answer]).toBe(
      `${(75 * 64) / 1000} L/min`,
    );
    expect(getQuestion("q16")?.choices[getQuestion("q16")!.answer]).toBe(
      `${3 * 20 * 10} mL O2/min`,
    );
    expect(getQuestion("q17")?.choices[getQuestion("q17")!.answer]).toBe(
      `${(32 - 12) / 5} Wood units`,
    );
    const existingForm = practiceForms.find(
      (form) => form.id === "short-form-premium",
    )!;
    expect(existingForm.title).toBe("12-item practice form");
    expect(existingForm.questionIds).toEqual(
      Array.from({ length: 12 }, (_, index) => `q${index + 1}`),
    );
  });

  it("does not mistake source verification for qualified review or indexable publication", () => {
    for (const id of ids) {
      const question = getQuestion(id)!;
      expect(question.references.length).toBeGreaterThan(0);
      expect(question.editorial.status).toBe("clinical_review_required");
      expect(question.editorial.version).toBe(
        id === "q14" || id === "q15" ? 2 : 1,
      );
      expect(question.editorial.reviewer).toBeNull();
      expect(isIndexable(question)).toBe(false);
      expect(publishBlockers(question)).toContain(
        "Clinical content cannot be published until a named reviewer approves it.",
      );
    }
  });
});
