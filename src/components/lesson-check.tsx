"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { lessonFeedback, type LessonCheckItem } from "@/lib/lesson-feedback";
export type { LessonCheckItem } from "@/lib/lesson-feedback";

function KnowledgeCheck({
  check,
  number,
}: {
  check: LessonCheckItem;
  number: number;
}) {
  const id = useId();
  const firstChoice = useRef<HTMLInputElement>(null);
  const retryRequested = useRef(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const feedback = submitted ? lessonFeedback(check, choice) : null;
  useEffect(() => {
    if (!submitted && retryRequested.current) {
      firstChoice.current?.focus();
      retryRequested.current = false;
    }
  }, [submitted]);
  return (
    <fieldset className="lesson-check">
      <legend>
        {number}. {check.question}
      </legend>
      {check.objective && (
        <p className="muted">Learning objective: {check.objective}</p>
      )}
      <div className="answer-options">
        {check.choices.map((label, index) => (
          <label className="answer-option" key={label}>
            <input
              ref={index === 0 ? firstChoice : undefined}
              type="radio"
              name={id}
              value={index}
              checked={choice === index}
              disabled={submitted}
              onChange={() => setChoice(index)}
            />
            {label}
          </label>
        ))}
      </div>
      <button
        className={submitted ? "btn-quiet" : "btn"}
        type="button"
        disabled={!submitted && choice === null}
        onClick={() => {
          if (submitted) {
            retryRequested.current = true;
            setChoice(null);
            setSubmitted(false);
          } else setSubmitted(true);
        }}
      >
        {submitted ? "Try again" : "Check answer"}
      </button>
      <div role="status" aria-live="polite" aria-atomic="true">
        {feedback && (
          <div className="answer-feedback">
            <p>
              <strong>
                {feedback.correct
                  ? "Your reasoning fits."
                  : "Let’s work through it."}
              </strong>
            </p>
            {feedback.rationale && (
              <p>
                <strong>You chose: {feedback.selected}.</strong>{" "}
                {feedback.rationale}
              </p>
            )}
            <p>{feedback.reasoning}</p>
            {feedback.misconception && (
              <p>
                <strong>Keep in mind:</strong> {feedback.misconception}
              </p>
            )}
            {check.related && (
              <p>
                <Link href={check.related.href}>{check.related.label} →</Link>
              </p>
            )}
            {check.reference && (
              <p>
                <a href={check.reference.href}>
                  Source: {check.reference.label}
                </a>
              </p>
            )}
          </div>
        )}
      </div>
    </fieldset>
  );
}

export function LessonChecks({ checks }: { checks: LessonCheckItem[] }) {
  return (
    <div className="lesson-checks">
      <p className="muted">
        Practice freely. These answers stay on this page only and reset when you
        leave or reload; they are not saved to an account.
      </p>
      {checks.map((check, index) => (
        <KnowledgeCheck
          key={`${check.question}-${check.version ?? 1}`}
          check={check}
          number={index + 1}
        />
      ))}
    </div>
  );
}
