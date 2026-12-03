import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  interpretAcidBase,
  acidBaseConsistency,
  EDUCATIONAL_PH_TOLERANCE,
  type AcidBaseInput,
} from "@/lib/acid-base";
import {
  abgCasePresentation,
  advanceAbg,
  requiresAbgResetConfirmation,
  startAbgCase,
} from "@/lib/abg-session";
import { lessonFeedback } from "@/lib/lesson-feedback";
import { abgCases, abgLab } from "@/content/abg-lab";
import { abgLesson } from "@/content/abg-lesson";
import { AbgLaboratory } from "@/components/learning/abg-laboratory";
import { CalculatorForm } from "@/components/calculators/calculator-form";
import { Blocks } from "@/components/prose";
import { isIndexable, publishBlockers } from "@/lib/editorial";
import { indexablePaths, queryCatalog } from "@/lib/catalog";
import { publicationRecords } from "@/lib/publication-records";
import { getTopicPath } from "@/content/topic-paths";
import { generateMetadata } from "@/app/practice/abg/page";
import { getCalculator } from "@/content/tools";
import { calculate } from "@/lib/calculator-session";

function report(input: AcidBaseInput) {
  const result = interpretAcidBase({
    bicarbonateSource: "blood-gas",
    ...input,
  });
  if (!result.ok) throw new Error(result.error);
  return result;
}

