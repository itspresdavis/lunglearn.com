"use client";

import { useReducer } from "react";
import {
  calculatorReducer,
  formatCalculatorValue,
  initialCalculatorState,
} from "@/lib/calculator-session";
import type { CalculatorSpec } from "@/content/tools";
import styles from "@/app/calculators/[slug]/calculator.module.css";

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
      className={styles.form}
      aria-labelledby="calculator-entry"
      noValidate
    >
      <h2 id="calculator-entry">Calculator</h2>
      <div className={styles.fields}>
        {spec.inputs.map((input) => (
          <div key={input.name} className={styles.field}>
            <label htmlFor={`calculator-${input.name}`}>
              {input.label}
              {input.unit ? ` (${input.unit})` : ""}
            </label>
            {input.name === "sex" || input.name === "cylinder" ? (
              <select
                id={`calculator-${input.name}`}
                name={input.name}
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
                id={`calculator-${input.name}`}
                name={input.name}
                inputMode="decimal"
                autoComplete="off"
                value={values[input.name] ?? ""}
                onChange={(event) =>
                  dispatch({
                    type: "edit",
                    name: input.name,
                    value: event.target.value,
                  })
                }
                required={input.defaultValue === undefined}
                placeholder={input.defaultValue}
                aria-describedby={
                  input.hint ? `calculator-${input.name}-hint` : undefined
                }
              />
            )}
            {input.hint && (
              <small id={`calculator-${input.name}-hint`}>{input.hint}</small>
            )}
          </div>
        ))}
      </div>
      <div className={styles.actions}>
        <button className="btn" type="submit">
          Calculate
        </button>
        <button
          className="btn-quiet"
          type="button"
          onClick={() => dispatch({ type: "use-example", spec })}
        >
          Use example values
        </button>
      </div>
      <div className={styles.response} role="status" aria-live="polite">
        {edited && (
          <p className="muted">
            Inputs changed. Calculate again to see the updated result.
          </p>
        )}
        {output && !output.ok ? (
          <p className={styles.error}>{output.error}</p>
        ) : null}
        {output && output.ok ? (
          <div className={styles.result}>
            <h3>
              {spec.slug === "acid-base"
                ? "Educational interpretation"
                : "Calculated result"}
            </h3>
            {output.interpretation ? (
              <p className={styles.interpretation}>
                {output.interpretation.summary}
              </p>
            ) : (
              <p className={styles.resultValue}>
                {formatCalculatorValue(output)}
              </p>
            )}
            <ol>
              {output.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {output.interpretation ? (
              <details className={styles.resultLimits}>
                <summary>Limits of this interpretation</summary>
                <ul>
                  {output.interpretation.limits.map((limit) => (
                    <li key={limit}>{limit}</li>
                  ))}
                </ul>
              </details>
            ) : output.reading ? (
              <p>{output.reading}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </form>
  );
}
