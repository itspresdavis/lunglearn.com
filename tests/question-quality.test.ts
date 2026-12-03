import { describe, expect, it } from "vitest";
import { getQuestion, questions, practiceForms } from "@/content/questions";
import { questionQualityIssues } from "@/lib/question-quality";

describe("question authoring safeguards", () => {
  it("requires the existing bank to have unique, complete, source-linked items", () => {
    expect(questionQualityIssues(questions)).toEqual([]);
  });

  it("detects duplicate, incomplete and malformed draft items before publication", () => {
    const original = questions[0];
    const broken = {
      ...original,
      choices: ["Same", " same ", ""],
      answer: 8,
      whyWrong: [""],
      explanation: " ",
      references: [{ title: "bad", source: "bad", url: "javascript:alert(1)" }],
      editorial: { ...original.editorial, version: 0 },
    };
    const issues = questionQualityIssues([original, broken]).join("\n");
    for (const finding of [
      "duplicate id",
      "duplicate stem",
      "invalid content version",
      "choices must",
      "invalid answer index",
      "missing correct-answer explanation",
      "incomplete choice rationales",
      "invalid HTTPS reference",
    ]) {
      expect(issues).toContain(finding);
    }
  });

  it("keeps each authored form internally consistent with the question inventory", () => {
    const ids = new Set(questions.map((item) => item.id));
    expect(new Set(practiceForms.map((form) => form.id)).size).toBe(
      practiceForms.length,
    );
    for (const form of practiceForms) {
      expect(form.questionIds.length).toBeGreaterThan(0);
      expect(new Set(form.questionIds).size).toBe(form.questionIds.length);
      expect(form.questionIds.every((id) => ids.has(id))).toBe(true);
    }
  });

  it.each([
    ["q3", 1],
    ["q4", 1],
    ["q5", 1],
    ["q6", 1],
    ["q7", 0],
    ["q9", 1],
    ["q10", 1],
    ["q12", 1],
    ["q14", 1],
    ["q15", 0],
    ["q19", 0],
  ] as const)(
    "records revision of %s without changing its answer index",
    (id, answer) => {
      expect(getQuestion(id)).toMatchObject({
        answer,
        editorial: {
          version: 2,
          status: "clinical_review_required",
          reviewer: null,
        },
      });
    },
  );

  it("keeps the revised oxygen-content and blood-gas examples internally consistent", () => {
    const oxygenContent = (hemoglobin: number) =>
      (1.34 * hemoglobin * 0.98 + 0.003 * 100).toFixed(1);
    expect(getQuestion("q5")?.explanation).toContain(
      `${oxygenContent(7)} mL O₂/dL`,
    );
    expect(getQuestion("q5")?.explanation).toContain(
      `${oxygenContent(15)} mL O₂/dL`,
    );
    const pH = (6.1 + Math.log10(26 / (0.03 * 60))).toFixed(2);
    expect(getQuestion("q6")?.stem).toContain(`pH ${pH}`);
  });
});
