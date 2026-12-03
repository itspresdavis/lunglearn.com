"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type {
  WaveformChallenge,
  WaveformTrace,
} from "@/content/simulator/waveform-challenges";

const graphHeight = 116;
const graphWidth = 600;
const graphPadding = 7;

type WaveformField = "pressureCmH2O" | "flowLPerMinute";

function axisValues(traces: WaveformTrace[], field: WaveformField) {
  const values = traces.flatMap((trace) =>
    trace.points.map((point) => point[field]),
  );
  if (field === "flowLPerMinute") {
    const bound =
      20 *
      Math.ceil(
        Math.max(20, Math.abs(Math.min(...values)), Math.max(...values)) / 20,
      );
    return [bound, 0, -bound];
  }
  const bound = 10 * Math.ceil(Math.max(10, ...values) / 10);
  return [bound, bound / 2, 0];
}

function TraceGraph({
  field,
  traces,
  highlightEnd,
}: {
  field: WaveformField;
  traces: WaveformTrace[];
  highlightEnd: boolean;
}) {
  const pressure = field === "pressureCmH2O";
  const title = pressure ? "Airway pressure" : "Flow";
  const unit = pressure ? "cm H₂O" : "L/min";
  const ticks = axisValues(traces, field);
  const maximum = ticks[0];
  const minimum = ticks[2];
  const duration = Math.max(
    ...traces.map((trace) => trace.points.at(-1)?.timeSeconds ?? 0),
  );
  const scaleY = (value: number) =>
    graphPadding +
    ((maximum - value) / (maximum - minimum)) *
      (graphHeight - 2 * graphPadding);
  const scaleX = (seconds: number) =>
    graphPadding + (seconds / duration) * (graphWidth - 2 * graphPadding);

  return (
    <div className="sim-wave-graph" aria-hidden="true">
      <p className="sim-wave-axis-title">
        {title} <span>{unit}</span>
      </p>
      <div className="sim-wave-plot">
        <div className="sim-wave-y-axis">
          {ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
        <svg
          viewBox={`0 0 ${graphWidth} ${graphHeight}`}
          preserveAspectRatio="none"
          focusable="false"
        >
          {ticks.map((tick) => (
            <line
              className={tick === 0 ? "sim-wave-grid zero" : "sim-wave-grid"}
              key={tick}
              x1={graphPadding}
              x2={graphWidth - graphPadding}
              y1={scaleY(tick)}
              y2={scaleY(tick)}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
            <line
              key={fraction}
              className="sim-wave-grid"
              x1={scaleX(duration * fraction)}
              x2={scaleX(duration * fraction)}
              y1={graphPadding}
              y2={graphHeight - graphPadding}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {traces.map((trace, index) => (
            <polyline
              className={index === 0 ? "sim-wave-line" : "sim-wave-line second"}
              key={trace.label}
              points={trace.points
                .map(
                  (point) =>
                    `${scaleX(point.timeSeconds).toFixed(2)},${scaleY(point[field]).toFixed(2)}`,
                )
                .join(" ")}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {highlightEnd && (
            <circle
              className="sim-wave-mark"
              cx={scaleX(duration)}
              cy={scaleY(traces[0].endingFlow)}
              r={5}
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
      </div>
      <div className="sim-wave-axis-time">
        <span>0 s</span>
        <span>{(duration / 2).toFixed(1)} s</span>
        <span>{duration.toFixed(1)} s</span>
      </div>
    </div>
  );
}

function printMeasurement(value: number | null, unit: string) {
  if (value === null) return "Unavailable";
  const digits = value !== 0 && Math.abs(value) < 0.1 ? 2 : 1;
  return `${value.toFixed(digits)} ${unit}`;
}

function TraceReadings({ traces }: { traces: WaveformTrace[] }) {
  return (
    <details className="sim-wave-reading">
      <summary>Read waveform measurements as text</summary>
      <div className="sim-wave-readings-grid">
        {traces.map((trace) => (
          <section key={trace.label} aria-label={`${trace.label} measurements`}>
            <h3>{trace.label}</h3>
            <dl>
              <div>
                <dt>Peak pressure</dt>
                <dd>{printMeasurement(trace.peakPressure, "cm H₂O")}</dd>
              </div>
              <div>
                <dt>Pressure during the zero-flow pause</dt>
                <dd>{printMeasurement(trace.pausePressure, "cm H₂O")}</dd>
              </div>
              <div>
                <dt>Flow just before the next inspiration</dt>
                <dd>{printMeasurement(trace.endingFlow, "L/min")}</dd>
              </div>
            </dl>
          </section>
        ))}
      </div>
    </details>
  );
}

export function WaveformChallengeExercise({
  challenges,
}: {
  challenges: WaveformChallenge[];
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const target = useRef<HTMLHeadingElement>(null);
  const focusAfterChange = useRef(false);
  const challenge = challenges[index];
  const answered = answers[challenge.id];
  const hasAnswer = answered !== undefined;

  useEffect(() => {
    if (focusAfterChange.current) {
      target.current?.focus();
      focusAfterChange.current = false;
    }
  }, [finished, index]);

  function goTo(next: number) {
    focusAfterChange.current = true;
    setIndex(next);
    setSelected(null);
  }

  if (finished) {
    const correct = challenges.filter(
      (item) => answers[item.id] === item.answer,
    ).length;
    return (
      <section className="sim-wave-summary" aria-labelledby="wave-summary">
        <h2 id="wave-summary" ref={target} tabIndex={-1}>
          Practice complete
        </h2>
        <p>
          You explained {correct} of {challenges.length} waveform patterns
          correctly.
        </p>
        <p>
          Try the same mechanics in the workstation to see which features stay
          the same when you change one variable at a time.
        </p>
        <div className="sim-wave-actions">
          <Link className="sim-practice-action" href="/simulator/scenarios">
            Explore the scenarios <Icon name="arrow" size={18} />
          </Link>
          <button
            className="sim-practice-button secondary"
            type="button"
            onClick={() => {
              goTo(0);
              setFinished(false);
              setAnswers({});
            }}
          >
            Start again
          </button>
        </div>
      </section>
    );
  }

  const lastScenario = challenge.scenarioIds.at(-1);
  const showEndMarker = hasAnswer && challenge.id === "residual-volume";

  return (
    <section className="sim-wave-exercise" aria-labelledby="wave-question">
      <header className="sim-wave-prompt">
        <p className="sim-scenario-meta">
          Challenge {index + 1} of {challenges.length}
        </p>
        <h2 id="wave-question" ref={target} tabIndex={-1}>
          {challenge.prompt}
        </h2>
        <p>{challenge.observation}</p>
      </header>

      <figure className="sim-wave-monitor">
        <figcaption>
          <strong>Recorded ventilator waveforms</strong>
          <ul className="sim-wave-legend" aria-label="Trace labels">
            {challenge.traces.map((trace, index) => (
              <li key={trace.label}>
                <span
                  className={index === 0 ? "first" : "second"}
                  aria-hidden="true"
                />
                {trace.label}
              </li>
            ))}
          </ul>
        </figcaption>
        <TraceGraph
          field="pressureCmH2O"
          traces={challenge.traces}
          highlightEnd={false}
        />
        <TraceGraph
          field="flowLPerMinute"
          traces={challenge.traces}
          highlightEnd={showEndMarker}
        />
        {showEndMarker && (
          <p className="sim-wave-annotation">
            The outlined point marks flow immediately before the next
            inspiration.
          </p>
        )}
        <TraceReadings traces={challenge.traces} />
      </figure>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (selected !== null && !hasAnswer) {
            setAnswers({ ...answers, [challenge.id]: selected });
          }
        }}
      >
        <fieldset className="sim-wave-options" disabled={hasAnswer}>
          <legend>Choose the best explanation</legend>
          {challenge.choices.map((choice, choiceIndex) => (
            <label key={choice.label}>
              <input
                type="radio"
                name={challenge.id}
                checked={(hasAnswer ? answered : selected) === choiceIndex}
                onChange={() => setSelected(choiceIndex)}
              />
              <span>{choice.label}</span>
              {hasAnswer && choiceIndex === challenge.answer && (
                <span className="sim-wave-correct">Best answer</span>
              )}
            </label>
          ))}
        </fieldset>
        {!hasAnswer && (
          <button
            className="sim-practice-button"
            type="submit"
            disabled={selected === null}
          >
            Check my answer
          </button>
        )}
      </form>

      <div role="status" aria-live="polite" aria-atomic="true">
        {hasAnswer && (
          <div className="sim-wave-feedback">
            <h3>
              {answered === challenge.answer
                ? "That’s right"
                : "Take another look"}
            </h3>
            <p>{challenge.choices[answered].explanation}</p>
            <p>
              {challenge.takeaway}{" "}
              <a href={challenge.reference.url}>{challenge.reference.title}</a>.
            </p>
          </div>
        )}
      </div>
      <nav
        className="sim-wave-actions"
        aria-label="Waveform challenge controls"
      >
        {hasAnswer &&
          (index < challenges.length - 1 ? (
            <button
              className="sim-practice-button"
              type="button"
              onClick={() => goTo(index + 1)}
            >
              Next challenge <Icon name="arrow" size={18} />
            </button>
          ) : (
            <button
              className="sim-practice-button"
              type="button"
              onClick={() => {
                focusAfterChange.current = true;
                setFinished(true);
              }}
            >
              Finish practice <Icon name="check" size={18} />
            </button>
          ))}
        {index > 0 && (
          <button
            className="sim-practice-button secondary"
            type="button"
            onClick={() => goTo(index - 1)}
          >
            Previous challenge
          </button>
        )}
        {hasAnswer && lastScenario && (
          <Link
            className="sim-practice-action"
            href={`/simulator/ventilator?scenario=${lastScenario}`}
          >
            Run this preset in the workstation
          </Link>
        )}
      </nav>
    </section>
  );
}
