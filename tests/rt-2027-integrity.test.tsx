import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Guide2027, { metadata } from "@/app/board-prep/2027/page";
import BoardPrep from "@/app/board-prep/page";
import { RT_2027, RT_2027_SOURCE } from "@/content/rt-exam-2027";
import {
  aaGradient,
  oxygenContent,
  oxygenDelivery,
  pfRatio,
  rapidShallowBreathingIndex,
  wintersFormula,
} from "@/lib/calculators";
import { getCalculator } from "@/content/tools";
import { getQuestion, practiceForms } from "@/content/questions";
import { questionChoiceFeedback } from "@/lib/question-feedback";

const sum = (items: readonly { readonly count: number }[]) =>
  items.reduce((total, item) => total + item.count, 0);

describe("NBRC January 2027 exam guide", () => {
  it("reconciles the official scored, pretest, breadth, depth and scenario distributions", () => {
    expect(RT_2027.totalQuestions).toBe(185);
    expect(RT_2027.scoredQuestions + RT_2027.pretestQuestions).toBe(185);
    expect(RT_2027.breadthQuestions + RT_2027.clinicalJudgmentQuestions).toBe(
      160,
    );
    expect(sum(RT_2027.breadthDomains)).toBe(100);
    expect(sum(RT_2027.clinicalJudgmentTasks)).toBe(60);
    expect(sum(RT_2027.clinicalJudgmentPatients)).toBe(60);
    expect(sum(RT_2027.clinicalJudgmentSettings)).toBe(60);
    expect(RT_2027.pediatricScoredMinimum).toBe(15);
    expect(RT_2027.pediatricScoredMaximum).toBe(18);
    expect(RT_2027.durationMinutes).toBe(240);
  });

  it("links the source and real free tools without suggesting official approval", () => {
    const guide = renderToStaticMarkup(<Guide2027 />);
    const board = renderToStaticMarkup(<BoardPrep />);
    expect(RT_2027_SOURCE).toContain("nbrc.org");
    expect(guide).toContain("185");
    expect(guide).toContain("qualified human review");
    expect(guide).toContain("not proof of objective-by-objective");
    expect(guide).toContain('href="/practice/abg"');
    expect(guide).toContain('href="/practice/ventilation"');
    expect(guide).toContain('href="/simulations"');
    expect(board).toContain('href="/board-prep/2027"');
    expect(guide).toContain('href="/board-prep/forms/clinical-guidance-2024"');
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});

describe("two source-grounded clinical-guidance practice items", () => {
  it("keeps item counts honest and separates the legacy 12-question set", () => {
    const recent = practiceForms.find(
      (form) => form.id === "clinical-guidance-2024",
    );
    expect(recent?.access).toBe("free");
    expect(recent?.questionIds).toEqual(["q13", "q14"]);
    expect(
      practiceForms.find((form) => form.id === "short-form-premium")
        ?.questionIds,
    ).toHaveLength(12);
    expect(getQuestion("q7")?.stem).toContain("December 31, 2026");
  });

  it("provides referenced draft explanations for every incorrect answer", () => {
    for (const id of ["q13", "q14"]) {
      const question = getQuestion(id);
      expect(question).toBeDefined();
      if (!question) throw new Error("Missing reviewed-item candidate");
      expect(question.editorial.status).toBe("clinical_review_required");
      expect(question.choices).toHaveLength(4);
      expect(question.references).not.toHaveLength(0);
      for (let choice = 0; choice < question.choices.length; choice += 1) {
        if (choice !== question.answer)
          expect(
            questionChoiceFeedback(question, choice)?.length,
          ).toBeGreaterThan(15);
      }
    }
  });
});

describe("independent calculations and clinical context", () => {
  it("uses unrounded alveolar PO2 for the final A-a subtraction", () => {
    const input = {
      fiO2Fraction: 0.4265,
      paCO2: 47.62371,
      paO2: 70.7761,
    };
    const expected =
      input.fiO2Fraction * (760 - 47) - input.paCO2 / 0.8 - input.paO2;
    expect(aaGradient(input)).toMatchObject({
      ok: true,
      value: Math.round((expected + Number.EPSILON) * 100) / 100,
    });
  });

  it("keeps oxygen content, oxygen delivery and Winter's formula dimensionally consistent", () => {
    expect(oxygenContent(15, 1, 100)).toMatchObject({
      ok: true,
      value: 20.41,
      unit: "mL/dL",
    });
    expect(oxygenDelivery(20, 5)).toMatchObject({
      ok: true,
      value: 1000,
      unit: "mL/min",
    });
    expect(wintersFormula(12)).toMatchObject({
      ok: true,
      value: 26,
      unit: "mm Hg",
    });
  });

  it("teaches the 2024 global ARDS definition and 2024 SBT guidance alongside historical landmarks", () => {
    const pf = pfRatio(80, 0.8);
    const rsbi = rapidShallowBreathingIndex(30, 300);
    expect(pf.ok && pf.reading).toContain("2024 Global Definition");
    expect(pf.ok && pf.reading).toContain("does not establish ARDS");
    expect(rsbi.ok && rsbi.reading).toContain("2024 AARC");
    expect(rsbi.ok && rsbi.reading).toContain("not an SBT-readiness rule");
    const pfReference = getCalculator("pf-ratio");
    const rsbiReference = getCalculator("rsbi");
    expect(
      pfReference?.references.some((source) =>
        source.url.includes("202303-0558WS"),
      ),
    ).toBe(true);
    expect(
      rsbiReference?.references.some((source) => source.url.includes("11735")),
    ).toBe(true);
  });
});
