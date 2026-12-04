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
} from "@/lib/abg-session";
import { lessonFeedback } from "@/lib/lesson-feedback";

type PendingChange =
  | { type: "restart" }
  | { type: "case"; item: AbgCase }
  | { type: "mode"; mode: AbgMode };

export function AbgLaboratory({ cases }: { cases: AbgCase[] }) {
  const [session, setSession] = useState(() => startAbgCase(cases[0]));
  const [pendingChange, setPendingChange] = useState<PendingChange | null>(
    null,
  );
  const caseIndex = cases.findIndex((sample) => sample.id === session.caseId);
  const item = cases[caseIndex];
  const presentation = abgCasePresentation(
    item,
    caseIndex,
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
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: "nearest" });
      focusRequested.current = false;
    }
  }, [session]);
  function act(action: AbgAction) {
    setPendingChange(null);
    focusRequested.current = action.type !== "answer";
    setSession((current) => advanceAbg(item, current, action));
  }
  function chooseCase(next: AbgCase, mode: AbgMode = session.mode) {
    focusRequested.current = true;
    setSession(startAbgCase(next, mode));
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

  return (
    <section className="abg-lab" aria-label="ABG practice workspace">
      <div className="abg-controls">
        <label className="field">
          <span>Practice sample</span>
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
        <label className="field">
          <span>Feedback mode</span>
          <select
            value={session.mode}
            onChange={(event) =>
              requestChange(
                { type: "mode", mode: event.target.value as AbgMode },
                event.currentTarget,
              )
            }
          >
            <option value="guided">Guided</option>
            <option value="independent">Independent</option>
          </select>
        </label>
        <p className="abg-mode-note">
          {session.mode === "guided"
            ? "Review the reasoning after each answer."
            : "Review the reasoning after you submit the sample."}
        </p>
      </div>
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
        <div className="abg-case">
          <aside className="abg-sample" aria-label="Fictional sample">
            <div className="abg-sample-heading">
              <h2>{presentation.title}</h2>
              <span>Teaching intervals</span>
            </div>
            <dl className="abg-values">
              <div>
                <dt>pH</dt>
                <dd>{item.sample.pH.toFixed(2)}</dd>
                <dd className="abg-interval">
                  <span className="sr-only">Teaching interval </span>7.35–7.45
                </dd>
              </div>
              <div>
                <dt>PaCO₂</dt>
                <dd>
                  {item.sample.paCO2} <span>mm Hg</span>
                </dd>
                <dd className="abg-interval">
                  <span className="sr-only">Teaching interval </span>35–45
                </dd>
              </div>
              <div>
                <dt>HCO₃⁻</dt>
                <dd>
                  {item.sample.bicarbonate} <span>mEq/L</span>
                </dd>
                <dd className="abg-interval">
                  <span className="sr-only">Teaching interval </span>22–26
                </dd>
              </div>
            </dl>
          </aside>
          <details className="abg-case-notes">
            <summary>Case details and restart</summary>
            <p>{item.context}</p>
            {presentation.showObjective && (
              <p className="abg-objective">
                <strong>Your objective</strong>
                {item.objective}
              </p>
            )}
            <p className="abg-storage">
              Sample version {item.version}. Answers last only on this page.
              Changing the sample or mode starts a new attempt.
            </p>
            <button
              type="button"
              className="btn-quiet"
              onClick={(event) =>
                requestChange({ type: "restart" }, event.currentTarget)
              }
            >
              Restart sample
            </button>
          </details>
        </div>
        <div className="abg-reasoning">
          <div className="abg-progress">
            <span>
              {session.complete
                ? "Review complete"
                : `Question ${session.step + 1} of ${item.steps.length}`}
            </span>
            <span>{answered} answered</span>
          </div>
          <progress
            value={answered}
            max={item.steps.length}
            aria-label="Questions answered"
          />
          {session.complete ? (
            <section>
              <h2 tabIndex={-1} ref={headingRef}>
                Your reasoning review
              </h2>
              <p className="abg-takeaway">{item.takeaway}</p>
              <p>
                Compare each choice with its explanation. This activity does not
                measure clinical competence.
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
              <div className="actions">
                {caseIndex < cases.length - 1 ? (
                  <button
                    className="btn"
                    onClick={() => chooseCase(cases[caseIndex + 1])}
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
            <section
              className="abg-feedback"
              data-correct={feedback.correct}
              aria-live="polite"
            >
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
