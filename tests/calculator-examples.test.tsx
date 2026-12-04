import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CalculatorPage from "@/app/calculators/[slug]/page";
import { calculators, getCalculator } from "@/content/tools";
import {
  calculate,
  calculatorReducer,
  initialCalculatorState,
} from "@/lib/calculator-session";
import {
  aaGradient,
  alveolarPo2,
  airwayResistance,
  timeConstant,
} from "@/lib/calculators";
import { isIndexable } from "@/lib/editorial";

const examples = {
  "predicted-body-weight": [75.12, "kg"],
  "ideal-body-weight": [57, "kg"],
  "minute-ventilation": [6, "L/min"],
  "pf-ratio": [100, "mm Hg"],
  "alveolar-gas": [101.83, "mm Hg"],
  "aa-gradient": [6.83, "mm Hg"],
  "oxygen-content": [20.41, "mL/dL"],
  "oxygen-delivery": [1000, "mL/min"],
  "oxygen-consumption": [250, "mL/min"],
  "static-compliance": [25, "mL/cm H2O"],
  "dynamic-compliance": [16.67, "mL/cm H2O"],
  "airway-resistance": [10, "cm H₂O/(L/s)"],
  rsbi: [100, "breaths/min/L"],
  "anion-gap": [12, "mEq/L"],
  "winters-formula": [26, "mm Hg"],
  "acid-base": [7.25, "pH entered"],
  "oxygenation-index": [15, "index"],
  "mean-airway-pressure": [11.6, "cm H2O"],
  "cylinder-duration": [252, "minutes"],
  "time-constant": [0.5, "seconds"],
  "corrected-minute-ventilation": [15, "L/min"],
  "dead-space": [0.5, "fraction"],
  "mean-arterial-pressure": [93.33, "mm Hg"],
  svr: [1152, "dyn·s·cm⁻⁵"],
  pvr: [320, "dyn·s·cm⁻⁵"],
  "stroke-volume": [62.5, "mL/beat"],
};

describe("calculator teaching pages", () => {
  it("works every published teaching example through the actual form logic", () => {
    expect(calculators.map(({ slug }) => slug).sort()).toEqual(
      Object.keys(examples).sort(),
    );
    for (const spec of calculators) {
      const [value, unit] = examples[spec.slug as keyof typeof examples];
      expect(Object.keys(spec.example.values).sort()).toEqual(
        spec.inputs.map(({ name }) => name).sort(),
      );
      expect(
        calculatorReducer(initialCalculatorState, {
          type: "use-example",
          spec,
        }),
      ).toMatchObject({
        edited: false,
        values: spec.example.values,
        output: { ok: true, value, unit },
      });
      expect(spec.whenToUse.length).toBeGreaterThan(30);
      expect(spec.references.length).toBeGreaterThan(0);
      expect(isIndexable(spec)).toBe(false);
    }
  });

  it("shows all teaching sections and primary actions even before hydration", async () => {
    for (const spec of calculators) {
      const page = await CalculatorPage({
        params: Promise.resolve({ slug: spec.slug }),
      });
      const html = renderToStaticMarkup(page);
      expect(html).toContain("Use example values");
      expect(html).toContain("Worked example");
      expect(html).toContain("What to check");
      expect(html).toContain("Clinical review required");
      expect(html).toContain('id="references"');
    }
  });

  it("applies the full PaCO₂ correction at higher FiO₂ and keeps precision until after A–a subtraction", () => {
    expect(alveolarPo2({ fiO2Fraction: 0.8, paCO2: 40 })).toMatchObject({
      ok: true,
      value: 528.4,
    });
    expect(
      aaGradient({ fiO2Fraction: 0.211, paCO2: 40, paO2: 95.007 }),
    ).toMatchObject({ ok: true, value: 7.55 });
    const inputs = { fiO2: "0.21", paCO2: "40", paO2: "70" };
    expect(
      calculate(getCalculator("aa-gradient")!, { ...inputs, pb: "630" }),
    ).toMatchObject({ ok: true, value: 4.53 });
    expect(calculate(getCalculator("alveolar-gas")!, inputs)).toMatchObject({
      ok: true,
      value: 101.83,
    });
  });

  it("requires an explicit reserve on the cylinder form and returns zero available time at the reserve", () => {
    const spec = getCalculator("cylinder-duration")!;
    expect(calculate(spec, { ...spec.example.values, reservePsi: "" }).ok).toBe(
      false,
    );
    expect(
      calculate(spec, { ...spec.example.values, psi: "200" }),
    ).toMatchObject({ ok: true, value: 0 });
    expect(
      calculate(spec, { ...spec.example.values, cylinder: "H" }),
    ).toMatchObject({ ok: true, value: 2826 });
  });

  it("shows positive small conversions as an expression instead of rounding a divisor to zero", () => {
    expect(airwayResistance(30, 20, 0.24)).toMatchObject({
      ok: true,
      value: 2500,
      steps: expect.arrayContaining(["Raw = (30 − 20) ÷ (0.24 ÷ 60)."]),
    });
    expect(timeConstant(4, 0.1)).toMatchObject({ ok: true, value: 0.0004 });
  });
});
