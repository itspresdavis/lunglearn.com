"use client";

import { useId, useState } from "react";
import { oxygenContent, oxygenDelivery } from "@/lib/calculators";

/** A bounded arithmetic experiment, not a physiological patient simulator. */
export function OxygenExperiment() {
  const id = useId();
  const [hemoglobin, setHemoglobin] = useState(15);
  const [flow, setFlow] = useState(5);
  const content = oxygenContent(hemoglobin, 1, 100);
  if (!content.ok)
    return <p role="alert">The example could not be calculated.</p>;
  const delivery = oxygenDelivery(content.value, flow);
  if (!delivery.ok)
    return <p role="alert">The example could not be calculated.</p>;
  return (
    <section className="oxygen-experiment" aria-labelledby={`${id}-title`}>
      <p className="kicker">Change one variable. Explain the difference.</p>
      <h2 id={`${id}-title`}>Same saturation. Different delivery.</h2>
      <p>
        Predict what happens when hemoglobin falls from 15 to 7.5 g/dL. Then
        change it below. Keep the blood flow unchanged for your first
        comparison.
      </p>
      <p className="experiment-assumptions">
        Fixed for this arithmetic exercise: SaO₂ 100% (fraction 1.0) and PaO₂
        100 mm Hg. These are independent example inputs, not a model of how an
        actual person responds.
      </p>
      <div className="experiment-controls">
        <label htmlFor={`${id}-hb`}>
          Hemoglobin <strong>{hemoglobin} g/dL</strong>
          <input
            id={`${id}-hb`}
            type="range"
            min="5"
            max="20"
            step="0.5"
            value={hemoglobin}
            onChange={(event) => setHemoglobin(Number(event.target.value))}
          />
          <span>Example range: 5–20 g/dL, not a treatment target.</span>
        </label>
        <label htmlFor={`${id}-flow`}>
          Cardiac output <strong>{flow} L/min</strong>
          <input
            id={`${id}-flow`}
            type="range"
            min="2"
            max="8"
            step="0.5"
            value={flow}
            onChange={(event) => setFlow(Number(event.target.value))}
          />
          <span>Example range: 2–8 L/min, not a treatment target.</span>
        </label>
      </div>
      <div className="experiment-results" aria-live="polite" aria-atomic="true">
        <div>
          <span>Oxygen in each deciliter</span>
          <strong>
            {content.value.toFixed(2)} <small>mL/dL</small>
          </strong>
          <p>CaO₂ = 1.34 × {hemoglobin} × 1 + 0.0031 × 100</p>
        </div>
        <div>
          <span>Oxygen delivered each minute</span>
          <strong>
            {delivery.value.toFixed(1)} <small>mL/min</small>
          </strong>
          <p>
            DO₂ = {content.value.toFixed(2)} × {flow} × 10
          </p>
        </div>
      </div>
      <details>
        <summary>Explain what changed</summary>
        <p>
          The dissolved term stays at 0.31 mL/dL because PaO₂ is fixed. Changing
          hemoglobin changes the bound term. Changing cardiac output changes
          delivery but leaves content unchanged. The ×10 converts liters to
          deciliters.
        </p>
        <p>
          At the starting values, content is 20.41 mL/dL and delivery is 1,020.5
          mL/min. At 7.5 g/dL with the same flow, content is 10.36 mL/dL and
          delivery is 518 mL/min. Content is slightly more than half because the
          dissolved term did not change.
        </p>
      </details>
      <button
        className="btn-quiet"
        type="button"
        onClick={() => {
          setHemoglobin(15);
          setFlow(5);
        }}
      >
        Reset experiment
      </button>
      <p className="experiment-assumptions">
        Uses this lesson’s declared teaching constants. It does not model oxygen
        extraction, dyshemoglobins or compensatory changes, diagnose disease, or
        recommend treatment. Clinical review is pending.{" "}
        <a href="#references">Read the lesson sources</a>.
      </p>
    </section>
  );
}
