"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type {
  BloodGasPreset,
  GasBreathPattern,
} from "@/content/simulator/blood-gas";
import {
  advanceGasState,
  createGasState,
  estimateAlveolarVentilation,
  measureGasState,
} from "@/lib/simulator/gas-exchange";
import type { GasInputs, GasState } from "@/lib/simulator/gas-exchange";
import {
  BloodGasSample,
  GasComparison,
  formatGasTime,
} from "./blood-gas-sample";
import type { SavedGasSample } from "./blood-gas-sample";
import { BloodGasSetup } from "./blood-gas-setup";
import { useSimulatorFormReady } from "./use-simulator-form-ready";

type Session = {
  generation: number;
  caseId: string;
  caseTitle: string;
  state: GasState;
  breathing: GasBreathPattern;
  samples: SavedGasSample[];
  pending: SavedGasSample | null;
};

const fields = [
  {
    name: "exhaledTidalVolumeMl",
    label: "Exhaled tidal volume",
    unit: "mL",
    min: 0,
    max: 1500,
    step: 1,
  },
  {
    name: "ratePerMinute",
    label: "Breath rate",
    unit: "breaths/min",
    min: 0,
    max: 60,
    step: 1,
  },
  {
    name: "deadSpaceMl",
    label: "Dead space",
    unit: "mL/breath",
    min: 0,
    max: 600,
    step: 1,
  },
  {
    name: "carbonDioxideProductionMlPerMinute",
    label: "CO₂ production",
    unit: "mL/min",
    min: 50,
    max: 500,
    step: 1,
  },
  {
    name: "inspiredOxygenFraction",
    label: "FiO₂",
    unit: "%",
    min: 21,
    max: 100,
    step: 1,
  },
] as const;

function inputsFromPattern(breathing: GasBreathPattern): GasInputs {
  return {
    alveolarVentilationLPerMinute: estimateAlveolarVentilation(
      breathing.exhaledTidalVolumeMl,
      breathing.ratePerMinute,
      breathing.deadSpaceMl,
    ),
    carbonDioxideProductionMlPerMinute:
      breathing.carbonDioxideProductionMlPerMinute,
    inspiredOxygenFraction: breathing.inspiredOxygenFraction,
  };
}

function buildSample(
  state: GasState,
  breathing: GasBreathPattern,
  caseTitle: string,
  observedPaO2MmHg: number | null = null,
  providedPH: number | null = null,
): SavedGasSample {
  return {
    ...measureGasState(state, inputsFromPattern(breathing)),
    minuteVentilation:
      (breathing.exhaledTidalVolumeMl * breathing.ratePerMinute) / 1000,
    deadSpaceMl: breathing.deadSpaceMl,
    caseTitle,
    observedPaO2MmHg,
    providedPH,
  };
}

function startSession(preset: BloodGasPreset, generation: number): Session {
  const state = createGasState(preset.gas);
  return {
    generation,
    caseId: preset.id,
    caseTitle: preset.title,
    state,
    breathing: preset.breathing,
    samples: [
      buildSample(
        state,
        preset.breathing,
        preset.title,
        preset.observedPaO2MmHg,
      ),
    ],
    pending: null,
  };
}

function readNumber(form: FormData, key: string): number {
  const raw = form.get(key);
  return typeof raw === "string" && raw.trim() ? Number(raw) : NaN;
}

function errorMessage(error: unknown): string {
  return error instanceof RangeError
    ? error.message
    : "The simulator could not use these inputs.";
}

