"use client";

import { useState } from "react";
import { interpretAcidBase } from "@/lib/acid-base";
import * as formulas from "@/lib/calculators";
import type { CalcResult } from "@/lib/calculators";
import type { CalculatorSpec } from "@/content/tools";

export function CalculatorForm({ spec }: { spec: CalculatorSpec }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [output, setOutput] = useState<
    CalcResult | { ok: false; error: string } | null
  >(null);

  function run(event: React.FormEvent) {
    event.preventDefault();
    const sex = values.sex === "female" ? "female" : "male";
    const cylinder = values.cylinder === "H" ? "H" : "E";
    const table: Record<
      string,
      () => CalcResult | { ok: false; error: string }
    > = {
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
          barometricPressure: values.pb ? numberFrom(values, "pb") : undefined,
          respiratoryQuotient: values.r ? numberFrom(values, "r") : undefined,
        }),
      "aa-gradient": () =>
        formulas.aaGradient({
          paO2: numberFrom(values, "paO2"),
          fiO2Fraction: numberFrom(values, "fiO2"),
          paCO2: numberFrom(values, "paCO2"),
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
      if (!report.ok) setOutput(report);
      else
        setOutput({
          ok: true,
          value: numberFrom(values, "pH"),
          unit: "pH entered",
          steps: report.details,
          reading: [report.summary, ...report.limits].join(" "),
        });
      return;
    }
    const fn = table[spec.slug];
    setOutput(
      fn ? fn() : { ok: false, error: "This calculator is not wired." },
    );
  }

  return (
    <form onSubmit={run} className="card">
      {spec.inputs.map((input) => (
        <label key={input.name} className="field">
          {input.label}
          {input.unit ? ` (${input.unit})` : ""}
          {input.name === "sex" || input.name === "cylinder" ? (
            <select
              value={
                values[input.name] ?? (input.name === "sex" ? "male" : "E")
              }
              onChange={(event) =>
                setValues({ ...values, [input.name]: event.target.value })
              }
            >
              {input.name === "sex" ? (
                <>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </>
              ) : (
                <>
                  <option value="E">E</option>
                  <option value="H">H</option>
                </>
              )}
            </select>
          ) : (
            <input
              inputMode="decimal"
              value={values[input.name] ?? ""}
              onChange={(event) =>
                setValues({ ...values, [input.name]: event.target.value })
              }
              required
            />
          )}
        </label>
      ))}
      <button className="btn" type="submit">
        Calculate
      </button>
      <p className="muted">
        Educational use only. This result is not a treatment order.
      </p>
      {output && !output.ok ? <p className="banner">{output.error}</p> : null}
      {output && output.ok ? (
        <div>
          <p className="stat">
            {output.value} {output.unit}
          </p>
          <ol>
            {output.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {output.reading ? (
            <p className="result-reading">{output.reading}</p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}

function numberFrom(values: Record<string, string>, name: string) {
  return Number(values[name]);
}
