import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HemodynamicsExplorer } from "@/components/learning/hemodynamics-explorer";
import {
  calculateHemodynamics,
  HEMODYNAMICS_EXAMPLES,
  type HemodynamicsInput,
} from "@/lib/hemodynamics";
import { hemodynamicsTeaching } from "@/content/hemodynamics";
import { isIndexable } from "@/lib/editorial";

const base = HEMODYNAMICS_EXAMPLES[0].values;
describe("mean-value hemodynamics teaching", () => {
  it("independently verifies units and both circuits", () => {
    expect(calculateHemodynamics(base)).toEqual({
      ok: true,
      cardiacOutput: 5,
      pulmonaryGradient: 10,
      systemicGradient: 85,
      pvrWood: 2,
      svrWood: 17,
      pvrDynes: 160,
      svrDynes: 1360,
    });
  });
  it("uses the gradient rather than pulmonary artery pressure alone", () => {
    const large = calculateHemodynamics(HEMODYNAMICS_EXAMPLES[1].values);
    const downstream = calculateHemodynamics(HEMODYNAMICS_EXAMPLES[2].values);
    expect(large.ok && large.pvrWood).toBe(4);
    expect(downstream.ok && downstream.pvrWood).toBe(2);
  });
  it("converts milliliters to liters and retains precision", () => {
    const result = calculateHemodynamics({
      ...base,
      heartRate: 75,
      strokeVolume: 60,
    });
    expect(result.ok && result.cardiacOutput).toBe(4.5);
    expect(result.ok && result.pvrWood).toBeCloseTo(10 / 4.5, 4);
  });
  it("rejects invalid, nonfinite and out-of-bound values", () => {
    for (const [key, value] of [
      ["heartRate", 0],
      ["heartRate", 161],
      ["strokeVolume", NaN],
      ["strokeVolume", Infinity],
      ["strokeVolume", 121],
      ["wedge", -1],
      ["rightAtrial", 26],
    ] as const)
      expect(
        calculateHemodynamics({ ...base, [key]: value } as HemodynamicsInput)
          .ok,
      ).toBe(false);
    expect(calculateHemodynamics({ ...base, wedge: 20 }).ok).toBe(false);
    expect(calculateHemodynamics({ ...base, meanPap: 10, wedge: 20 }).ok).toBe(
      false,
    );
  });
  it("renders labeled controls, units, equations and clinical limits", () => {
    const html = renderToStaticMarkup(<HemodynamicsExplorer />);
    expect(html).toContain("Cardiac output, per ventricle");
    expect(html.match(/type="number"/g)).toHaveLength(6);
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("not normal ranges");
    expect(html).toContain("qualified clinical review pending");
    expect(html).toContain("not saved");
  });
  it("cannot imply approved or indexable content", () => {
    expect(hemodynamicsTeaching.editorial.reviewer).toBeNull();
    expect(isIndexable(hemodynamicsTeaching)).toBe(false);
  });
});
