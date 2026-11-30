"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { SimulationCase } from "@/content/simulation-cases";
import {
  applySimulationAction,
  startSimulation,
  type SimSnapshot,
} from "@/lib/simulation";

export function SimulationRunner({ scenario }: { scenario: SimulationCase }) {
  const [snapshot, setSnapshot] = useState<SimSnapshot>(() =>
    startSimulation(scenario),
  );
  const [pending, setPending] = useState<SimSnapshot | null>(null);
  const [choice, setChoice] = useState<string | null>(null);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const focusRequested = useRef(false);
  const id = useId();
  const step = scenario.steps[snapshot.step];
  const visible = pending ?? snapshot;
  const feedback = pending?.log.at(-1);
  const completedSteps = snapshot.completed
    ? scenario.steps.length
    : snapshot.step;
  const revisit = snapshot.log.filter((entry) => !entry.appropriate);
  useEffect(() => {
    if (focusRequested.current) {
      heading.current?.focus();
      focusRequested.current = false;
    }
  }, [snapshot]);
  useEffect(() => {
    if (pending) feedbackHeading.current?.focus();
  }, [pending]);
  function restart() {
    focusRequested.current = true;
    setSnapshot(startSimulation(scenario));
    setPending(null);
    setChoice(null);
    setError("");
  }
  return (
    <section
      className="simulation-workspace"
      aria-label="Interactive fictional case"
    >
      <div className="simulation-context">
        <p className="kicker">Fictional assessment</p>
        <p>{scenario.stem}</p>
        <dl className="simulation-values">
          {Object.entries(visible.vitals).map(([key, value]) => (
            <div
              key={key}
              className={
                value.length > 45 ? "simulation-value-wide" : undefined
              }
            >
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="muted">
          These values change only as written in the case. They do not predict a
          person’s response. Progress is temporary on this page.
        </p>
      </div>
      <div className="simulation-progress">
        <label htmlFor={`${id}-progress`}>
          {completedSteps} of {scenario.steps.length} decisions completed
        </label>
        <progress
          id={`${id}-progress`}
          value={completedSteps}
          max={Math.max(1, scenario.steps.length)}
        />
      </div>
      <h2 ref={heading} tabIndex={-1} className="simulation-heading">
        {snapshot.completed
          ? "Case review"
          : `Decision ${snapshot.step + 1}: ${step?.prompt ?? "No decision available"}`}
      </h2>
      {snapshot.completed ? (
        <>
          <p>
            You worked through all {scenario.steps.length} decisions in the
            authored sequence. This is practice, not an assessment of clinical
            competence.
          </p>
          <h3>Concepts to revisit</h3>
          {revisit.length ? (
            <ul>
              {[
                ...new Map(
                  revisit.map((entry) => [entry.actionId, entry]),
                ).values(),
              ].map((entry) => (
                <li key={entry.actionId}>{entry.explanation}</li>
              ))}
            </ul>
          ) : (
            <p>
              Every submitted choice fit this case. Review the reasoning below
              and compare it with the case assumptions and sources.
            </p>
          )}
        </>
      ) : (
        step && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!choice || pending) return;
              const next = applySimulationAction(scenario, snapshot, choice);
              if ("error" in next) setError(next.error);
              else {
                setPending(next);
                setError("");
              }
            }}
          >
            <fieldset className="practice-options" disabled={pending !== null}>
              <legend className="sr-only">Choose an educational action</legend>
              {step.actions.map((action) => (
                <label
                  key={action.id}
                  className={choice === action.id ? "is-selected" : undefined}
                >
                  <input
                    type="radio"
                    name={`${id}-decision`}
                    value={action.id}
                    checked={choice === action.id}
                    onChange={() => setChoice(action.id)}
                  />
                  {action.label}
                </label>
              ))}
            </fieldset>
            {!pending && (
              <button className="btn" type="submit" disabled={!choice}>
                Review decision
              </button>
            )}
          </form>
        )
      )}
      <div role="status" aria-live="polite" aria-atomic="true">
        {error && <p className="banner">{error}</p>}
        {feedback && (
          <div className="simulation-feedback">
            <h3 ref={feedbackHeading} tabIndex={-1}>
              {feedback.appropriate
                ? "Fits the authored case"
                : "Reconsider this choice"}
            </h3>
            <p>{feedback.explanation}</p>
            {!feedback.appropriate && (
              <p>
                The case stays at this decision. Review the assumptions, then
                choose again.
              </p>
            )}
          </div>
        )}
      </div>
      {pending && (
        <button
          className="btn"
          type="button"
          onClick={() => {
            focusRequested.current = true;
            setSnapshot(pending);
            setPending(null);
            setChoice(null);
          }}
        >
          {feedback?.appropriate
            ? pending.completed
              ? "Review completed case"
              : "Continue to next decision"
            : "Try this decision again"}
        </button>
      )}
      {visible.log.length > 0 && (
        <details className="simulation-history" open={snapshot.completed}>
          <summary>Decision history ({visible.log.length})</summary>
          <ol>
            {visible.log.map((entry, index) => (
              <li key={`${entry.actionId}-${index}`}>
                <p className="muted">
                  Decision {entry.step + 1} ·{" "}
                  {entry.appropriate ? "Fits this case" : "Revisit"}
                </p>
                <p>
                  <strong>{entry.label}</strong>
                </p>
                <p>{entry.explanation}</p>
              </li>
            ))}
          </ol>
        </details>
      )}
      <div className="simulation-navigation">
        <button className="btn-quiet" type="button" onClick={restart}>
          Restart case
        </button>
        <Link href="/simulations">Return to case library →</Link>
      </div>
    </section>
  );
}
