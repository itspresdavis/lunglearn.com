"use client";

import { useReducer } from "react";
import {
  calculatorReducer,
  initialCalculatorState,
} from "@/lib/calculator-session";
import type { CalculatorSpec } from "@/content/tools";

const choices: Record<string, Record<string, string>> = {
  sex: { male: "Male", female: "Female" },
  cylinder: { E: "E", H: "H" },
  bicarbonateSource: {
    "blood-gas": "Same arterial blood gas",
    chemistry: "Chemistry total CO₂",
    unknown: "Other or unknown source",
  },
};

export function CalculatorForm({ spec }: { spec: CalculatorSpec }) {
  const [{ values, output, edited }, dispatch] = useReducer(
    calculatorReducer,
    initialCalculatorState,
  );
  function run(event: React.FormEvent) {
    event.preventDefault();
    dispatch({ type: "calculate", spec });
  }

  return (
    <form
      onSubmit={run}
      onReset={() => dispatch({ type: "reset" })}
      className="card"
      noValidate
    >
      {spec.inputs.map((input) => (
        <label key={input.name} className="field">
          {input.label}
          {input.unit ? ` (${input.unit})` : ""}
          {choices[input.name] ? (
            <select
              style={{ minWidth: 0, maxWidth: "100%" }}
              value={values[input.name] ?? ""}
              required
              onChange={(event) =>
                dispatch({
                  type: "edit",
                  name: input.name,
                  value: event.target.value,
                })
              }
            >
              <option value="">Choose an option</option>
              {Object.entries(choices[input.name]).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          ) : (
            <input
              inputMode="decimal"
              placeholder={input.example ? `e.g. ${input.example}` : undefined}
              value={values[input.name] ?? ""}
              onChange={(event) =>
                dispatch({
                  type: "edit",
                  name: input.name,
                  value: event.target.value,
                })
              }
              required
            />
          )}
        </label>
      ))}
      <div className="actions">
        <button className="btn" type="submit">
          Calculate
        </button>
        <button className="btn-quiet" type="reset">
          Reset
        </button>
      </div>
      <p className="muted">
        Educational use only. This result is not a treatment order.
      </p>
      <div role="status" aria-live="polite" aria-atomic="true">
        {edited && (
          <p className="muted">
            Inputs changed. Calculate again to see the updated result.
          </p>
        )}
        {output && !output.ok ? <p className="banner">{output.error}</p> : null}
        {output && output.ok ? (
          <div>
            <h2>
              {spec.slug === "acid-base"
                ? "Educational interpretation"
                : "Calculated result"}
            </h2>
            {spec.slug === "acid-base" ? (
              <p className="result-reading">{output.reading}</p>
            ) : (
              <p className="stat">
                {output.value} {output.unit}
              </p>
            )}
            <ol>
              {output.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {output.reading && spec.slug !== "acid-base" ? (
              <p className="result-reading">{output.reading}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </form>
  );
}
