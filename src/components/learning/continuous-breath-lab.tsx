"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  advanceBreath,
  initialBreathState,
  sampleBreath,
  validateBreathSettings,
  type BreathSample,
  type BreathSettings,
} from "@/lib/ventilation/breath-engine";

const initialSettings: BreathSettings = {
  mode: "volume-control",
  tidalVolumeMl: 500,
  ratePerMinute: 12,
  inspiratoryTimeSeconds: 1,
  complianceMlPerCmH2O: 50,
  resistanceCmH2OPerLPerSecond: 10,
  peepCmH2O: 5,
};
type Draft = {
  mode: "volume-control" | "pressure-control";
  tidalVolumeMl: string;
  pressureAbovePeepCmH2O: string;
  ratePerMinute: string;
  inspiratoryTimeSeconds: string;
  complianceMlPerCmH2O: string;
  resistanceCmH2OPerLPerSecond: string;
  peepCmH2O: string;
};
const initialDraft: Draft = {
  mode: "volume-control",
  tidalVolumeMl: "500",
  pressureAbovePeepCmH2O: "15",
  ratePerMinute: "12",
  inspiratoryTimeSeconds: "1",
  complianceMlPerCmH2O: "50",
  resistanceCmH2OPerLPerSecond: "10",
  peepCmH2O: "5",
};
const controls = [
  ["ratePerMinute", "Breath rate (breaths/min)", 5, 40, 1],
  ["inspiratoryTimeSeconds", "Inspiratory time (s)", 0.1, 2.5, 0.1],
  [
    "complianceMlPerCmH2O",
    "Respiratory-system compliance (mL/cm H₂O)",
    10,
    100,
    1,
  ],
  ["resistanceCmH2OPerLPerSecond", "Resistance (cm H₂O/(L/s))", 2, 40, 1],
  ["peepCmH2O", "PEEP (cm H₂O)", 0, 20, 1],
] as const;

type Snapshot = { sample: BreathSample; points: BreathSample[] };
function initialSnapshot(settings: BreathSettings): Snapshot {
  const sample = sampleBreath(initialBreathState(settings), settings);
  return { sample, points: [sample] };
}

function toSettings(draft: Draft): BreathSettings | null {
  const keys: (keyof Draft)[] = [
    "ratePerMinute",
    "inspiratoryTimeSeconds",
    "complianceMlPerCmH2O",
    "resistanceCmH2OPerLPerSecond",
    "peepCmH2O",
    draft.mode === "volume-control"
      ? "tidalVolumeMl"
      : "pressureAbovePeepCmH2O",
  ];
  if (keys.some((key) => !draft[key].trim())) return null;
  const common = {
    ratePerMinute: Number(draft.ratePerMinute),
    inspiratoryTimeSeconds: Number(draft.inspiratoryTimeSeconds),
    complianceMlPerCmH2O: Number(draft.complianceMlPerCmH2O),
    resistanceCmH2OPerLPerSecond: Number(draft.resistanceCmH2OPerLPerSecond),
    peepCmH2O: Number(draft.peepCmH2O),
  };
  return draft.mode === "volume-control"
    ? {
        ...common,
        mode: draft.mode,
        tidalVolumeMl: Number(draft.tidalVolumeMl),
      }
    : {
        ...common,
        mode: draft.mode,
        pressureAbovePeepCmH2O: Number(draft.pressureAbovePeepCmH2O),
      };
}

const traces = [
  {
    label: "Airway pressure",
    unit: "cm H₂O",
    value: (point: BreathSample) => point.airwayPressureCmH2O,
  },
  {
    label: "Flow",
    unit: "L/min",
    value: (point: BreathSample) => point.flowLitersPerSecond * 60,
  },
  {
    label: "Volume above PEEP equilibrium",
    unit: "mL",
    value: (point: BreathSample, settings: BreathSettings) =>
      (point.volumeLiters -
        (settings.complianceMlPerCmH2O / 1000) * settings.peepCmH2O) *
      1000,
  },
] as const;

