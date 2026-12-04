import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AbgQuickDrill } from "@/app/practice/abg/quick/abg-quick-drill";
import { metadata } from "@/app/practice/abg/quick/page";
import { quickAbgCases, quickAbgReferences } from "@/content/abg-quick";
import {
  advanceQuickAbg,
  quickAbgChoices,
  startQuickAbg,
} from "@/lib/abg-quick";

describe("quick arterial blood gas teaching", () => {
  it("serves eight distinct samples with all answer choices represented", () => {
    expect(quickAbgCases).toHaveLength(8);
    expect(new Set(quickAbgCases.map((item) => item.id)).size).toBe(8);
    expect(new Set(quickAbgCases.map((item) => item.answer))).toEqual(
      new Set(Object.keys(quickAbgChoices)),
    );
  });

  // Source-derived fixtures. See the ABG clinical review packet for the working.
  it.each([
    [
      "respiratory-pattern",
      7.26,
      60,
      26,
      "respiratory-acidosis",
      "primary",
      "26–28 mEq/L",
    ],
    [
      "expected-response",
      7.29,
      26,
      12,
      "metabolic-acidosis",
      "compensation",
      "24–28 mm Hg",
    ],
    [
      "brief-respiratory-alkalosis",
      7.48,
      32,
      23,
      "respiratory-alkalosis",
      "primary",
      "22.4–23.2 mEq/L",
    ],
    [
      "within-teaching-intervals",
      7.4,
      40,
      24,
      "within-intervals",
      "primary",
      "oxygenation",
    ],
    [
      "metabolic-alkalosis",
      7.5,
      48,
      36,
      "metabolic-alkalosis",
      "compensation",
      "47.2–49 mm Hg",
    ],
    ["mixed-response", 7.1, 40, 12, "mixed-acidosis", "mixed", "24–28 mm Hg"],
    ["normal-ph", 7.4, 60, 36, "no-single-process", "mixed", "30–32 mEq/L"],
    [
      "mixed-alkalosis",
      7.62,
      30,
      30,
      "mixed-alkalosis",
      "mixed",
      "43.6–44.5 mm Hg",
    ],
  ] as const)(
    "uses coherent arterial values and the sourced answer for %s",
    (id, pH, paCO2, bicarbonate, answer, category, explanation) => {
      const item = quickAbgCases.find((sample) => sample.id === id);
      const calculatedBicarbonate = 0.03 * paCO2 * 10 ** (pH - 6.1);
      expect(Math.round(calculatedBicarbonate)).toBe(bicarbonate);
      expect(item).toMatchObject({
        sample: { pH, paCO2, bicarbonate, bicarbonateSource: "blood-gas" },
        answer,
        category,
      });
      expect(item?.response).toContain(explanation);
    },
  );

  it("starts on the first sample without revealing the rationale or claiming indexing eligibility", () => {
    const html = renderToStaticMarkup(<AbgQuickDrill cases={quickAbgCases} />);
    expect(html).toContain("Sample 1 of 8");
    expect(html).toContain("7.26");
    expect(html).toContain("PaCO₂");
    expect(html).toContain("HCO₃⁻");
    expect(html).toMatch(
      /<details class="[^"]+"><summary>Walk me through it<\/summary>/,
    );
    expect(html).toContain("Read the pH.");
    expect(html).toContain("Check the other value.");
    for (const sample of quickAbgCases) {
      expect(html).not.toContain(sample.reasoning);
    }
    expect(html).not.toContain("Next sample");
    expect(metadata.robots).toMatchObject({ index: false, follow: true });
    expect(quickAbgReferences.map(({ title }) => title)).toEqual([
      "Acid-Base Disorders",
      "Primary Changes and Compensations in Simple Acid-Base Disorders",
      "Fundamentals of Arterial Blood Gas Interpretation",
    ]);
  });
});

describe("quick arterial blood gas attempt", () => {
  it("keeps the graded answer stable and ignores repeated or stale actions", () => {
    const start = startQuickAbg(quickAbgCases);
    expect(advanceQuickAbg(start, { type: "check", index: 0 })).toBe(start);
    expect(advanceQuickAbg(start, { type: "next", index: 0 })).toBe(start);

    const selected = advanceQuickAbg(start, {
      type: "choose",
      choice: "respiratory-alkalosis",
      index: 0,
    });
    const checked = advanceQuickAbg(selected, { type: "check", index: 0 });
    expect(checked.answers).toEqual(["respiratory-alkalosis"]);
    expect(advanceQuickAbg(checked, { type: "check", index: 0 })).toBe(checked);
    expect(
      advanceQuickAbg(checked, {
        type: "choose",
        choice: "respiratory-acidosis",
        index: 0,
      }),
    ).toBe(checked);

    const next = advanceQuickAbg(checked, { type: "next", index: 0 });
    expect(next.index).toBe(1);
    expect(next.selected).toBeNull();
    expect(advanceQuickAbg(next, { type: "next", index: 0 })).toBe(next);
    expect(advanceQuickAbg(next, { type: "check", index: 1 })).toBe(next);
  });

  it("restarts with the exact subset of samples supplied for review", () => {
    const review = [quickAbgCases[0]];
    const attempt = startQuickAbg(quickAbgCases);
    const restarted = advanceQuickAbg(attempt, {
      type: "start",
      cases: review,
    });
    expect(restarted).toMatchObject({
      cases: review,
      index: 0,
      selected: null,
      answers: [],
    });
  });
});