export function BloodGasLab({ presets }: { presets: BloodGasPreset[] }) {
  const [session, setSession] = useState(() => startSession(presets[0], 0));
  const [choice, setChoice] = useState<number | null>(null);
  const [stepMessage, setStepMessage] = useState("");
  const [stepError, setStepError] = useState("");
  const [customError, setCustomError] = useState("");
  const [comparison, setComparison] = useState<
    [SavedGasSample | null, SavedGasSample | null]
  >([null, null]);
  const preset = presets.find((candidate) => candidate.id === session.caseId);
  const initial = session.samples[0];
  const formReady = useSimulatorFormReady();
  const latest = session.samples[session.samples.length - 1];
  const newestIsInitial = latest.elapsedSeconds === 0;
  const inputs = inputsFromPattern(session.breathing);
  const pending = session.pending;

  function replaceSession(next: Session) {
    setSession(next);
    setChoice(null);
    setStepError("");
    setCustomError("");
    setStepMessage(`Started ${next.caseTitle}.`);
  }

  function selectPreset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const caseId = new FormData(event.currentTarget).get("caseId");
    const selected = presets.find((candidate) => candidate.id === caseId);
    if (selected)
      replaceSession(startSession(selected, session.generation + 1));
  }

  function startCustom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const pH = readNumber(form, "pH");
      const state = createGasState({
        pH,
        paCo2MmHg: readNumber(form, "paCo2MmHg"),
        bicarbonateMmolL: readNumber(form, "bicarbonateMmolL"),
      });
      const rawArterial = form.get("paO2");
      const arterial =
        typeof rawArterial === "string" && rawArterial.trim()
          ? Number(rawArterial)
          : null;
      const inspiredOxygenFraction = readNumber(form, "startingFiO2") / 100;
      if (
        arterial !== null &&
        (!Number.isFinite(arterial) ||
          arterial <= 0 ||
          arterial > inspiredOxygenFraction * (760 - 47))
      ) {
        throw new RangeError(
          "Arterial PO₂ must be positive and cannot exceed the inspired oxygen pressure at the model's sea-level settings. Check PaO₂ and FiO₂.",
        );
      }
      const breathing = {
        ...session.breathing,
        inspiredOxygenFraction,
      };
      const title = "Custom fictional sample";
      replaceSession({
        generation: session.generation + 1,
        caseId: "custom",
        caseTitle: title,
        state,
        breathing,
        samples: [buildSample(state, breathing, title, arterial, pH)],
        pending: null,
      });
    } catch (error) {
      setCustomError(errorMessage(error));
    }
  }

  function applyBreathing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const breathing = {
      exhaledTidalVolumeMl: readNumber(form, "exhaledTidalVolumeMl"),
      ratePerMinute: readNumber(form, "ratePerMinute"),
      deadSpaceMl: readNumber(form, "deadSpaceMl"),
      carbonDioxideProductionMlPerMinute: readNumber(
        form,
        "carbonDioxideProductionMlPerMinute",
      ),
      inspiredOxygenFraction: readNumber(form, "inspiredOxygenFraction") / 100,
    };
    try {
      measureGasState(session.state, inputsFromPattern(breathing));
      setSession({ ...session, breathing });
      setStepError("");
      setStepMessage(
        "Applied for the next advance. The saved blood gas is unchanged.",
      );
    } catch (error) {
      setStepError(errorMessage(error));
    }
  }

  function advance(seconds: number) {
    try {
      const state = advanceGasState(session.state, inputs, seconds);
      setSession({
        ...session,
        state,
        pending: buildSample(state, session.breathing, session.caseTitle),
      });
      setStepError("");
      setStepMessage(
        `Advanced to ${formatGasTime(state.elapsedSeconds)}. A sample is ready to draw.`,
      );
    } catch (error) {
      setStepError(
        `Time stayed at ${formatGasTime(session.state.elapsedSeconds)}. ${errorMessage(error)}`,
      );
    }
  }

  function drawSample() {
    if (!pending) return;
    // Keep the baseline and the four most recent follow-up samples.
    setSession({
      ...session,
      samples: [initial, ...session.samples.slice(1).slice(-3), pending],
      pending: null,
    });
    setStepError("");
    setStepMessage(
      `Drew a fictional sample at ${formatGasTime(pending.elapsedSeconds)}.`,
    );
  }

  function keepSample(slot: 0 | 1) {
    setComparison(
      slot === 0 ? [latest, comparison[1]] : [comparison[0], latest],
    );
    setStepMessage(
      `Saved the current reading as sample ${slot === 0 ? "A" : "B"}.`,
    );
  }

  return (
    <div className="gas-lab">
      <BloodGasSetup
        presets={presets}
        preset={preset}
        caseTitle={session.caseTitle}
        initial={initial}
        choice={choice}
        customError={customError}
        formReady={formReady}
        onChoice={setChoice}
        onSelectPreset={selectPreset}
        onStartCustom={startCustom}
      />

      <div className="gas-work-grid">
        <section className="gas-panel" aria-labelledby="gas-change-title">
          <div className="gas-step">
            <span>2</span>
            <h2 id="gas-change-title">Change the breath pattern</h2>
          </div>
          <p>
            To isolate the effect of dead space, run the same case twice for the
            same amount of time. Keep breath rate, volume and CO₂ production
            fixed.
          </p>
          <form onSubmit={applyBreathing} key={session.generation}>
            <div className="gas-fields">
              {fields.map(({ name, label, unit, min, max, step }) => (
                <label key={name}>
                  <span>
                    {label} <small>({unit})</small>
                  </span>
                  <input
                    name={name}
                    type="number"
                    step={step}
                    min={min}
                    max={max}
                    required
                    defaultValue={
                      name === "inspiredOxygenFraction"
                        ? Math.round(session.breathing[name] * 100)
                        : session.breathing[name]
                    }
                  />
                </label>
              ))}
            </div>
            <button type="submit" className="btn" disabled={!formReady}>
              Apply breath pattern
            </button>
          </form>
          <dl className="gas-sample-secondary gas-applied">
            <div>
              <dt>Applied minute ventilation</dt>
              <dd>
                {(
                  (session.breathing.exhaledTidalVolumeMl *
                    session.breathing.ratePerMinute) /
                  1000
                ).toFixed(2)}{" "}
                L/min
              </dd>
            </div>
            <div>
              <dt>Applied alveolar ventilation</dt>
              <dd>{inputs.alveolarVentilationLPerMinute.toFixed(2)} L/min</dd>
            </div>
          </dl>
          <p className="gas-note">
            Minute ventilation counts all exhaled air. This model subtracts a
            fixed dead-space volume per breath to estimate the air available for
            gas exchange.
          </p>
        </section>

        <section className="gas-panel" aria-labelledby="gas-advance-title">
          <div className="gas-step">
            <span>3</span>
            <h2 id="gas-advance-title">Advance and sample</h2>
          </div>
          <p>
            Clock <strong>{formatGasTime(session.state.elapsedSeconds)}</strong>{" "}
            · fictional time
          </p>
          <div className="gas-button-row">
            <button
              className="btn-quiet"
              type="button"
              onClick={() => advance(30)}
            >
              +30 seconds
            </button>
            <button
              className="btn-quiet"
              type="button"
              onClick={() => advance(120)}
            >
              +2 minutes
            </button>
            <button
              className="btn-quiet"
              type="button"
              onClick={() => advance(300)}
            >
              +5 minutes
            </button>
          </div>
          <div className="gas-button-row">
            <button
              className="btn"
              type="button"
              disabled={!pending}
              onClick={drawSample}
            >
              Draw a blood gas
            </button>
          </div>
          <p role="status" className="gas-note gas-step-message">
            {stepMessage}
          </p>
          {stepError && (
            <p role="alert" className="gas-error">
              {stepError}
            </p>
          )}
          {newestIsInitial ? (
            <p className="gas-note gas-sample-hint">
              You can keep the starting sample for comparison. Advance time,
              then draw a blood gas to see a follow-up sample here.
            </p>
          ) : (
            <>
              <h3>Latest sample</h3>
              <BloodGasSample sample={latest} />
              <p className="gas-note">
                PaCO₂ changed from {initial.paCo2MmHg.toFixed(1)} to{" "}
                {latest.paCo2MmHg.toFixed(1)} mm Hg. The model holds bicarbonate
                constant over these short intervals.
              </p>
            </>
          )}
          <div className="gas-button-row">
            <button
              className="btn-quiet"
              type="button"
              onClick={() => keepSample(0)}
            >
              Keep as sample A
            </button>
            <button
              className="btn-quiet"
              type="button"
              onClick={() => keepSample(1)}
            >
              Keep as sample B
            </button>
          </div>
          {session.samples.length > 2 && (
            <details className="gas-details">
              <summary>Previous samples</summary>
              <ul>
                {session.samples.slice(0, -1).map((sample) => (
                  <li key={sample.elapsedSeconds}>
                    {formatGasTime(sample.elapsedSeconds)} · pH{" "}
                    {sample.pH.toFixed(2)} · PaCO₂ {sample.paCo2MmHg.toFixed(1)}{" "}
                    mm Hg
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      </div>

      <section className="gas-panel" aria-labelledby="gas-compare-title">
        <div className="gas-step">
          <span>4</span>
          <h2 id="gas-compare-title">Compare your samples</h2>
        </div>
        <GasComparison
          samples={comparison}
          onClear={() => {
            setComparison([null, null]);
            setStepMessage("Cleared the comparison samples.");
          }}
        />
      </section>
    </div>
  );
}
