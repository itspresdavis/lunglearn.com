import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CalculatorForm } from "@/components/calculators/calculator-form";
import { calculators, getCalculator } from "@/content/tools";
import { isIndexable } from "@/lib/editorial";
import { calculate } from "@/lib/calculator-session";
import * as f from "@/lib/calculators";

describe("independent arithmetic examples", () => {
  // Hand-calculated fictional examples; these check software arithmetic,
  // not the clinical suitability or validation of any individual formula.
  const examples: [string, () => f.CalcResult, number, string][] = [
    ["PBW", () => f.predictedBodyWeight("male", 180), 75.12, "kg"],
    ["Devine", () => f.idealBodyWeightDevine("female", 152.4), 45.5, "kg"],
    ["minute ventilation", () => f.minuteVentilation(500, 12), 6, "L/min"],
    ["P/F", () => f.pfRatio(80, 0.4), 200, "mm Hg"],
    [
      "alveolar oxygen",
      () => f.alveolarPo2({ fiO2Fraction: 0.21, paCO2: 40 }),
      99.73,
      "mm Hg",
    ],
    [
      "A–a gradient",
      () => f.aaGradient({ fiO2Fraction: 0.21, paCO2: 40, paO2: 80 }),
      19.73,
      "mm Hg",
    ],
    ["oxygen content", () => f.oxygenContent(15, 1, 100), 20.41, "mL/dL"],
    ["oxygen delivery", () => f.oxygenDelivery(20, 5), 1000, "mL/min"],
    ["oxygen consumption", () => f.oxygenConsumption(20, 15, 5), 250, "mL/min"],
    [
      "static compliance",
      () => f.staticCompliance(500, 25, 5),
      25,
      "mL/cm H2O",
    ],
    [
      "dynamic compliance",
      () => f.dynamicCompliance(500, 30, 5),
      20,
      "mL/cm H2O",
    ],
    ["resistance", () => f.airwayResistance(30, 24, 30), 12, "cm H2O/L/s"],
    ["RSBI", () => f.rapidShallowBreathingIndex(30, 300), 100, "breaths/min/L"],
    ["anion gap", () => f.anionGap(140, 104, 24), 12, "mEq/L"],
    ["Winter's formula", () => f.wintersFormula(12), 26, "mm Hg"],
    ["oxygenation index", () => f.oxygenationIndex(15, 0.6, 60), 15, "index"],
    [
      "mean airway pressure",
      () => f.approximateMeanAirwayPressure(5, 25, 0.25),
      10,
      "cm H2O",
    ],
    ["cylinder", () => f.cylinderDuration(2000, 2, "E"), 280, "minutes"],
    ["time constant", () => f.timeConstant(10, 50), 0.5, "seconds"],
    [
      "corrected minute ventilation",
      () => f.correctedMinuteVentilation(8, 50),
      10,
      "L/min",
    ],
    ["dead space", () => f.deadSpaceFraction(40, 20), 0.5, "fraction"],
    ["MAP", () => f.meanArterialPressure(120, 60), 80, "mm Hg"],
    ["SVR", () => f.systemicVascularResistance(90, 10, 5), 1280, "dyn·s·cm−5"],
    ["PVR", () => f.pulmonaryVascularResistance(20, 10, 5), 160, "dyn·s·cm−5"],
    ["stroke volume", () => f.strokeVolume(6, 75), 80, "mL"],
  ];

  it.each(examples)("calculates %s", (_name, calculateExample, value, unit) => {
    expect(calculateExample()).toMatchObject({ ok: true, value, unit });
  });

  it("subtracts from the full-precision alveolar value before rounding", () => {
    // Independent decimal arithmetic: PAO2=244.5648625, difference=173.7887625.
    const output = f.aaGradient({
      fiO2Fraction: 0.4265,
      paCO2: 47.62371,
      paO2: 70.7761,
    });
    expect(output).toMatchObject({ ok: true, value: 173.79 });
    if (output.ok) expect(output.steps.join(" ")).toContain("unrounded PAO2");
  });

  it("classifies a P/F ratio using the unrounded value", () => {
    const output = f.pfRatio(100.002, 0.5);
    expect(output).toMatchObject({ ok: true, value: 200 });
    if (output.ok) {
      expect(output.reading).toContain("mild");
      expect(output.reading).toContain("unrounded ratio");
    }
  });

  it.each([
    [57, 100, "severe oxygenation band"],
    [114, 200, "moderate oxygenation band"],
    [171, 300, "mild oxygenation band"],
    [171.001, 300, "above the mild oxygenation band"],
  ])(
    "classifies PaO2 %d at FiO2 0.57 using the inclusive Berlin bands",
    (paO2, value, band) => {
      // Decimal division gives exactly 100, 200 and 300 for the first three inputs.
      // The first two binary floating-point quotients are a step above the cutoff.
      expect(f.pfRatio(paO2, 0.57)).toMatchObject({
        ok: true,
        value,
        reading: expect.stringContaining(band),
      });
    },
  );

  it("preserves an exact RSBI landmark despite decimal conversion", () => {
    // 10.71 breaths/min divided by 0.102 L is exactly 105.
    expect(f.rapidShallowBreathingIndex(10.71, 102)).toMatchObject({
      ok: true,
      value: 105,
      reading: expect.stringContaining("is at 105"),
    });
    expect(f.rapidShallowBreathingIndex(10.7101, 102)).toMatchObject({
      ok: true,
      value: 105,
      reading: expect.stringContaining("is above 105"),
    });
  });

  it("distinguishes equality from a negative difference in the A–a estimate", () => {
    // Room air: 713 × 0.21 − 40/0.8 = 99.73 mm Hg.
    const roomAir = { fiO2Fraction: 0.21, paCO2: 40 };
    expect(f.aaGradient({ ...roomAir, paO2: 99.73 })).toMatchObject({
      ok: true,
      value: 0,
      reading: null,
    });
    expect(f.aaGradient({ ...roomAir, paO2: 105 })).toMatchObject({
      ok: true,
      value: -5.27,
      reading: expect.stringContaining("exceeds the estimated alveolar PO2"),
    });
  });

  it("uses the entered total PEEP for static and peak-pressure compliance estimates", () => {
    // With total PEEP 10, the pressure differences are 15 and 25 cm H₂O.
    expect(
      calculate(getCalculator("static-compliance")!, {
        tidalVolumeMl: "500",
        plateau: "25",
        peep: "10",
      }),
    ).toMatchObject({ ok: true, value: 33.33, unit: "mL/cm H2O" });
    expect(
      calculate(getCalculator("dynamic-compliance")!, {
        tidalVolumeMl: "500",
        pip: "35",
        peep: "10",
      }),
    ).toMatchObject({ ok: true, value: 20, unit: "mL/cm H2O" });
  });
});

