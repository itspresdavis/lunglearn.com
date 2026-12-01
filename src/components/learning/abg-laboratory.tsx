"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { AbgCase } from "@/content/abg-lab";
import {
  advanceAbg,
  startAbgCase,
  type AbgAction,
  type AbgMode,
} from "@/lib/abg-session";
import { lessonFeedback } from "@/lib/lesson-feedback";

export function AbgLaboratory({ cases }: { cases: AbgCase[] }) {
  const [session, setSession] = useState(() => startAbgCase(cases[0]));
  const item = cases.find((sample) => sample.id === session.caseId)!;
  const step = item.steps[session.step];
  const choice = session.answers[session.step];
  const feedback = lessonFeedback(step, choice);
  const questionId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusRequested = useRef(false);
  useEffect(() => {
    if (focusRequested.current) {
      headingRef.current?.focus();
      focusRequested.current = false;
    }
  }, [session]);
  function act(action: AbgAction) {
    focusRequested.current = action.type !== "answer";
    setSession((current) => advanceAbg(item, current, action));
  }
  function chooseCase(next: AbgCase, mode: AbgMode = session.mode) {
    focusRequested.current = true;
    setSession(startAbgCase(next, mode));
  }
  const answered = session.answers.filter((answer) => answer !== null).length;
  return (
    <section className="abg-lab" aria-label="ABG practice workspace">
      <div className="abg-controls">
        <label className="field">
          Practice sample
          <select
            value={item.id}
            onChange={(event) =>
              chooseCase(
                cases.find((sample) => sample.id === event.target.value)!,
              )
            }
          >
            {cases.map((sample, index) => (
              <option key={sample.id} value={sample.id}>
                {index + 1}. {sample.title}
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
                onChange={() => chooseCase(item, mode)}
              />
              {mode === "guided" ? "Guided" : "Independent"}
            </label>
          ))}
        </fieldset>
      </div>
      <p className="abg-storage">
        {session.mode === "guided"
          ? "Review the reasoning after each answer."
          : "Answer all four questions, then review the reasoning together."}{" "}
        Answers last only on this page. Changing the sample or mode starts a new
        attempt.
      </p>
      <div className="abg-workspace">
        <aside className="abg-sample" aria-label="Fictional sample">
          <p className="reference-eyebrow">
            Fictional arterial sample · v{item.version}
          </p>
          <h2>{item.title}</h2>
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
          <p className="abg-objective">
            <strong>Your objective</strong>
            {item.objective}
          </p>
          <button
            type="button"
            className="btn-quiet"
            onClick={() => act({ type: "restart" })}
          >
            Restart sample
          </button>
        </aside>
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
