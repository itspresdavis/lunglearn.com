"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LessonChecks } from "@/components/lesson-check";
import {
  ventilationChecks,
  ventilationComparisons,
} from "@/content/ventilation-lab";
import {
  calculateConsecutiveMechanics,
  calculateMechanics,
  defaultMechanics,
  mechanicsControls,
  type MechanicsParameter,
  type MechanicsParameters,
  type MechanicsPoint,
  type MechanicsResult,
} from "@/lib/respiratory-mechanics";

type Calculated = Extract<MechanicsResult, { ok: true }>;
const labActivities = {
  explore: { label: "Explore the model", heading: "Change a model input" },
  guided: {
    label: "Guided comparisons",
    heading: "Predict the pressure or timing change",
  },
  consecutive: {
    label: "Consecutive breaths",
    heading: "Watch remaining volume carry forward",
  },
  practice: { label: "Practice reasoning", heading: "Explain the mechanics" },
} as const;
type LabMode = keyof typeof labActivities;
type InputDraft = Record<MechanicsParameter, string>;
const initialDraft = () =>
  Object.fromEntries(
    mechanicsControls.map(({ key }) => [key, String(defaultMechanics[key])]),
  ) as InputDraft;
const format = (value: number, places = 1) => value.toFixed(places);

function Metrics({ result, label }: { result: Calculated; label: string }) {
  const m = result.metrics;
  return (
    <section className="vent-metrics" aria-label={`${label} calculated values`}>
      <h3>{label}</h3>
      <dl>
        <div>
          <dt>Peak airway pressure</dt>
          <dd>
            {format(m.peakPressureCmH2O)} <span>cm H₂O</span>
          </dd>
        </div>
        <div>
          <dt>Calculated zero-flow pressure</dt>
          <dd>
            {format(m.heldVolumePressureCmH2O)} <span>cm H₂O</span>
          </dd>
          <dd className="vent-metric-note">
            If volume were held with flow stopped. No hold is simulated.
          </dd>
        </div>
        <div>
          <dt>Inspiratory flow</dt>
          <dd>
            {format(m.inspiratoryFlowLPerMinute)} <span>L/min</span>
          </dd>
        </div>
        <div>
          <dt>Time constant (R × C)</dt>
          <dd>
            {format(m.timeConstantSeconds, 2)} <span>s</span>
          </dd>
        </div>
        <div>
          <dt>Available expiratory time</dt>
          <dd>
            {format(m.expiratoryTimeSeconds, 2)} <span>s</span>
          </dd>
        </div>
        <div>
          <dt>Volume above equilibrium at cycle end</dt>
          <dd>
            {format(m.remainingVolumeMl, 2)}{" "}
            <span>mL ({format(m.remainingVolumePercent, 2)}%)</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}

function waveformSnapshots(data: Calculated) {
  const inspiration = data.points.filter(
    (point) => point.phase === "inspiration",
  );
  const expiration = data.points.filter(
    (point) => point.phase === "expiration",
  );
  return [
    { label: "Inspiration starts", point: inspiration[0] },
    { label: "Inspiration ends", point: inspiration.at(-1)! },
    { label: "Expiration starts", point: expiration[0] },
    {
      label: "Expiration halfway",
      point: expiration[Math.floor(expiration.length / 2)],
    },
    { label: "Cycle ends", point: expiration.at(-1)! },
  ];
}

const traces = [
  { key: "pressureCmH2O", title: "Airway pressure", unit: "cm H₂O" },
  { key: "flowLPerMinute", title: "Flow", unit: "L/min" },
  { key: "volumeMl", title: "Volume above equilibrium", unit: "mL" },
] as const;
function Waveforms({
  baseline,
  comparison,
  labels = ["Starting example", "Changed example"],
}: {
  baseline: Calculated;
  comparison?: Calculated;
  labels?: readonly [string, string];
}) {
  const id = useId();
  const series = [
    {
      label: comparison ? labels[0] : "Current model",
      data: baseline,
    },
    ...(comparison ? [{ label: labels[1], data: comparison }] : []),
  ];
  const maxTime = Math.max(
    ...series.map(({ data }) => data.metrics.cycleSeconds),
  );
  return (
    <section className="vent-waveforms" aria-label="Calculated model waveforms">
      {comparison && (
        <p className="vent-legend">
          <span>
            <i aria-hidden="true" />
            {labels[0]}
          </span>
          <span>
            <i className="vent-changed" aria-hidden="true" />
            {labels[1]}
          </span>
        </p>
      )}
      <p className="vent-phase-times">
        {series.map(({ label, data }) => (
          <span key={label}>
            {label}: inspiration 0–
            {format(data.parameters.inspiratoryTimeSeconds, 2)} s; expiration{" "}
            {format(data.parameters.inspiratoryTimeSeconds, 2)}–
            {format(data.metrics.cycleSeconds, 2)} s.
          </span>
        ))}
      </p>
      {traces.map((trace) => {
        const values = series.flatMap(({ data }) =>
          data.points.map((point) => point[trace.key]),
        );
        const minimum = Math.floor(Math.min(0, ...values));
        const maximum = Math.ceil(Math.max(1, ...values) * 1.08);
        const range = maximum - minimum;
        const y = (value: number) => 8 + ((maximum - value) / range) * 144;
        const coords = (points: MechanicsPoint[]) =>
          points
            .map(
              (point) =>
                `${format((point.timeSeconds / maxTime) * 600, 2)},${format(y(point[trace.key]), 2)}`,
            )
            .join(" ");
        return (
          <figure className="vent-wave" key={trace.key}>
            <figcaption id={`${id}-${trace.key}-label`}>
              <strong>{trace.title}</strong>
              <span>{trace.unit}</span>
            </figcaption>
            <div className="vent-wave-plot">
              <div className="vent-y-axis" aria-hidden="true">
                <span>{format(maximum, 0)}</span>
                {minimum < 0 && (
                  <span
                    className="vent-zero-label"
                    style={{ top: `${(y(0) / 160) * 100}%` }}
                  >
                    0
                  </span>
                )}
                <span>{format(minimum, 0)}</span>
              </div>
              <svg
                viewBox="0 0 600 160"
                preserveAspectRatio="none"
                role="img"
                aria-labelledby={`${id}-${trace.key}-label ${id}-${trace.key}-description`}
              >
                <desc id={`${id}-${trace.key}-description`}>
                  Time within the plotted breath runs from zero to{" "}
                  {format(maxTime, 2)} seconds.{" "}
                  {trace.key === "pressureCmH2O"
                    ? "Pressure rises during constant-flow inspiration, then drops to the selected PEEP during expiration. The calculated zero-flow pressure is not a simulated hold."
                    : trace.key === "flowLPerMinute"
                      ? "Positive constant flow represents inspiration; negative exponential flow represents passive expiration."
                      : "Volume rises linearly during inspiration and decays exponentially during expiration. It is not total lung volume."}{" "}
                  Numerical values are available in the table below.
                </desc>
                <line
                  x1="0"
                  x2="600"
                  y1={y(0)}
                  y2={y(0)}
                  className="vent-zero"
                />
                {series.map(({ label, data }, index) => (
                  <polyline
                    key={label}
                    points={coords(data.points)}
                    className={
                      index ? "vent-trace vent-trace-changed" : "vent-trace"
                    }
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
            </div>
            <div className="vent-time-axis" aria-hidden="true">
              <span>0 s</span>
              <span>{format(maxTime, 2)} s</span>
            </div>
          </figure>
        );
      })}
      <p className="vent-note">
        Positive flow enters the compartment; negative flow leaves it. Vertical
        changes are idealized switches, not device transients. Each line stops
        at its own scheduled cycle end. Displayed decimals show arithmetic, not
        measurement accuracy.
      </p>
      <details className="vent-data">
        <summary>Read numerical waveform values</summary>
        <div
          className="vent-table-scroll"
          role="region"
          aria-label="Waveform value table"
          tabIndex={0}
        >
          <table>
            <caption>
              Calculated points from the same model used to draw the curves.
            </caption>
            <thead>
              <tr>
                <th scope="col">Example and point</th>
                <th scope="col">Time (s)</th>
                <th scope="col">Airway pressure (cm H₂O)</th>
                <th scope="col">Flow (L/min)</th>
                <th scope="col">Volume (mL)</th>
              </tr>
            </thead>
            <tbody>
              {series.flatMap(({ label, data }) =>
                waveformSnapshots(data).map(({ label: pointLabel, point }) => (
                  <tr key={`${label}-${pointLabel}`}>
                    <th scope="row">
                      {label}: {pointLabel}
                    </th>
                    <td>{format(point.timeSeconds, 2)}</td>
                    <td>{format(point.pressureCmH2O, 2)}</td>
                    <td>{format(point.flowLPerMinute, 2)}</td>
                    <td>{format(point.volumeMl, 2)}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

const comparisonBreathCount = 8;
const expirationLabels = ["Longer expiration", "Shorter expiration"] as const;

function ConsecutiveBreathComparison() {
  const [breaths] = useState(() => {
    const common = { ...defaultMechanics, resistanceCmH2OPerLPerSecond: 20 };
    return {
      longer: calculateConsecutiveMechanics(common, comparisonBreathCount),
      shorter: calculateConsecutiveMechanics(
        { ...common, ratePerMinute: 30 },
        comparisonBreathCount,
      ),
    };
  });
  const [breathIndex, setBreathIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = breathIndex === comparisonBreathCount - 1;

  useEffect(() => {
    if (!playing || last) return;
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    const timer = window.setTimeout(() => {
      if (!document.hidden) setBreathIndex(breathIndex + 1);
    }, 1600);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [breathIndex, last, playing]);

  const longer = breaths.longer[breathIndex];
  const shorter = breaths.shorter[breathIndex];
  return (
    <>
      <p>
        Compare eight fictional volume-controlled breaths. The longer example
        has 4 seconds to exhale and the shorter example has 1 second. Both start
        at PEEP equilibrium and deliver the same 500 mL during each 1-second
        inspiration. Their time constant is 1 second.
      </p>
      <p>
        Choose a breath and compare the volume at its start and end. Playback
        steps through the calculated breaths at a fixed reading pace.
      </p>
      <div className="vent-breath-controls">
        <label className="field vent-comparison-choice">
          Breath to inspect
          <select
            value={breathIndex}
            onChange={(event) => {
              setPlaying(false);
              setBreathIndex(Number(event.currentTarget.value));
            }}
          >
            {breaths.longer.map((_, index) => (
              <option key={index} value={index}>
                Breath {index + 1} of {comparisonBreathCount}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            if (last) setBreathIndex(0);
            setPlaying(last || !playing);
          }}
        >
          {last
            ? "Replay comparison"
            : playing
              ? "Pause comparison"
              : "Play comparison"}
        </button>
      </div>
      <div className="vent-metric-comparison">
        {[longer, shorter].map((data, index) => (
          <section className="vent-metrics" key={expirationLabels[index]}>
            <h3>{expirationLabels[index]}</h3>
            <dl>
              <div>
                <dt>Volume above equilibrium at start</dt>
                <dd>
                  {format(data.points[0].volumeMl, 2)} <span>mL</span>
                </dd>
              </div>
              <div>
                <dt>Volume above equilibrium at end</dt>
                <dd>
                  {format(data.metrics.remainingVolumeMl, 2)} <span>mL</span>
                </dd>
              </div>
            </dl>
          </section>
        ))}
      </div>
      <Waveforms
        baseline={longer}
        comparison={shorter}
        labels={expirationLabels}
      />
      <p className="vent-takeaway">
        The airway pressure trace stays at the selected PEEP during both
        expirations. Compare the volume traces at the end of each cycle to see
        how much carries into the next breath. In the shorter example, more
        volume carries forward. The remaining volume approaches a stable value
        as the volume exhaled per cycle approaches the volume delivered.
      </p>
      <p className="vent-note">
        Absolute lung volume, patient effort, flow limitation, gas exchange and
        device behavior are outside this passive model. The examples use fixed
        teaching values and require no patient information.
      </p>
    </>
  );
}

export function VentilationLaboratory() {
  const id = useId();
  const [mode, setMode] = useState<LabMode>("explore");
  const [draft, setDraft] = useState(initialDraft);
  const [comparisonId, setComparisonId] = useState(
    ventilationComparisons[0].id,
  );
  const [revealed, setRevealed] = useState(false);
  const [practiceRevision, setPracticeRevision] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusRequested = useRef(false);
  useEffect(() => {
    if (focusRequested.current) {
      heading.current?.focus();
      focusRequested.current = false;
    }
  }, [mode, practiceRevision]);
  const parameters = Object.fromEntries(
    mechanicsControls.map(({ key }) => [
      key,
      draft[key].trim() ? Number(draft[key]) : NaN,
    ]),
  ) as MechanicsParameters;
  const result = calculateMechanics(parameters);
  const baseline = calculateMechanics(defaultMechanics);
  const comparison =
    ventilationComparisons.find((item) => item.id === comparisonId) ??
    ventilationComparisons[0];
  const changed = calculateMechanics({
    ...defaultMechanics,
    ...comparison.change,
  });
  function chooseMode(next: LabMode) {
    if (next === mode) return;
    focusRequested.current = true;
    setMode(next);
  }
  return (
    <section className="vent-lab" aria-label="Ventilation learning workspace">
      <div
        className="vent-modes"
        role="group"
        aria-label="Choose a learning activity"
      >
        {(Object.keys(labActivities) as LabMode[]).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            aria-controls={`${id}-activity`}
            onClick={() => chooseMode(value)}
          >
            {labActivities[value].label}
          </button>
        ))}
      </div>
      <div id={`${id}-activity`}>
        <h2 ref={heading} tabIndex={-1}>
          {labActivities[mode].heading}
        </h2>
        {mode === "explore" ? (
          <>
            <p>
              Start with the example, change one input, and compare the
              resulting curves. Values update as you edit. These are teaching
              controls, not suggested patient settings.
            </p>
            <div className="vent-explore">
              <div className="vent-inputs">
                <fieldset>
                  <legend>Model inputs</legend>
                  {mechanicsControls.map((control) => {
                    const issue = !result.ok
                      ? result.issues.find(({ field }) => field === control.key)
                      : undefined;
                    return (
                      <label
                        className="field"
                        key={control.key}
                        htmlFor={`${id}-${control.key}`}
                      >
                        <span>
                          {control.label} <small>({control.unit})</small>
                        </span>
                        <input
                          id={`${id}-${control.key}`}
                          type="number"
                          inputMode="decimal"
                          min={control.min}
                          max={control.max}
                          step={control.step}
                          value={draft[control.key]}
                          onChange={(event) =>
                            setDraft((current) => ({
                              ...current,
                              [control.key]: event.target.value,
                            }))
                          }
                          aria-invalid={Boolean(issue)}
                          aria-describedby={
                            issue
                              ? `${id}-${control.key}-error`
                              : `${id}-input-limits`
                          }
                        />
                        {issue && (
                          <span
                            className="vent-field-error"
                            id={`${id}-${control.key}-error`}
                          >
                            {issue.message}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </fieldset>
                <button
                  className="btn-quiet"
                  type="button"
                  onClick={() => setDraft(initialDraft())}
                >
                  Reset model
                </button>
                <p id={`${id}-input-limits`} className="vent-note">
                  Input bounds keep the exercise manageable. They are not
                  clinical reference ranges or safety limits. No patient
                  information is needed.
                </p>
              </div>
              <div className="vent-output">
                {result.ok ? (
                  <>
                    <Metrics result={result} label="Current model" />
                    <Waveforms baseline={result} />
                  </>
                ) : (
                  <div className="vent-input-error" role="alert">
                    <h3>Check the model inputs</h3>
                    <p>
                      The curves and calculated results are cleared until all
                      inputs are valid.
                    </p>
                    <ul>
                      {result.issues.map((issue) => (
                        <li key={issue.field}>{issue.message}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : mode === "guided" ? (
          <>
            <p>
              Each comparison uses the same starting example: 500 mL, 12
              breaths/min, 1-second inspiration, compliance 50 mL/cm H₂O,
              resistance 10 cm H₂O/(L/s), and PEEP 5 cm H₂O.
            </p>
            <label className="field vent-comparison-choice">
              Comparison
              <select
                value={comparisonId}
                onChange={(event) => {
                  setComparisonId(event.target.value);
                  setRevealed(false);
                }}
              >
                {ventilationComparisons.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
            <div className="vent-prediction">
              <h3>{comparison.title}</h3>
              <p>{comparison.prediction}</p>
              <button
                type="button"
                className="btn"
                aria-expanded={revealed}
                aria-controls={`${id}-comparison`}
                onClick={() => setRevealed((current) => !current)}
              >
                {revealed ? "Hide comparison" : "Show comparison and reasoning"}
              </button>
            </div>
            {baseline.ok &&
              changed.ok &&
              (revealed ? (
                <div id={`${id}-comparison`}>
                  <p className="vent-comparison-explanation" role="status">
                    {comparison.explanation}
                  </p>
                  <div className="vent-metric-comparison">
                    <Metrics result={baseline} label="Starting example" />
                    <Metrics result={changed} label="Changed example" />
                  </div>
                  <Waveforms baseline={baseline} comparison={changed} />
                  <p className="vent-takeaway">
                    <strong>What to remember:</strong> {comparison.takeaway}
                  </p>
                </div>
              ) : (
                <div id={`${id}-comparison`}>
                  <Metrics result={baseline} label="Starting example" />
                  <Waveforms baseline={baseline} />
                </div>
              ))}
          </>
        ) : mode === "consecutive" ? (
          <ConsecutiveBreathComparison />
        ) : (
          <>
            <p>
              Four original questions about this simplified model. Compare your
              reasoning with the explanation after each answer. This activity
              does not assess clinical competence.
            </p>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => {
                focusRequested.current = true;
                setPracticeRevision((current) => current + 1);
              }}
            >
              Restart practice
            </button>
            <LessonChecks key={practiceRevision} checks={ventilationChecks} />
            <p className="vent-note">
              Leaving this practice panel also clears its answers. No account,
              saved score or cloud synchronization is used.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
