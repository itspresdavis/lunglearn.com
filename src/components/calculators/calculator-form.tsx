"use client";

import { useEffect, useReducer, useRef } from "react";
import {
  calculatorReducer,
  formatCalculatorValue,
  initialCalculatorState,
} from "@/lib/calculator-session";
import type { CalculatorSpec } from "@/content/tools";
import styles from "@/app/calculators/[slug]/calculator.module.css";
import { useCalculatorReady } from "./use-calculator-ready";

export function CalculatorForm({ spec }: { spec: CalculatorSpec }) {
  const [{ values, output, edited }, dispatch] = useReducer(
    calculatorReducer,
    initialCalculatorState,
  );
  const ready = useCalculatorReady();
  const formRef = useRef<HTMLFormElement>(null);
  const responseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!output) return;
    if (!output.ok && output.field) {
      const field = formRef.current?.elements.namedItem(output.field);
      if (field instanceof HTMLInputElement) field.focus();
    } else {
      responseRef.current?.focus();
    }
  }, [output]);

  function run(event: React.FormEvent) {
    event.preventDefault();
    dispatch({ type: "calculate", spec });
  }

  return (
    <form
      ref={formRef}
      onSubmit={run}
      className={styles.form}
      aria-labelledby="calculator-entry"
      noValidate
    >
      <div className={styles.formHeader}>
        <h2 id="calculator-entry">Enter values</h2>
        <button
          className={styles.exampleAction}
          type="button"
          disabled={!ready}
          onClick={() => dispatch({ type: "use-example", spec })}
        >
          Use example values
        </button>
      </div>
      <noscript>
        <p>
          Enable JavaScript to calculate your own values. The worked example
          shows each step.
        </p>
      </noscript>
      <div className={styles.fields}>
        {spec.inputs.map((input) => {
          const id = `calculator-${input.name}`;
          const error =
            output && !output.ok && output.field === input.name
              ? output.error
              : undefined;
          const description = [
            input.hint && `${id}-hint`,
            error && `${id}-error`,
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <div key={input.name} className={styles.field}>
              <label htmlFor={id}>
                {input.label}
                {input.unit ? ` (${input.unit})` : ""}
              </label>
              {input.name === "sex" || input.name === "cylinder" ? (
                <select
                  id={id}
                  name={input.name}
                  disabled={!ready}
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
                  aria-describedby={description || undefined}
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
                  id={id}
                  name={input.name}
                  disabled={!ready}
                  inputMode="decimal"
                  autoComplete="off"
                  value={values[input.name] ?? input.defaultValue ?? ""}
                  onChange={(event) =>
                    dispatch({
                      type: "edit",
                      name: input.name,
                      value: event.target.value,
                    })
                  }
                  required={input.defaultValue === undefined}
                  placeholder={input.defaultValue}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={description || undefined}
                />
              )}
              {input.hint && <small id={`${id}-hint`}>{input.hint}</small>}
              {error && (
                <small id={`${id}-error`} className={styles.fieldError}>
                  {error}
                </small>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.actions}>
        <button className="btn" type="submit" disabled={!ready}>
          Calculate
        </button>
      </div>
      <div className={styles.edited} role="status">
        {edited && <p>Inputs changed. Calculate again to update the result.</p>}
      </div>
      {output && !output.ok && !output.field && (
        <div
          className={styles.error}
          ref={responseRef}
          role="region"
          aria-labelledby="calculator-error"
          aria-describedby="calculator-error-summary"
          tabIndex={-1}
        >
          <h3 id="calculator-error">Check your inputs</h3>
          <p id="calculator-error-summary">{output.error}</p>
        </div>
      )}
      {output && output.ok && (
        <div
          className={styles.result}
          ref={responseRef}
          role="region"
          aria-labelledby="calculator-result"
          aria-describedby="calculator-result-summary"
          tabIndex={-1}
        >
          <h3 id="calculator-result">
            {spec.slug === "acid-base"
              ? "Educational interpretation"
              : "Calculated result"}
          </h3>
          {output.interpretation ? (
            <p className={styles.interpretation} id="calculator-result-summary">
              {output.interpretation.summary}
            </p>
          ) : (
            <p className={styles.resultValue} id="calculator-result-summary">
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
      )}
    </form>
  );
}