describe("validation at the form and calculation boundaries", () => {
  it("retains qualified clinical review and indexing gates on the entire library", () => {
    expect(calculators).toHaveLength(26);
    for (const spec of calculators) {
      expect(spec.editorial.status).toBe("clinical_review_required");
      expect(isIndexable(spec)).toBe(false);
    }
  });

  it.each(["predicted-body-weight", "ideal-body-weight"])(
    "requires an explicit selection for %s",
    (slug) => {
      const spec = getCalculator(slug)!;
      for (const sex of [undefined, "", "other"]) {
        expect(
          calculate(spec, {
            heightCm: "180",
            ...(sex === undefined ? {} : { sex }),
          }),
        ).toMatchObject({
          ok: false,
          error: expect.stringContaining("Choose"),
        });
      }
      expect(calculate(spec, { heightCm: "180", sex: "female" }).ok).toBe(true);
      expect(renderToStaticMarkup(<CalculatorForm spec={spec} />)).toContain(
        'value="" selected=""',
      );
    },
  );
  it("requires a known cylinder and rejects invalid values even when called directly", () => {
    const spec = getCalculator("cylinder-duration")!;
    for (const cylinder of [undefined, "", "X"]) {
      expect(
        calculate(spec, {
          psi: "2000",
          flow: "2",
          reservePsi: "200",
          ...(cylinder === undefined ? {} : { cylinder }),
        }),
      ).toMatchObject({
        ok: false,
        error: expect.stringContaining("cylinder"),
      });
    }
    expect(f.cylinderDuration(2000, 2, "X").ok).toBe(false);
    expect(f.predictedBodyWeight("other", 180).ok).toBe(false);
    expect(f.idealBodyWeightDevine("other", 180).ok).toBe(false);
  });
  it("distinguishes a specified cylinder reserve from theoretical depletion", () => {
    expect(f.cylinderDuration(2000, 2, "E", 200)).toMatchObject({
      ok: true,
      value: 252,
    });
    const theoretical = f.cylinderDuration(2000, 2, "E", 0);
    expect(theoretical).toMatchObject({ ok: true, value: 280 });
    if (theoretical.ok)
      expect(theoretical.steps.join(" ")).toContain("time to depletion");
    expect(f.cylinderDuration(2000, 2, "E", 2000)).toMatchObject({
      ok: true,
      value: 0,
    });
    for (const reserve of [-1, 2001, NaN, Infinity])
      expect(f.cylinderDuration(2000, 2, "E", reserve).ok).toBe(false);
    expect(
      calculate(getCalculator("cylinder-duration")!, {
        cylinder: "E",
        psi: "2000",
        flow: "2",
        reservePsi: "200",
      }),
    ).toMatchObject({ ok: true, value: 252 });
    expect(
      calculate(getCalculator("cylinder-duration")!, {
        cylinder: "E",
        psi: "2000",
        flow: "2",
      }),
    ).toMatchObject({ ok: false, error: expect.stringContaining("reserve") });
  });
  it("uses user-entered pressure and R for the gradient", () => {
    const spec = getCalculator("aa-gradient")!;
    // .21 × (700 − 47) − 40/1 − 70 = 27.13 mm Hg.
    expect(
      calculate(spec, {
        paO2: "70",
        fiO2: "0.21",
        paCO2: "40",
        pb: "700",
        r: "1",
      }),
    ).toMatchObject({ ok: true, value: 27.13 });
  });

  it("accepts decimal syntax and rejects ambiguous or unrepresentable numeric text", () => {
    const spec = getCalculator("oxygen-content")!;
    const values = { hemoglobin: " +1.5E1 ", saturation: ".95" };
    expect(calculate(spec, { ...values, paO2: "1e2" })).toMatchObject({
      ok: true,
      value: 19.41,
    });
    expect(calculate(spec, { ...values, paO2: "0e-400" }).ok).toBe(true);
    for (const paO2 of ["0x64", "100,1", "100%", "1e1000", "1e-400"])
      expect(calculate(spec, { ...values, paO2 }).ok, paO2).toBe(false);
  });
  it("rejects unsupported pressure values and nonfinite or zero denominators", () => {
    expect(
      f.alveolarPo2({ fiO2Fraction: 0.21, paCO2: 40, waterVaporPressure: -1 })
        .ok,
    ).toBe(false);
    expect(f.dynamicCompliance(500, 20, -1).ok).toBe(false);
    expect(f.airwayResistance(20, -1, 30).ok).toBe(false);
    expect(f.approximateMeanAirwayPressure(-1, 20, 0.5).ok).toBe(false);
    expect(f.oxygenDelivery(20, Infinity).ok).toBe(false);
    expect(f.pulmonaryVascularResistance(20, 10, 0).ok).toBe(false);
  });
  it("fails safely when a positive denominator underflows or overflows the result", () => {
    const results = [
      f.airwayResistance(20, 19, Number.MIN_VALUE),
      f.rapidShallowBreathingIndex(10, Number.MIN_VALUE),
      f.dynamicCompliance(500, Number.MIN_VALUE, 0),
      f.staticCompliance(500, Number.MIN_VALUE, 0),
    ];
    for (const result of results) {
      expect(result).toMatchObject({
        ok: false,
        error: expect.stringContaining("numerical range"),
      });
    }
  });
  it("rejects results that underflow to a false zero while preserving legitimate zeros", () => {
    const tooSmall = [
      f.timeConstant(10, Number.MIN_VALUE),
      f.oxygenDelivery(Number.MIN_VALUE, Number.MIN_VALUE),
      f.oxygenConsumption(Number.MIN_VALUE, 0, Number.MIN_VALUE),
      f.oxygenContent(Number.MIN_VALUE, Number.MIN_VALUE, 0),
      f.staticCompliance(Number.MIN_VALUE, 20, 0),
      f.dynamicCompliance(Number.MIN_VALUE, 20, 0),
      f.rapidShallowBreathingIndex(Number.MIN_VALUE, 2000),
      f.oxygenationIndex(Number.MIN_VALUE, 0.21, 800),
      f.approximateMeanAirwayPressure(0, Number.MIN_VALUE, 0.5),
      f.correctedMinuteVentilation(Number.MIN_VALUE, Number.MIN_VALUE),
      f.systemicVascularResistance(Number.MIN_VALUE, 0, 20),
      f.pulmonaryVascularResistance(Number.MIN_VALUE, 0, 20),
      f.strokeVolume(Number.MIN_VALUE, 75),
      f.cylinderDuration(Number.MIN_VALUE, 2, "E", 0),
    ];
    for (const result of tooSmall)
      expect(result).toMatchObject({
        ok: false,
        error: expect.stringContaining("numerical range"),
      });
    expect(f.oxygenContent(15, 0, 0)).toMatchObject({ ok: true, value: 0 });
    expect(f.cylinderDuration(2000, 2, "E", 2000)).toMatchObject({
      ok: true,
      value: 0,
    });
  });
  it("shows conversions without rounding small positive inputs to zero", () => {
    const resistance = f.airwayResistance(20, 19, 0.1);
    const rsbi = f.rapidShallowBreathingIndex(10, 1);
    const tau = f.timeConstant(10, 0.1);
    expect(resistance).toMatchObject({ ok: true, value: 600 });
    expect(rsbi).toMatchObject({ ok: true, value: 10000 });
    expect(tau).toMatchObject({ ok: true, value: 0.001 });
    if (resistance.ok) expect(resistance.steps.join(" ")).toContain("0.1 ÷ 60");
    if (rsbi.ok) expect(rsbi.steps.join(" ")).toContain("1 mL ÷ 1000");
    if (tau.ok) expect(tau.steps.join(" ")).toContain("0.1 ÷ 1000");
  });
});
