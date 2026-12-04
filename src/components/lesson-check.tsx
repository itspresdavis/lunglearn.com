"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { lessonFeedback, type LessonCheckItem } from "@/lib/lesson-feedback";
export type { LessonCheckItem } from "@/lib/lesson-feedback";

function KnowledgeCheck({
  check,
  number,
  sequence,
}: {
  check: LessonCheckItem;
  number: number;
  sequence?: {
    questionRef: RefObject<HTMLLegendElement | null>;
    advance?: () => void;
  };
}) {
  const id = useId();
  const firstChoice = useRef<HTMLInputElement>(null);
  const feedbackRegion = useRef<HTMLDivElement>(null);
  const retryRequested = useRef(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const feedback = submitted ? lessonFeedback(check, choice) : null;
  const sequential = Boolean(sequence);

  useEffect(() => {
    if (submitted && sequential) feedbackRegion.current?.focus();
    else if (!submitted && retryRequested.current) {
      firstChoice.current?.focus();
      retryRequested.current = false;
    }
  }, [submitted, sequential]);

  function retry() {
    retryRequested.current = true;
    setChoice(null);
    setSubmitted(false);
  }

  return (
    <fieldset className="lesson-check">
      <legend ref={sequence?.questionRef} tabIndex={sequence ? -1 : undefined}>
        {sequence ? check.question : `${number}. ${check.question}`}
      </legend>
      {check.objective && !sequence && (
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
      {(!sequence || !submitted) && (
        <button
          className={submitted ? "btn-quiet" : "btn"}
          type="button"
          disabled={!submitted && choice === null}
          onClick={submitted ? retry : () => setSubmitted(true)}
        >
          {submitted ? "Try again" : "Check answer"}
        </button>
      )}
      <div
        ref={feedbackRegion}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        tabIndex={sequence && submitted ? -1 : undefined}
      >
        {feedback && (
          <div className="answer-feedback">
            <p>
              <strong>
                {feedback.correct
                  ? "Correct answer."
                  : sequence
                    ? `Best answer · ${check.choices[check.answer]}`
                    : "Review this answer."}
              </strong>
            </p>
            {feedback.rationale && (
              <p>
                <strong>You chose: {feedback.selected}</strong>{" "}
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
      {sequence && submitted && (
        <div className="actions lesson-check-actions">
          {sequence.advance ? (
            <button className="btn" type="button" onClick={sequence.advance}>
              Next question
            </button>
          ) : null}
          <button className="btn-quiet" type="button" onClick={retry}>
            Try again
          </button>
        </div>
      )}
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

export function LessonRecall({ checks }: { checks: LessonCheckItem[] }) {
  const [index, setIndex] = useState(0);
  const questionRef = useRef<HTMLLegendElement>(null);
  const moveFocus = useRef(false);
  const check = checks[index];

  useEffect(() => {
    if (moveFocus.current) {
      questionRef.current?.focus();
      moveFocus.current = false;
    }
  }, [index]);

  if (!check) return null;
  return (
    <div className="lesson-recall">
      <p className="lesson-recall-position">
        Question {index + 1} of {checks.length}
      </p>
      <KnowledgeCheck
        key={index}
        check={check}
        number={index + 1}
        sequence={{
          questionRef,
          advance:
            index + 1 < checks.length
              ? () => {
                  moveFocus.current = true;
                  setIndex(index + 1);
                }
              : undefined,
        }}
      />
    </div>
  );
}
