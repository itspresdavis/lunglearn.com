"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { AbgCase } from "@/content/abg-lab";
import {
  abgCasePresentation,
  advanceAbg,
  requiresAbgResetConfirmation,
  startAbgCase,
  type AbgAction,
  type AbgMode,
  type AbgSession,
} from "@/lib/abg-session";
import { lessonFeedback } from "@/lib/lesson-feedback";

type PendingChange =
  | { type: "restart" }
  | { type: "case"; item: AbgCase }
  | { type: "mode"; mode: AbgMode };

type LaboratoryState = {
  session: AbgSession;
  missedByMode: Record<AbgMode, Record<string, number | undefined>>;
};

export function AbgLaboratory({ cases }: { cases: AbgCase[] }) {
  const [{ session, missedByMode }, setLaboratory] = useState<LaboratoryState>(
    () => ({
      session: startAbgCase(cases[0]),
      missedByMode: { guided: {}, independent: {} },
    }),
  );
  const [pendingChange, setPendingChange] = useState<PendingChange | null>(
    null,
  );
  const item = cases.find((sample) => sample.id === session.caseId)!;
  const presentation = abgCasePresentation(
    item,
    cases.indexOf(item),
    session.mode,
    session.complete,
  );
  const step = item.steps[session.step];
  const choice = session.answers[session.step];
  const feedback = lessonFeedback(step, choice);
  const questionId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusRequested = useRef(false);
  const confirmationRef = useRef<HTMLHeadingElement>(null);
  const initiatingControlRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (pendingChange) confirmationRef.current?.focus();
  }, [pendingChange]);
  useEffect(() => {
    if (focusRequested.current) {
      headingRef.current?.focus();
      focusRequested.current = false;
    }
  }, [session]);
  function act(action: AbgAction) {
    setPendingChange(null);
    focusRequested.current = action.type !== "answer";
    setLaboratory((current) => {
      const next = advanceAbg(item, current.session, action);
      if (next === current.session) return current;
      if (!next.complete || current.session.complete)
        return { ...current, session: next };

      const missed = item.steps.filter(
        (question, index) => next.answers[index] !== question.answer,
      ).length;
      return {
        session: next,
        missedByMode: {
          ...current.missedByMode,
          [next.mode]: {
            ...current.missedByMode[next.mode],
            [item.id]: missed,
          },
        },
      };
    });
  }
  function chooseCase(next: AbgCase, mode: AbgMode = session.mode) {
    focusRequested.current = true;
    setLaboratory((current) => ({
      ...current,
      session: startAbgCase(next, mode),
    }));
  }
  function applyChange(change: PendingChange) {
    setPendingChange(null);
    if (change.type === "restart") act({ type: "restart" });
    else if (change.type === "case") chooseCase(change.item);
    else chooseCase(item, change.mode);
  }
  function requestChange(change: PendingChange, control: HTMLElement) {
    if (requiresAbgResetConfirmation(session)) {
      initiatingControlRef.current = control;
      setPendingChange(change);
    } else applyChange(change);
  }
  const answered = session.answers.filter((answer) => answer !== null).length;
  const modeResults = missedByMode[session.mode];
  const completedCount = cases.filter(
    (sample) => modeResults[sample.id] !== undefined,
  ).length;
  return (
    <section className="abg-lab" aria-label="ABG practice workspace">
      <div className="abg-controls">
        <label className="field">
          Practice sample
          <select
            value={item.id}
            onChange={(event) => {
              const next = cases.find(
                (sample) => sample.id === event.target.value,
              );
              if (next)
                requestChange(
                  { type: "case", item: next },
                  event.currentTarget,
                );
            }}
          >
            {cases.map((sample, index) => (
              <option key={sample.id} value={sample.id}>
                {
                  abgCasePresentation(sample, index, session.mode, false)
                    .selectionLabel
                }
              </option>
            ))}
          </select>
        </label>
        <fieldset className="abg-mode">
          <legend>Feedback mode</legend>
          {(["guided", "independent"] as const).map((mode) => (
            <label key={mode}>
              <input
                type="radio"
                name={`${questionId}-mode`}
                checked={session.mode === mode}
                onChange={(event) =>
                  requestChange({ type: "mode", mode }, event.currentTarget)
                }
              />
              {mode === "guided" ? "Guided" : "Independent"}
            </label>
          ))}
        </fieldset>
      </div>
      <p className="abg-storage">
        {session.mode === "guided"
          ? "Review the reasoning after each answer."
          : "Answer every question, then review the reasoning together."}{" "}
        Answers last only on this page. Changing the sample or mode starts a new
        attempt. Your latest completed result for each sample stays in this
        page’s review.
      </p>
      {pendingChange && (
        <section
          className="abg-confirm"
          aria-labelledby={`${questionId}-confirm`}
        >
          <h2 id={`${questionId}-confirm`} ref={confirmationRef} tabIndex={-1}>
            Start a new attempt?
          </h2>
          <p>
            Your current answers will be cleared. You can keep working on this
            sample instead.
          </p>
          <div className="actions">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPendingChange(null);
                initiatingControlRef.current?.focus();
              }}
            >
              Keep working
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => applyChange(pendingChange)}
            >
              Clear answers and continue
            </button>
          </div>
        </section>
      )}
      <div className="abg-workspace">
        <aside className="abg-sample" aria-label="Fictional sample">
          <p className="reference-eyebrow">
            Fictional arterial sample · v{item.version}
          </p>
          <h2>{presentation.title}</h2>
          <dl className="abg-values">
            <div>
              <dt>pH</dt>
              <dd>{item.sample.pH.toFixed(2)}</dd>
              <dd className="abg-interval">Teaching interval 7.35–7.45</dd>
            </div>
            <div>
              <dt>PaCO₂</dt>
              <dd>
                {item.sample.paCO2} <span>mm Hg</span>
              </dd>
              <dd className="abg-interval">Teaching interval 35–45</dd>
            </div>
            <div>
              <dt>HCO₃⁻</dt>
              <dd>
                {item.sample.bicarbonate} <span>mEq/L</span>
              </dd>
              <dd className="abg-interval">Teaching interval 22–26</dd>
            </div>
          </dl>
          <p>{item.context}</p>
          {presentation.showObjective && (
            <p className="abg-objective">
              <strong>Your objective</strong>
              {item.objective}
            </p>
          )}
          <button
            type="button"
            className="btn-quiet"
            onClick={(event) =>
              requestChange({ type: "restart" }, event.currentTarget)
            }
          >
            Restart sample
          </button>
        </aside>
        <div className="abg-reasoning">
          <div className="abg-sample-compact" aria-hidden="true">
            <span>
              pH <strong>{item.sample.pH.toFixed(2)}</strong>
            </span>
            <span>
              PaCO₂ <strong>{item.sample.paCO2}</strong> mm Hg
            </span>
            <span>
              HCO₃⁻ <strong>{item.sample.bicarbonate}</strong> mEq/L
            </span>
          </div>
          <div className="abg-progress">
            <span>
              {session.complete
                ? "Review complete"
                : `Question ${session.step + 1} of ${item.steps.length}`}
            </span>
            <span>{answered} answered</span>
          </div>
          <progress
            value={session.complete ? item.steps.length : session.step}
            max={item.steps.length}
            aria-label="Practice progression"
          />
          {session.complete ? (
            <section>
              <h2 tabIndex={-1} ref={headingRef}>
                Your reasoning review
              </h2>
              <p className="abg-takeaway">{item.takeaway}</p>
              <p>
                {item.steps.length - (modeResults[item.id] ?? 0)} of{" "}
                {item.steps.length} choices fit the reasoning. Compare each
                choice with its explanation below.
              </p>
              <ol className="abg-review">
                {item.steps.map((question, index) => {
                  const result = lessonFeedback(
                    question,
                    session.answers[index],
                  );
                  return result ? (
                    <li key={question.id}>
                      <h3>{question.question}</h3>
                      <p>
                        <strong>
                          {result.correct
                            ? "Fits the reasoning"
                            : "Revisit this concept"}
                        </strong>{" "}
                        · Your answer: {result.selected}
                      </p>
                      <p>{result.rationale}</p>
                      {!result.correct && (
                        <p>
                          <strong>Best answer:</strong>{" "}
                          {question.choices[question.answer]}
                        </p>
                      )}
                      <p>{result.reasoning}</p>
                    </li>
                  ) : null;
                })}
              </ol>
              <section
                className="abg-session-review"
                aria-label="Practice summary"
              >
                <h3>
                  {session.mode === "guided" ? "Guided" : "Independent"}{" "}
                  practice summary
                </h3>
                <p>
                  You finished {completedCount} of {cases.length} samples in
                  this mode.
                </p>
                {cases.some((sample) => (modeResults[sample.id] ?? 0) > 0) && (
                  <>
                    <p>Revisit samples with choices to review.</p>
                    <ul>
                      {cases.map((sample, index) => {
                        const missed = modeResults[sample.id];
                        if (!missed) return null;
                        return (
                          <li key={sample.id}>
                            <button
                              className="btn-quiet"
                              type="button"
                              onClick={() => chooseCase(sample)}
                            >
                              Revisit{" "}
                              {session.mode === "independent"
                                ? `sample ${index + 1}`
                                : sample.title}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </section>
              <div className="actions">
                {cases.indexOf(item) < cases.length - 1 ? (
                  <button
                    className="btn"
                    onClick={() => chooseCase(cases[cases.indexOf(item) + 1])}
                  >
                    Next sample →
                  </button>
                ) : (
                  <Link
                    className="btn"
                    href="/academy/gases-and-ventilation/oxygen-content-and-delivery"
                  >
                    Connect to oxygen delivery →
                  </Link>
                )}
                <Link href="/topics/blood-gases">
                  Return to blood-gas learning path
                </Link>
              </div>
            </section>
          ) : session.reviewing && feedback ? (
            <section aria-live="polite">
              <h2 tabIndex={-1} ref={headingRef}>
                {feedback.correct
                  ? "Your reasoning fits"
                  : "Let’s examine that choice"}
              </h2>
              <p>
                <strong>Your answer:</strong> {feedback.selected}
              </p>
              <p>{feedback.rationale}</p>
              {!feedback.correct && (
                <p>
                  <strong>Best answer:</strong> {step.choices[step.answer]}
                </p>
              )}
              <p className="abg-takeaway">{feedback.reasoning}</p>
              <button className="btn" onClick={() => act({ type: "next" })}>
                {session.step === item.steps.length - 1
                  ? "Review this sample"
                  : "Continue reasoning →"}
              </button>
            </section>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                act({
                  type:
                    session.mode === "guided" ||
                    session.step === item.steps.length - 1
                      ? "submit"
                      : "next",
                });
              }}
            >
              <h2 ref={headingRef} tabIndex={-1} id={questionId}>
                {step.question}
              </h2>
              {session.mode === "guided" && (
                <details className="abg-hint" key={step.id}>
                  <summary>Show a reasoning hint</summary>
                  <p>{step.hint}</p>
                </details>
              )}
              <fieldset className="abg-choices" aria-labelledby={questionId}>
                <legend className="sr-only">Choose your answer</legend>
                {step.choices.map((option, index) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name={`${questionId}-answer`}
                      checked={choice === index}
                      onChange={() => act({ type: "answer", choice: index })}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </fieldset>
              <div className="actions">
                {session.mode === "independent" && session.step > 0 && (
                  <button
                    type="button"
                    className="btn-quiet"
                    onClick={() => act({ type: "previous" })}
                  >
                    Previous question
                  </button>
                )}
                <button
                  className="btn"
                  disabled={
                    choice === null ||
                    (session.mode === "independent" &&
                      session.step === item.steps.length - 1 &&
                      answered !== item.steps.length)
                  }
                >
                  {session.mode === "guided"
                    ? "Check reasoning"
                    : session.step === item.steps.length - 1
                      ? "Submit sample"
                      : "Next question →"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
