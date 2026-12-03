import type { FormEventHandler } from "react";
import type { BloodGasPreset } from "@/content/simulator/blood-gas";
import { gasLimits } from "@/lib/simulator/gas-exchange";
import { BloodGasSample, type SavedGasSample } from "./blood-gas-sample";

export function BloodGasSetup({
  presets,
  preset,
  caseTitle,
  initial,
  choice,
  customError,
  formReady,
  onSelectPreset,
  onStartCustom,
  onChoice,
}: {
  presets: BloodGasPreset[];
  preset: BloodGasPreset | undefined;
  caseTitle: string;
  initial: SavedGasSample;
  choice: number | null;
  customError: string;
  formReady: boolean;
  onSelectPreset: FormEventHandler<HTMLFormElement>;
  onStartCustom: FormEventHandler<HTMLFormElement>;
  onChoice: (choice: number) => void;
}) {
  return (
    <section className="gas-panel" aria-labelledby="gas-case-title">
      <div className="gas-step">
        <span>1</span>
        <h2 id="gas-case-title">Read a starting sample</h2>
      </div>
      <form className="gas-select" onSubmit={onSelectPreset}>
        <label>
          <span>Fictional case</span>
          <select name="caseId" defaultValue={presets[0].id}>
            {presets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-quiet" disabled={!formReady}>
          Start selected case
        </button>
      </form>
      <div className="gas-reading-grid">
        <div>
          <h3>{caseTitle}</h3>
          <p className="gas-note">
            {preset?.history ??
              "This sample uses the values you supplied for a fictional adult."}
          </p>
          <BloodGasSample sample={initial} />
        </div>
        {preset && (
          <div className="gas-check">
            <h3>{preset.check.question}</h3>
            <div
              className="gas-choices"
              role="group"
              aria-label="Choose an interpretation"
            >
              {preset.check.choices.map(({ label }, index) => (
                <button
                  className="gas-choice"
                  type="button"
                  key={label}
                  aria-pressed={choice === index}
                  onClick={() => onChoice(index)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div aria-live="polite">
              {choice !== null && (
                <p className="gas-feedback">
                  <strong>
                    {preset.check.choices[choice].correct
                      ? "That fits these values."
                      : "Check the pattern again."}
                  </strong>{" "}
                  {preset.check.choices[choice].reason}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
      <details className="gas-details">
        <summary>Create a fictional starting sample</summary>
        <p>
          Use made-up numbers. Enter pH, PaCO₂ and bicarbonate from the same
          fictional arterial draw. The custom case starts with the currently
          applied breath pattern and the oxygen fraction you enter. Your
          starting pH is shown alongside the calculated value.
        </p>
        <form onSubmit={onStartCustom}>
          <div className="gas-fields">
            <label>
              <span>pH</span>
              <input
                name="pH"
                type="number"
                step="0.01"
                min={gasLimits.pH[0]}
                max={gasLimits.pH[1]}
                defaultValue="7.26"
                required
              />
            </label>
            <label>
              <span>PaCO₂ (mm Hg)</span>
              <input
                name="paCo2MmHg"
                type="number"
                step="0.1"
                min={gasLimits.paCo2MmHg[0]}
                max={gasLimits.paCo2MmHg[1]}
                defaultValue="60"
                required
              />
            </label>
            <label>
              <span>HCO₃⁻ (mmol/L)</span>
              <input
                name="bicarbonateMmolL"
                type="number"
                step="0.1"
                min={gasLimits.bicarbonateMmolL[0]}
                max={gasLimits.bicarbonateMmolL[1]}
                defaultValue="26"
                required
              />
            </label>
            <label>
              <span>PaO₂ (mm Hg, optional)</span>
              <input name="paO2" type="number" step="0.1" min="0.1" max="713" />
            </label>
            <label>
              <span>Starting FiO₂ (%)</span>
              <input
                name="startingFiO2"
                type="number"
                step="1"
                min="21"
                max="100"
                defaultValue="21"
                required
              />
            </label>
          </div>
          <button type="submit" className="btn-quiet" disabled={!formReady}>
            Start custom case
          </button>
          <div aria-live="polite">
            {customError && <p className="gas-error">{customError}</p>}
          </div>
        </form>
      </details>
    </section>
  );
}