function Trace({
  label,
  unit,
  values,
  points,
}: {
  label: string;
  unit: string;
  values: number[];
  points: BreathSample[];
}) {
  const min = Math.floor(Math.min(0, ...values));
  const max = Math.ceil(Math.max(1, ...values));
  const start = points[0].timeSeconds;
  const span = Math.max(0.1, points[points.length - 1].timeSeconds - start);
  const coordinates = points
    .map(
      (point, index) =>
        `${(((point.timeSeconds - start) / span) * 400).toFixed(2)},${(98 - ((values[index] - min) / (max - min)) * 96).toFixed(2)}`,
    )
    .join(" ");
  return (
    <figure className="continuous-trace">
      <figcaption>
        <strong>{label}</strong>
        <span>
          {min}–{max} {unit}
        </span>
      </figcaption>
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
        <line
          x1="0"
          x2="400"
          y1={98 - ((0 - min) / (max - min)) * 96}
          y2={98 - ((0 - min) / (max - min)) * 96}
        />
        <polyline points={coordinates} />
      </svg>
    </figure>
  );
}

export function ContinuousBreathLab() {
  const id = useId();
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [settings, setSettings] = useState<BreathSettings>(initialSettings);
  const [snapshot, setSnapshot] = useState(() =>
    initialSnapshot(initialSettings),
  );
  const snapshotRef = useRef(snapshot);
  const activeRef = useRef(false);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("Ready. The simulation is paused.");
  const [errors, setErrors] = useState<string[]>([]);

  function reset(next: BreathSettings) {
    const initial = initialSnapshot(next);
    snapshotRef.current = initial;
    setSnapshot(initial);
  }
  useEffect(() => {
    if (!running) return;
    activeRef.current = true;
    const stopWhenHidden = () => {
      if (document.hidden) {
        activeRef.current = false;
        setRunning(false);
        setMessage("Paused because this tab is in the background.");
      }
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    const timer = window.setInterval(() => {
      if (!activeRef.current) return;
      try {
        const previous = snapshotRef.current;
        const sample = sampleBreath(
          advanceBreath(previous.sample, settings, 0.1),
          settings,
        );
        const next = {
          sample,
          points: [...previous.points, sample].slice(-101),
        };
        snapshotRef.current = next;
        setSnapshot(next);
      } catch {
        activeRef.current = false;
        setRunning(false);
        setMessage(
          "The model reached its supported limit and paused. Reset or change the settings.",
        );
      }
    }, 100);
    return () => {
      activeRef.current = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", stopWhenHidden);
    };
  }, [running, settings]);

  function applySettings() {
    const next = toSettings(draft);
    const issues = next
      ? validateBreathSettings(next)
      : ["Complete each setting before applying it."];
    if (!next || issues.length) {
      setErrors(issues);
      return;
    }
    setErrors([]);
    activeRef.current = false;
    setRunning(false);
    setSettings(next);
    reset(next);
    setMessage(
      "Settings applied. The model has restarted at PEEP equilibrium and is paused.",
    );
  }
  function setField(key: keyof Draft, value: string) {
    setDraft((previous) => ({ ...previous, [key]: value }));
  }
  const sample = snapshot.sample;
  const relativeVolume =
    (sample.volumeLiters -
      (settings.complianceMlPerCmH2O / 1000) * settings.peepCmH2O) *
    1000;
  return (
    <section className="continuous-lab" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Compare consecutive breaths</h2>
      <p>
        See how volume or pressure control changes the same passive model over
        several breaths. Unlike the single-breath example above, remaining
        volume carries into the next breath.
      </p>
      <details
        onToggle={(event) => {
          if (!event.currentTarget.open && activeRef.current) {
            activeRef.current = false;
            setRunning(false);
            setMessage("Simulation paused when the model was closed.");
          }
        }}
      >
        <summary>Open the continuous-breath model</summary>
        <p>
          This is a simplified mathematical teaching model, not a ventilator or
          a prediction of a person’s response. Clinical review is pending. No
          effort, leak, holds, alarms or gas exchange are modeled.
        </p>
        <div className="continuous-workspace">
          <form
            className="continuous-settings"
            onSubmit={(event) => {
              event.preventDefault();
              applySettings();
            }}
            noValidate
          >
            <h3>Model settings</h3>
            <label>
              Control strategy
              <select
                value={draft.mode}
                onChange={(event) =>
                  setField("mode", event.currentTarget.value)
                }
              >
                <option value="volume-control">
                  Volume control, constant flow
                </option>
                <option value="pressure-control">
                  Pressure control, immediate pressure rise
                </option>
              </select>
            </label>
            {draft.mode === "volume-control" ? (
              <label>
                Delivered volume (mL)
                <input
                  type="number"
                  min="100"
                  max="1000"
                  step="10"
                  value={draft.tidalVolumeMl}
                  onChange={(event) =>
                    setField("tidalVolumeMl", event.currentTarget.value)
                  }
                />
              </label>
            ) : (
              <label>
                Inspiratory pressure above PEEP (cm H₂O)
                <input
                  type="number"
                  min="1"
                  max="40"
                  step="1"
                  value={draft.pressureAbovePeepCmH2O}
                  onChange={(event) =>
                    setField(
                      "pressureAbovePeepCmH2O",
                      event.currentTarget.value,
                    )
                  }
                />
              </label>
            )}
            {controls.map(([key, label, min, max, step]) => (
              <label key={key}>
                {label}
                <input
                  type="number"
                  min={min}
                  max={max}
                  step={step}
                  value={draft[key]}
                  onChange={(event) => setField(key, event.currentTarget.value)}
                />
              </label>
            ))}
            {errors.length > 0 && (
              <div role="alert">
                <p>Check the settings:</p>
                <ul>
                  {errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
            <button type="submit">Apply settings and restart</button>
            <p>
              Applying settings pauses the model and starts again at PEEP
              equilibrium.
            </p>
          </form>
          <div className="continuous-display">
            <div className="continuous-actions">
              <button
                type="button"
                onClick={() => {
                  activeRef.current = !running;
                  setRunning(!running);
                  setMessage(
                    running ? "Simulation paused." : "Simulation running.",
                  );
                }}
              >
                {running ? "Pause" : "Start simulation"}
              </button>
              <button
                type="button"
                onClick={() => {
                  activeRef.current = false;
                  setRunning(false);
                  reset(settings);
                  setMessage("Simulation reset and paused.");
                }}
              >
                Reset
              </button>
            </div>
            <p role="status">{message}</p>
            <p>
              <strong>Applied strategy:</strong>{" "}
              {settings.mode === "volume-control"
                ? "Volume control, constant flow"
                : "Pressure control, immediate pressure rise"}
              . <strong>Phase:</strong> {sample.phase}.{" "}
              <strong>Model time:</strong> {sample.timeSeconds.toFixed(1)} s.
            </p>
            <p className="continuous-chart-note">
              Most recent 10 seconds, sampled every 0.1 s. Positive flow is
              inspiration; negative flow is expiration. The scale adjusts to the
              displayed data.
            </p>
            {traces.map((trace) => (
              <Trace
                key={trace.label}
                label={trace.label}
                unit={trace.unit}
                points={snapshot.points}
                values={snapshot.points.map((point) =>
                  trace.value(point, settings),
                )}
              />
            ))}
            <details>
              <summary>Read current values and recent samples</summary>
              <p>
                Volume is relative to the equilibrium at the selected PEEP, not
                total lung volume. Pressure switches are idealized; there is no
                simulated hold.
              </p>
              <p>
                Current: pressure {sample.airwayPressureCmH2O.toFixed(1)} cm
                H₂O; flow {(sample.flowLitersPerSecond * 60).toFixed(1)} L/min;
                volume {relativeVolume.toFixed(1)} mL.
              </p>
              <div className="continuous-table">
                <table>
                  <caption>Recent model samples</caption>
                  <thead>
                    <tr>
                      <th scope="col">Time (s)</th>
                      <th scope="col">Phase</th>
                      <th scope="col">Pressure (cm H₂O)</th>
                      <th scope="col">Flow (L/min)</th>
                      <th scope="col">Volume (mL)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {snapshot.points.slice(-8).map((point, index) => (
                      <tr key={`${point.timeSeconds}-${index}`}>
                        <td>{point.timeSeconds.toFixed(1)}</td>
                        <td>{point.phase}</td>
                        <td>{point.airwayPressureCmH2O.toFixed(1)}</td>
                        <td>{(point.flowLitersPerSecond * 60).toFixed(1)}</td>
                        <td>
                          {(
                            (point.volumeLiters -
                              (settings.complianceMlPerCmH2O / 1000) *
                                settings.peepCmH2O) *
                            1000
                          ).toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            <p>
              The simulation uses fixed 0.1-second steps and pauses when the tab
              is hidden. Its speed may slow if the browser is busy; it does not
              catch up in the background.
            </p>
          </div>
        </div>
      </details>
    </section>
  );
}
