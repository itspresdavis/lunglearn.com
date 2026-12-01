"use client";

import { useReducer } from "react";
import {
  calculatorReducer,
  initialCalculatorState,
} from "@/lib/calculator-session";
import type { CalculatorSpec } from "@/content/tools";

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
    <form onSubmit={run} className="card" noValidate>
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
                dispatch({
                  type: "edit",
                  name: input.name,
                  value: event.target.value,
                })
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
      <button className="btn" type="submit">
        Calculate
      </button>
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