describe("acid-base relationships (independent teaching examples)", () => {
  it("checks the textbook 20:1 ratio without rounding intermediate calculations", () => {
    const result = acidBaseConsistency({ pH: 7.4, paCO2: 40, bicarbonate: 24 });
    expect(result.impliedPH).toBeCloseTo(7.401, 3);
    expect(result.calculatedBicarbonate).toBeCloseTo(23.94, 2);
    expect(result.needsReconciliation).toBe(false);
  });
  it.each([
    [7.4, 40, 24, "within-intervals"],
    [7.26, 60, 26, "respiratory-acidosis"],
    [7.34, 60, 31, "respiratory-acidosis"],
    [7.48, 30, 22, "respiratory-alkalosis"],
    [7.42, 30, 19, "indeterminate"],
    [7.29, 26, 12, "metabolic-acidosis"],
    [7.5, 48, 36, "metabolic-alkalosis"],
    [7.1, 60, 18, "mixed-acidosis"],
    [7.7, 25, 30, "mixed-alkalosis"],
    [7.4, 60, 36, "indeterminate"],
    [7.35, 45, 24, "within-intervals"],
    [7.45, 35, 23.5, "within-intervals"],
  ])(
    "classifies pH %s / PaCO2 %s / bicarbonate %s cautiously",
    (pH, paCO2, bicarbonate, pattern) => {
      expect(report({ pH, paCO2, bicarbonate }).pattern).toBe(pattern);
    },
  );
  it("withholds classification for incoherent values but preserves explanatory calculations", () => {
    const result = report({ pH: 7.4, paCO2: 60, bicarbonate: 12 });
    expect(result.pattern).toBe("reconcile-inputs");
    expect(result.consistency.impliedPH).toBeCloseTo(6.924, 3);
    expect(result.compensation).toEqual([]);
    expect(result.details.join(" ")).toContain(
      "not a validated diagnostic threshold",
    );
    expect(result.details.join(" ")).toContain(
      "Rounding and analyzer conventions",
    );
  });
  it.each(["chemistry", "unknown", undefined] as const)(
    "withholds a pattern when the arterial bicarbonate source is %s",
    (bicarbonateSource) => {
      const result = report({
        pH: 7.29,
        paCO2: 26,
        bicarbonate: 12,
        bicarbonateSource,
      });
      expect(result.consistency.impliedPH).toBeCloseTo(7.287, 3);
      expect(result.consistency.needsReconciliation).toBe(false);
      expect(result.pattern).toBe("reconcile-inputs");
      expect(result.compensation).toEqual([]);
      expect(result.details.join(" ")).toContain(
        "even when the samples are collected together",
      );
    },
  );
  it("explains when an indeterminate pH lies outside the teaching interval", () => {
    const result = report({ pH: 7.349, paCO2: 45, bicarbonate: 24 });
    expect(result.consistency.impliedPH).toBeCloseTo(7.35, 3);
    expect(result.pattern).toBe("indeterminate");
    expect(result.details.join(" ")).toContain(
      "falls outside the teaching interval",
    );
  });
  it("applies the explicit educational tolerance to unrounded differences", () => {
    const implied = 6.1 + Math.log10(20);
    expect(
      acidBaseConsistency({
        pH: implied + EDUCATIONAL_PH_TOLERANCE - 0.001,
        paCO2: 40,
        bicarbonate: 24,
      }).needsReconciliation,
    ).toBe(false);
    expect(
      acidBaseConsistency({
        pH: implied + EDUCATIONAL_PH_TOLERANCE + 0.001,
        paCO2: 40,
        bicarbonate: 24,
      }).needsReconciliation,
    ).toBe(true);
  });
  it("computes independent acute/chronic respiratory bands", () => {
    expect(
      report({ pH: 7.26, paCO2: 60, bicarbonate: 26 }).compensation.map(
        ({ low, high }) => [low, high],
      ),
    ).toEqual([
      [26, 28],
      [30, 32],
    ]);
    expect(
      report({ pH: 7.48, paCO2: 30, bicarbonate: 22 }).compensation.map(
        ({ low, high }) => [low, high],
      ),
    ).toEqual([
      [22, 23],
      [19, 20],
    ]);
  });
  it.each([
    [7.29, 26, "inside"],
    [7.1, 40, "above"],
    [7.45, 18, "indeterminate"],
    [7.32, 24, "inside"],
    [7.25, 28, "inside"],
  ])(
    "compares Winter's response at pH %s and CO2 %s",
    (pH, paCO2, expectation) => {
      const result = report({ pH, paCO2, bicarbonate: 12 });
      if (expectation === "indeterminate")
        expect(result.pattern).toBe("indeterminate");
      else {
        expect(result.compensation[0]).toMatchObject({
          low: 24,
          high: 28,
          unit: "mm Hg",
        });
        expect(result.details.join(" ")).toContain(
          `${expectation} Winter's band`,
        );
      }
    },
  );
  it("recognizes a below-band response when pH remains acidemic", () => {
    const result = report({ pH: 7.32, paCO2: 20, bicarbonate: 10 });
    expect(result.details.join(" ")).toContain("below Winter's band");
  });
  it("compares fractional PaCO2 with Winter's original limits before rounding for display", () => {
    // 1.5 × 12.004 + 8 ± 2 gives 24.006–28.006 mm Hg, not 24.01–28.01.
    const nearLower = report({ pH: 7.32, paCO2: 24.008, bicarbonate: 12.004 });
    expect(nearLower.details.join(" ")).toContain("inside Winter's band");
    const nearUpper = report({ pH: 7.25, paCO2: 28.008, bicarbonate: 12.004 });
    expect(nearUpper.details.join(" ")).toContain("above Winter's band");
    expect(nearUpper.details.join(" ")).toContain("24.01–28.01 mm Hg");
    expect(nearUpper.details.join(" ")).toContain("uses unrounded limits");
  });
  it("keeps metabolic alkalosis estimates and their extrapolation limit together", () => {
    const result = report({ pH: 7.5, paCO2: 48, bicarbonate: 36 });
    expect(result.compensation[0]).toMatchObject({ low: 47.2, high: 49 });
    expect(result.details.join(" ")).toContain("55 mm Hg");
    expect(result.details.join(" ")).toContain(
      "not a validated prediction interval",
    );
  });
  it("withholds extrapolated metabolic alkalosis estimates without treating the limit as a diagnosis", () => {
    // Independently calculated: 40 + 0.75 × (44 − 24) = 55 mm Hg.
    const atLimit = report({ pH: 7.53, paCO2: 55, bicarbonate: 44 });
    expect(atLimit.compensation[0]).toMatchObject({ low: 52, high: 55 });
    // 40 + 0.75 × (44.004 − 24) = 55.003, which rounds to 55.00.
    const aboveLimit = report({ pH: 7.53, paCO2: 55, bicarbonate: 44.004 });
    expect(aboveLimit.pattern).toBe("metabolic-alkalosis");
    expect(aboveLimit.compensation).toEqual([]);
    expect(aboveLimit.details.join(" ")).toContain("not a diagnostic cutoff");
    const extreme = report({ pH: 7.57, paCO2: 80, bicarbonate: 70 });
    expect(extreme.compensation).toEqual([]);
    expect(extreme.details.join(" ")).not.toContain("67.6–74.5");
    const mixed = report({ pH: 7.74, paCO2: 34, bicarbonate: 44.004 });
    expect(mixed.pattern).toBe("mixed-alkalosis");
    expect(mixed.compensation).toEqual([]);
  });
  it("carries the warning through to the calculator and keeps its revision under review", () => {
    const calculator = getCalculator("acid-base");
    expect(calculator).toBeDefined();
    const output = calculate(calculator!, {
      pH: "7.57",
      paCO2: "80",
      bicarbonate: "70",
      bicarbonateSource: "blood-gas",
    });
    expect(output.ok).toBe(true);
    if (!output.ok) return;
    expect(output.steps.join(" ")).toContain("No metabolic alkalosis estimate");
    expect(output.steps.join(" ")).not.toContain("67.6–74.5");
    expect(calculator!.editorial.version).toBe(5);
    expect(calculator!.editorial.status).toBe("clinical_review_required");
    expect(isIndexable(calculator!)).toBe(false);
  });
  it("routes the public calculator's bicarbonate source into the same-sample guard", () => {
    const calculator = getCalculator("acid-base")!;
    const form = renderToStaticMarkup(<CalculatorForm spec={calculator} />);
    expect(form).toContain("Bicarbonate source<select");
    expect(form).toContain('value="chemistry"');
    expect(form).toContain('value="blood-gas"');
    const inputs = { pH: "7.29", paCO2: "26", bicarbonate: "12" };
    const chemistry = calculate(calculator, {
      ...inputs,
      bicarbonateSource: "chemistry",
    });
    const arterial = calculate(calculator, {
      ...inputs,
      bicarbonateSource: "blood-gas",
    });
    const missing = calculate(calculator, inputs);
    expect(chemistry).toMatchObject({
      ok: true,
      reading: expect.stringContaining("Reconcile these inputs"),
    });
    expect(missing).toEqual(chemistry);
    expect(arterial).toMatchObject({
      ok: true,
      reading: expect.stringContaining("metabolic acidosis teaching pattern"),
    });
    if (!chemistry.ok || !arterial.ok)
      throw new Error("Expected teaching calculations");
    expect(chemistry.steps.join(" ")).not.toContain("Winter's estimate");
    expect(arterial.steps.join(" ")).toContain(
      "Winter's estimate for PaCO2: 24–28 mm Hg",
    );
  });
  it.each([
    { pH: NaN, paCO2: 40, bicarbonate: 24 },
    { pH: 7.4, paCO2: Infinity, bicarbonate: 24 },
    { pH: 6.49, paCO2: 40, bicarbonate: 24 },
    { pH: 7.91, paCO2: 40, bicarbonate: 24 },
    { pH: 7.4, paCO2: 4, bicarbonate: 24 },
    { pH: 7.4, paCO2: 151, bicarbonate: 24 },
    { pH: 7.4, paCO2: 40, bicarbonate: 0 },
    { pH: 7.4, paCO2: 40, bicarbonate: 81 },
  ])("rejects invalid inputs before logarithms: %j", (input) =>
    expect(interpretAcidBase(input).ok).toBe(false),
  );
});

