import { describe, expect, it } from "vitest";
import { questions, practiceForms } from "@/content/questions";
import { questionQualityIssues } from "@/lib/question-quality";

describe("question authoring safeguards", () => {
  it("requires the existing bank to have unique, complete, source-linked items", () => {
    expect(questionQualityIssues(questions)).toEqual([]);
  });

  it("keeps the standalone respiratory acidosis example internally consistent", () => {
    const question = questions.find((item) => item.id === "q6")!;
    const values = question.stem.match(
      /pH ([\d.]+), PaCO₂ ([\d.]+) mm Hg and HCO₃⁻ ([\d.]+) mEq\/L/,
    );
    expect(values).not.toBeNull();
    const [ph, carbonDioxide, bicarbonate] = values!.slice(1).map(Number);
    expect(ph).toBeCloseTo(
      6.1 + Math.log10(bicarbonate / (0.03 * carbonDioxide)),
      2,
    );
    expect(question.choices[question.answer]).toBe(
      "Respiratory acidosis with an acute compensation pattern",
    );
    expect(
      question.references.some((reference) =>
        reference.source.includes("Merck"),
      ),
    ).toBe(true);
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
});
