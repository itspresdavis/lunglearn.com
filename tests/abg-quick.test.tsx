import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AbgQuickDrill } from "@/app/practice/abg/quick/abg-quick-drill";
import { metadata } from "@/app/practice/abg/quick/page";
import { quickAbgCases, quickAbgReferences } from "@/content/abg-quick";
import { advanceQuickAbg, startQuickAbg } from "@/lib/abg-quick";

describe("quick arterial blood gas teaching", () => {
  it("keeps the six existing teaching samples and two reasons to withhold a single label", () => {
    expect(quickAbgCases.map((item) => item.answer)).toEqual([
      "respiratory-acidosis",
      "metabolic-acidosis",
      "respiratory-alkalosis",
      "within-intervals",
      "no-single-process",
      "no-single-process",
    ]);
    expect(quickAbgCases[4].interpretation).toMatch(/mixed/i);
    expect(quickAbgCases[5].interpretation).toMatch(/in-range pH/);
    expect(new Set(quickAbgCases.map((item) => item.id)).size).toBe(
      quickAbgCases.length,
    );
  });

  it("keeps every displayed sample consistent with rounded arterial values", () => {
    for (const { sample } of quickAbgCases) {
      // Use an independent power form of Henderson–Hasselbalch.
      const low = 0.03 * (sample.paCO2 - 0.5) * 10 ** (sample.pH - 0.005 - 6.1);
      const high =
        0.03 * (sample.paCO2 + 0.5) * 10 ** (sample.pH + 0.005 - 6.1);
      expect(low).toBeLessThan(sample.bicarbonate + 0.5);
      expect(high).toBeGreaterThan(sample.bicarbonate - 0.5);
    }
    // The two metabolic acidemia samples have the same expected PaCO₂ band.
    const compensated = quickAbgCases[1];
    const mixed = quickAbgCases[4];
    const expectedPaCO2 = 1.5 * compensated.sample.bicarbonate + 8;
    expect(expectedPaCO2).toBe(26);
    expect(mixed.sample.bicarbonate).toBe(compensated.sample.bicarbonate);
    expect(compensated.sample.paCO2).toBe(expectedPaCO2);
    expect(mixed.sample.paCO2).toBeGreaterThan(expectedPaCO2 + 2);
  });

  it("starts on the first sample without revealing the rationale or claiming indexing eligibility", () => {
    const html = renderToStaticMarkup(<AbgQuickDrill cases={quickAbgCases} />);
    expect(html).toContain("Sample 1 of 6");
    expect(html).toContain("7.26");
    expect(html).toContain("PaCO₂");
    expect(html).toContain("HCO₃⁻");
    expect(html).not.toContain(quickAbgCases[0].reasoning);
    expect(html).not.toContain("Next sample");
    expect(metadata.robots).toMatchObject({ index: false, follow: true });
    expect(quickAbgReferences.map(({ title }) => title)).toEqual([
      "Acid-Base Disorders",
      "Primary Changes and Compensations in Simple Acid-Base Disorders",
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
