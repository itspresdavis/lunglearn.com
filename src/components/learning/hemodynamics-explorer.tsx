"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { hemodynamicsTeaching } from "@/content/hemodynamics";
import {
  calculateHemodynamics,
  HEMODYNAMICS_EXAMPLES,
  HEMODYNAMICS_FIELDS,
  type HemodynamicsInput,
} from "@/lib/hemodynamics";

function editable(values: HemodynamicsInput) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, String(value)]),
  ) as Record<keyof HemodynamicsInput, string>;
}
const number = (value: number) =>
  value > 0 && value < 0.01
    ? "<0.01"
    : value.toLocaleString("en-US", { maximumFractionDigits: 2 });

export function HemodynamicsExplorer() {
  const id = useId();
  const [values, setValues] = useState(() =>
    editable(HEMODYNAMICS_EXAMPLES[0].values),
  );
  const [example, setExample] = useState<string>(HEMODYNAMICS_EXAMPLES[0].id);
  const input = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      value.trim() === "" ? NaN : Number(value),
    ]),
  ) as HemodynamicsInput;
  const result = calculateHemodynamics(input);
  return (
    <section
      className="hemodynamics"
      id="hemodynamics"
      aria-labelledby={`${id}-title`}
    >
      <header className="circulation-heading">
        <div>
          <p className="kicker">Pressure · flow · resistance</p>
          <h2 id={`${id}-title`}>Understand hemodynamics</h2>
        </div>
        <p>
          Compare the pressure difference across the lungs with the pressure
          difference across the body. All values below are fictional teaching
          examples.
        </p>
      </header>
      <div
        className="hemodynamics-examples"
        role="group"
        aria-label="Compare hemodynamic examples"
      >
        {HEMODYNAMICS_EXAMPLES.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={example === item.id}
            onClick={() => {
              setExample(item.id);
              setValues(editable(item.values));
            }}
          >
            {item.title}
          </button>
        ))}
      </div>
      <p className="hemodynamics-explanation" role="status">
        {HEMODYNAMICS_EXAMPLES.find((item) => item.id === example)
          ?.explanation ??
          "Custom teaching values. Inputs vary independently; the equations do not simulate how a person would respond."}
      </p>
      <div className="hemodynamics-workspace">
        <fieldset className="hemodynamics-inputs">
          <legend>Change the teaching values</legend>
          {HEMODYNAMICS_FIELDS.map((field) => (
            <label key={field.key} htmlFor={`${id}-${field.key}`}>
              <span>{field.label}</span>
              <span className="hemodynamics-input-unit">
                <input
                  id={`${id}-${field.key}`}
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={values[field.key]}
                  aria-invalid={!result.ok && result.field === field.key}
                  aria-describedby={
                    !result.ok && result.field === field.key
                      ? `${id}-error`
                      : `${id}-bounds`
                  }
                  onChange={(event) => {
                    setExample("");
                    setValues((current) => ({
                      ...current,
                      [field.key]: event.target.value,
                    }));
                  }}
                />
                <span>{field.unit}</span>
              </span>
            </label>
          ))}
          <p id={`${id}-bounds`} className="muted">
            Input limits keep this exercise bounded. They are not normal ranges
            or suggested patient values. Entries are not saved.
          </p>
        </fieldset>
        <div className="hemodynamics-results">
          <p className="sr-only" role="status" aria-live="polite">
            {result.ok
              ? `Cardiac output ${number(result.cardiacOutput)} liters per minute; PVR ${number(result.pvrWood)} Wood units; SVR ${number(result.svrWood)} Wood units.`
              : ""}
          </p>
          {result.ok ? (
            <>
              <div className="hemodynamics-output">
                <span>Cardiac output, per ventricle</span>
                <strong>
                  {number(result.cardiacOutput)} <small>L/min</small>
                </strong>
                <p>
                  {number(input.heartRate)} beats/min ×{" "}
                  {number(input.strokeVolume)} mL/beat ÷ 1,000
                </p>
              </div>
              <div className="hemodynamics-circuits">
                <section>
                  <h3>Pulmonary circuit</h3>
                  <p>Mean pulmonary artery pressure − wedge pressure</p>
                  <p className="hemodynamics-equation">
                    {number(input.meanPap)} − {number(input.wedge)} ={" "}
                    <strong>{number(result.pulmonaryGradient)} mm Hg</strong>
                  </p>
                  <p>
                    ÷ {number(result.cardiacOutput)} L/min ={" "}
                    <strong>{number(result.pvrWood)} WU</strong>
                  </p>
                  <p className="muted">
                    PVR: {number(result.pvrDynes)} dyn·s·cm⁻⁵
                  </p>
                </section>
                <section>
                  <h3>Systemic circuit</h3>
                  <p>Mean systemic arterial pressure − right atrial pressure</p>
                  <p className="hemodynamics-equation">
                    {number(input.map)} − {number(input.rightAtrial)} ={" "}
                    <strong>{number(result.systemicGradient)} mm Hg</strong>
                  </p>
                  <p>
                    ÷ {number(result.cardiacOutput)} L/min ={" "}
                    <strong>{number(result.svrWood)} WU</strong>
                  </p>
                  <p className="muted">
                    SVR: {number(result.svrDynes)} dyn·s·cm⁻⁵
                  </p>
                </section>
              </div>
              <p className="hemodynamics-equation">
                Displayed values are rounded. Resistance = pressure difference ÷
                flow. One Wood unit (WU) = 1 mm Hg·min/L = 80 dyn·s·cm⁻⁵.
              </p>
            </>
          ) : (
            <p id={`${id}-error`} role="alert" className="banner">
              {result.error} Calculated results are hidden until the inputs are
              valid.
            </p>
          )}
        </div>
      </div>
      <details className="hemodynamics-notes">
        <summary>What these equations can and cannot tell you</summary>
        <dl>
          <dt>Pressure is not flow</dt>
          <dd>
            The same pulmonary artery pressure can occur with different wedge
            pressures, flow rates and calculated resistance.
          </dd>
          <dt>Two circuits in series</dt>
          <dd>
            This simplified steady-state example uses the same average flow
            through pulmonary and systemic circuits, with no shunt or blood
            accumulation. Do not add the two ventricular outputs together.
          </dd>
          <dt>Wedge pressure needs context</dt>
          <dd>
            PAWP is a measured surrogate used to assess left-sided filling
            pressure under appropriate conditions. It is not a direct
            measurement of left ventricular volume, and measurement quality,
            valve disease and intrathoracic pressure matter.
          </dd>
          <dt>Preload and afterload</dt>
          <dd>
            Preload concerns myocardial stretch before contraction. Afterload is
            the load opposing ejection. A single pressure or vascular-resistance
            calculation does not fully describe either.
          </dd>
        </dl>
        <p>
          These mean-value equations omit pulsatile flow, vessel compliance and
          biological feedback. They cannot establish a diagnosis or recommend
          treatment.
        </p>
      </details>
      <div className="actions">
        <Link href="/calculators/pvr">PVR calculator</Link>
        <Link href="/calculators/svr">SVR calculator</Link>
        <Link href="/calculators/oxygen-delivery">Oxygen delivery</Link>
      </div>
      <details className="hemodynamics-notes">
        <summary>Sources and review status</summary>
        <p>
          Version {hemodynamicsTeaching.editorial.version}. Educational draft;
          qualified clinical review pending.
        </p>
        <ul>
          {hemodynamicsTeaching.references.map((reference) => (
            <li key={reference.url}>
              <a href={reference.url}>{reference.title}</a> · {reference.source}
              . Source checked {reference.accessed}.
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
