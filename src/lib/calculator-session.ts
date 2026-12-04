import { interpretAcidBase } from "@/lib/acid-base";
import * as formulas from "@/lib/calculators";
import type { CalcError, CalcResult, CalcValue } from "@/lib/calculators";
import type { CalculatorSpec } from "@/content/tools";

type CalculatorOutput = CalcValue | (CalcError & { field?: string });

export type CalculatorState = {
  values: Record<string, string>;
  output: CalculatorOutput | null;
  edited: boolean;
};
export const initialCalculatorState: CalculatorState = {
  values: {},
  output: null,
  edited: false,
};
export type CalculatorAction =
  | { type: "edit"; name: string; value: string }
  | { type: "use-example"; spec: CalculatorSpec }
  | { type: "calculate"; spec: CalculatorSpec };

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  if (action.type === "edit")
    return {
      values: { ...state.values, [action.name]: action.value },
      output: null,
      edited: state.edited || state.output?.ok === true,
    };
  const values =
    action.type === "use-example" ? action.spec.example.values : state.values;
  return {
    values,
    output: calculate(action.spec, values),
    edited: false,
  };
}

export function calculate(
  spec: CalculatorSpec,
  values: Record<string, string>,
): CalculatorOutput {
  const resolvedValues = { ...values };
  for (const input of spec.inputs) {
    if (input.name === "sex" || input.name === "cylinder") continue;
    const value = values[input.name]?.trim() || input.defaultValue;
    if (!value)
      return {
        ok: false,
        field: input.name,
        error: `Enter ${input.label.toLowerCase()}${input.unit ? ` in ${input.unit}` : ""}.`,
      };
    if (
      !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value) ||
      !Number.isFinite(Number(value))
    )
      return {
        ok: false,
        field: input.name,
        error: `${input.label} must be a number${input.unit ? ` in ${input.unit}` : ""}.`,
      };
    resolvedValues[input.name] = value;
  }
  values = resolvedValues;
  const sex = values.sex === "female" ? "female" : "male";
  const cylinder = values.cylinder === "H" ? "H" : "E";
  const table: Record<string, () => CalcResult | { ok: false; error: string }> =
    {
      "predicted-body-weight": () =>
        formulas.predictedBodyWeight(sex, numberFrom(values, "heightCm")),
      "ideal-body-weight": () =>
        formulas.idealBodyWeightDevine(sex, numberFrom(values, "heightCm")),
      "minute-ventilation": () =>
        formulas.minuteVentilation(
          numberFrom(values, "tidalVolumeMl"),
          numberFrom(values, "rate"),
        ),
      "pf-ratio": () =>
        formulas.pfRatio(
          numberFrom(values, "paO2"),
          numberFrom(values, "fiO2"),
        ),
      "alveolar-gas": () =>
        formulas.alveolarPo2({
          fiO2Fraction: numberFrom(values, "fiO2"),
          paCO2: numberFrom(values, "paCO2"),
          barometricPressure: numberFrom(values, "pb"),
          respiratoryQuotient: numberFrom(values, "r"),
        }),
      "aa-gradient": () =>
        formulas.aaGradient({
          paO2: numberFrom(values, "paO2"),
          fiO2Fraction: numberFrom(values, "fiO2"),
          paCO2: numberFrom(values, "paCO2"),
          barometricPressure: numberFrom(values, "pb"),
          respiratoryQuotient: numberFrom(values, "r"),
        }),
      "oxygen-content": () =>
        formulas.oxygenContent(
          numberFrom(values, "hemoglobin"),
          numberFrom(values, "saturation"),
          numberFrom(values, "paO2"),
        ),
      "oxygen-delivery": () =>
        formulas.oxygenDelivery(
          numberFrom(values, "caO2"),
          numberFrom(values, "cardiacOutput"),
        ),
      "oxygen-consumption": () =>
        formulas.oxygenConsumption(
          numberFrom(values, "caO2"),
          numberFrom(values, "cvO2"),
          numberFrom(values, "cardiacOutput"),
        ),
      "static-compliance": () =>
        formulas.staticCompliance(
          numberFrom(values, "tidalVolumeMl"),
          numberFrom(values, "plateau"),
          numberFrom(values, "peep"),
        ),
      "dynamic-compliance": () =>
        formulas.dynamicCompliance(
          numberFrom(values, "tidalVolumeMl"),
          numberFrom(values, "pip"),
          numberFrom(values, "peep"),
        ),
      "airway-resistance": () =>
        formulas.airwayResistance(
          numberFrom(values, "pip"),
          numberFrom(values, "plateau"),
          numberFrom(values, "flowLpm"),
        ),
      rsbi: () =>
        formulas.rapidShallowBreathingIndex(
          numberFrom(values, "rate"),
          numberFrom(values, "tidalVolumeMl"),
        ),
      "anion-gap": () =>
        formulas.anionGap(
          numberFrom(values, "sodium"),
          numberFrom(values, "chloride"),
          numberFrom(values, "bicarbonate"),
        ),
      "winters-formula": () =>
        formulas.wintersFormula(numberFrom(values, "bicarbonate")),
      "oxygenation-index": () =>
        formulas.oxygenationIndex(
          numberFrom(values, "map"),
          numberFrom(values, "fiO2"),
          numberFrom(values, "paO2"),
        ),
      "mean-airway-pressure": () =>
        formulas.approximateMeanAirwayPressure(
          numberFrom(values, "peep"),
          numberFrom(values, "pip"),
          numberFrom(values, "fraction"),
        ),
      "cylinder-duration": () =>
        formulas.cylinderDuration(
          numberFrom(values, "psi"),
          numberFrom(values, "flow"),
          cylinder,
          numberFrom(values, "reservePsi"),
        ),
      "time-constant": () =>
        formulas.timeConstant(
          numberFrom(values, "resistance"),
          numberFrom(values, "complianceMl"),
        ),
      "corrected-minute-ventilation": () =>
        formulas.correctedMinuteVentilation(
          numberFrom(values, "minuteVentilation"),
          numberFrom(values, "paCO2"),
        ),
      "dead-space": () =>
        formulas.deadSpaceFraction(
          numberFrom(values, "paCO2"),
          numberFrom(values, "peCO2"),
        ),
      "mean-arterial-pressure": () =>
        formulas.meanArterialPressure(
          numberFrom(values, "systolic"),
          numberFrom(values, "diastolic"),
        ),
      svr: () =>
        formulas.systemicVascularResistance(
          numberFrom(values, "map"),
          numberFrom(values, "cvp"),
          numberFrom(values, "cardiacOutput"),
        ),
      pvr: () =>
        formulas.pulmonaryVascularResistance(
          numberFrom(values, "mpap"),
          numberFrom(values, "pawp"),
          numberFrom(values, "cardiacOutput"),
        ),
      "stroke-volume": () =>
        formulas.strokeVolume(
          numberFrom(values, "cardiacOutput"),
          numberFrom(values, "heartRate"),
        ),
    };
  if (spec.slug === "acid-base") {
    const report = interpretAcidBase({
      pH: numberFrom(values, "pH"),
      paCO2: numberFrom(values, "paCO2"),
      bicarbonate: numberFrom(values, "bicarbonate"),
    });
    if (!report.ok) return report;
    else
      return {
        ok: true,
        value: numberFrom(values, "pH"),
        unit: "pH entered",
        steps: report.details,
        reading: [report.summary, ...report.limits].join(" "),
        interpretation: { summary: report.summary, limits: report.limits },
      };
  }
  const fn = table[spec.slug];
  return fn ? fn() : { ok: false, error: "This calculator is unavailable." };
}

export function formatCalculatorValue({ value, unit }: CalcValue): string {
  if (unit === "index") return String(value);
  if (unit === "fraction") return `${value} (${formulas.round(value * 100)}%)`;
  return `${value} ${unit}`;
}

function numberFrom(values: Record<string, string>, name: string) {
  return Number(values[name]);
}
