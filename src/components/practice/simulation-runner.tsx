"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { SimulationCase } from "@/content/simulation-cases";
import {
  applySimulationAction,
  startSimulation,
  simulationContext,
  type SimulationMode,
  type SimSnapshot,
} from "@/lib/simulation";

export function SimulationRunner({ scenario }: { scenario: SimulationCase }) {
  const [mode, setMode] = useState<SimulationMode>("independent");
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
  const context = simulationContext(scenario, mode);
  const offersGuidance = Boolean(
    scenario.guidedContext || scenario.steps.some((item) => item.hint),
  );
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
      {offersGuidance && (
        <fieldset className="simulation-mode">
          <legend>How would you like to work through this case?</legend>
          <label>
            <input
              type="radio"
              name={`${id}-mode`}
              checked={mode === "independent"}
              onChange={() => {
                setMode("independent");
                restart();
              }}
            />{" "}
            Independent reasoning
          </label>
          <label>
            <input
              type="radio"
              name={`${id}-mode`}
              checked={mode === "guided"}
              onChange={() => {
                setMode("guided");
                restart();
              }}
            />{" "}
            Guided walkthrough
          </label>
          <p className="muted">
            Changing mode restarts this case. Independent mode presents the
            available observations; guided mode adds teaching prompts.
          </p>
        </fieldset>
      )}
      {scenario.objectives?.length ? (
        <details>
          <summary>Learning objectives</summary>
          <ul>
            {scenario.objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </details>
      ) : null}
      <div className="simulation-context">
        <p className="kicker">Fictional assessment</p>
        <p>{context.stem}</p>
        {context.guidance && (
          <aside className="simulation-guidance">
            <strong>Guided reasoning</strong>
            <p>{context.guidance}</p>
          </aside>
        )}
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
          {`${completedSteps} of ${scenario.steps.length} ${scenario.steps.length === 1 ? "decision" : "decisions"} completed`}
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
            You completed {scenario.steps.length}{" "}
            {scenario.steps.length === 1 ? "decision" : "decisions"}. This is
            practice, not an assessment of clinical competence.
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
              You completed each decision without a retry. Review the
              explanations below alongside the case assumptions and sources.
            </p>
          )}
          {scenario.review && (
            <section aria-label="Case reasoning review">
              <h3>Which observations mattered?</h3>
              <ul>
                {scenario.review.observations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p>{scenario.review.reasoning}</p>
              <h3>What this case cannot establish</h3>
              <ul>
                {scenario.review.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <nav aria-label="Related learning">
                {scenario.review.related.map((item) => (
                  <p key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </p>
                ))}
              </nav>
            </section>
          )}
        </>
      ) : (
        step && (
          <>
            {mode === "guided" && step.hint && (
              <p className="simulation-guidance">{step.hint}</p>
            )}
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
              <fieldset
                className="practice-options"
                disabled={pending !== null}
              >
                <legend className="sr-only">
                  Choose an educational action
                </legend>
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
          </>
        )
      )}
      <div role="status" aria-live="polite" aria-atomic="true">
        {error && <p className="banner">{error}</p>}
        {feedback && (
          <div className="simulation-feedback">
            <h3 ref={feedbackHeading} tabIndex={-1}>
              {feedback.appropriate
                ? "Why this choice is appropriate here"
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
                  {entry.appropriate ? "Appropriate choice" : "Revisit"}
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