describe("ABG practice state and teaching integrity", () => {
  const item = abgCases[0];
  it("does not reveal authored interpretations in independent sample labels until review", () => {
    const revealingSample = abgCases.find(
      (sample) => sample.id === "mixed-response",
    )!;
    const index = abgCases.indexOf(revealingSample);
    expect(
      abgCasePresentation(revealingSample, index, "independent", false),
    ).toEqual({
      selectionLabel: "Sample 3",
      title: "Sample 3",
      showObjective: false,
    });
    expect(
      abgCasePresentation(revealingSample, index, "independent", true),
    ).toEqual({
      selectionLabel: "Sample 3",
      title: "Notice a second process",
      showObjective: true,
    });
    expect(
      abgCasePresentation(revealingSample, index, "guided", false),
    ).toEqual({
      selectionLabel: "3. Notice a second process",
      title: "Notice a second process",
      showObjective: true,
    });
    for (const [position, sample] of abgCases.entries()) {
      const labels = abgCasePresentation(
        sample,
        position,
        "independent",
        false,
      );
      expect(labels.selectionLabel).not.toContain(sample.title);
      expect(labels.title).not.toContain(sample.title);
    }
  });
  it("protects selected answers before restarting or switching an unfinished sample", () => {
    const initial = startAbgCase(item);
    expect(requiresAbgResetConfirmation(initial)).toBe(false);
    const answered = advanceAbg(item, initial, { type: "answer", choice: 0 });
    expect(requiresAbgResetConfirmation(answered)).toBe(true);
    expect(requiresAbgResetConfirmation({ ...answered, complete: true })).toBe(
      false,
    );
    expect(
      requiresAbgResetConfirmation(startAbgCase(item, "independent")),
    ).toBe(false);
  });
  it("requires an answer and review before guided advancement", () => {
    const state = startAbgCase(item);
    expect(advanceAbg(item, state, { type: "submit" })).toEqual(state);
    expect(advanceAbg(item, state, { type: "next" })).toEqual(state);
    const answered = advanceAbg(item, state, { type: "answer", choice: 1 });
    const review = advanceAbg(item, answered, { type: "submit" });
    expect(review.reviewing).toBe(true);
    expect(advanceAbg(item, review, { type: "answer", choice: 0 })).toEqual(
      review,
    );
    expect(lessonFeedback(item.steps[0], review.answers[0])?.rationale).toBe(
      item.steps[0].choiceRationales[1],
    );
    expect(advanceAbg(item, review, { type: "next" }).step).toBe(1);
  });
  it("completes every authored sample, preserves decisions and restarts all state", () => {
    for (const sample of abgCases) {
      let state = startAbgCase(sample);
      for (const question of sample.steps) {
        state = advanceAbg(sample, state, {
          type: "answer",
          choice: question.answer,
        });
        state = advanceAbg(sample, state, { type: "submit" });
        state = advanceAbg(sample, state, { type: "next" });
      }
      expect(state.complete).toBe(true);
      expect(state.answers).toEqual(sample.steps.map((q) => q.answer));
      expect(advanceAbg(sample, state, { type: "restart" })).toEqual(
        startAbgCase(sample),
      );
    }
  });
  it("delays independent feedback, allows answer revisions and requires every answer", () => {
    let state = startAbgCase(item, "independent");
    expect(advanceAbg(item, state, { type: "submit" }).complete).toBe(false);
    for (let i = 0; i < item.steps.length; i++) {
      state = advanceAbg(item, state, { type: "answer", choice: 0 });
      state = advanceAbg(item, state, { type: "next" });
      expect(state.reviewing).toBe(false);
    }
    state = advanceAbg(item, state, { type: "previous" });
    state = advanceAbg(item, state, { type: "answer", choice: 2 });
    state = advanceAbg(item, state, { type: "submit" });
    expect(state.complete).toBe(true);
    expect(state.answers[2]).toBe(2);
    expect(advanceAbg(item, state, { type: "restart" }).mode).toBe(
      "independent",
    );
  });
  it("rejects invalid actions and cross-case state", () => {
    const state = startAbgCase(item);
    for (const choice of [-1, 99, NaN, 0.5])
      expect(advanceAbg(item, state, { type: "answer", choice })).toBe(state);
    expect(advanceAbg(abgCases[1], state, { type: "answer", choice: 0 })).toBe(
      state,
    );
    expect(
      advanceAbg(item, { ...state, step: 9 }, { type: "submit" }).complete,
    ).toBe(false);
  });
  it("keeps authored samples coherent, versioned, uniquely identified and explained per choice", () => {
    expect(new Set(abgCases.map((sample) => sample.id)).size).toBe(
      abgCases.length,
    );
    for (const sample of abgCases) {
      expect(report(sample.sample).consistency.needsReconciliation).toBe(false);
      expect(sample.version).toBeGreaterThan(0);
      expect(new Set(sample.steps.map((step) => step.id)).size).toBe(
        sample.steps.length,
      );
      for (const question of sample.steps) {
        expect(question.choiceRationales).toHaveLength(question.choices.length);
        question.choices.forEach((_, index) =>
          expect(lessonFeedback(question, index)?.rationale).toBe(
            question.choiceRationales[index],
          ),
        );
      }
    }
  });
  it("provides guest controls, units and temporary-state disclosure without account operations", () => {
    const html = renderToStaticMarkup(<AbgLaboratory cases={abgCases} />);
    expect(html).toContain("Restart sample");
    expect(html).toContain("Answers last only on this page");
    expect(html).toContain("mm Hg");
    expect(html).toContain("mEq/L");
    expect(html).toContain("abg-sample-compact");
    expect(html).toContain("aria-labelledby=");
    expect(html).not.toContain("/sign-in");
  });
  it("keeps lab and revised lesson in editorial inventory but out of indexing", () => {
    for (const content of [abgLab, abgLesson]) {
      expect(isIndexable(content)).toBe(false);
      expect(publishBlockers(content).length).toBeGreaterThan(0);
      expect(content.editorial.reviewer).toBeNull();
    }
    expect(generateMetadata().robots).toEqual({ index: false, follow: true });
    expect(indexablePaths()).not.toContain(abgLab.href);
    expect(
      publicationRecords().some((record) => record.href === abgLab.href),
    ).toBe(true);
  });
  it("connects the free lab from the blood-gas sequence and search", () => {
    expect(getTopicPath("blood-gases")?.steps[1].href).toBe(abgLab.href);
    expect(queryCatalog("ABG").some((hit) => hit.href === abgLab.href)).toBe(
      true,
    );
  });
  it("renders structured lesson content as escaped React text", () => {
    const html = renderToStaticMarkup(
      <Blocks
        blocks={[
          {
            type: "equation",
            title: "Example",
            text: "<script>alert(1)</script>",
            caption: "Text only",
          },
          {
            type: "worked",
            title: "Work",
            steps: ["<img src=x onerror=alert(1)>"],
          },
        ]}
      />,
    );
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
  });
});
