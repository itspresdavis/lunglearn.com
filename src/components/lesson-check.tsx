"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { lessonFeedback, type LessonCheckItem } from "@/lib/lesson-feedback";
export type { LessonCheckItem } from "@/lib/lesson-feedback";

type AnswerAttempt = { choice: number | null; submitted: boolean };
const unanswered: AnswerAttempt = { choice: null, submitted: false };

function KnowledgeCheck({
  check,
  number,
  sequence,
}: {
  check: LessonCheckItem;
  number: number;
  sequence?: {
    attempt: AnswerAttempt;
    onAttemptChange: (attempt: AnswerAttempt) => void;
    questionRef: RefObject<HTMLLegendElement | null>;
    advance?: () => void;
    previous?: () => void;
    reviewHref?: string;
    continueHref?: string;
  };
}) {
  const id = useId();
  const firstChoice = useRef<HTMLInputElement>(null);
  const feedbackRegion = useRef<HTMLDivElement>(null);
  const feedbackRequested = useRef(false);
  const retryRequested = useRef(false);
  const [localAttempt, setLocalAttempt] = useState(unanswered);
  const { choice, submitted } = sequence?.attempt ?? localAttempt;
  const setAttempt = sequence?.onAttemptChange ?? setLocalAttempt;
  const feedback = submitted ? lessonFeedback(check, choice) : null;

  useEffect(() => {
    if (submitted && feedbackRequested.current) {
      feedbackRegion.current?.focus();
      feedbackRequested.current = false;
    } else if (!submitted && retryRequested.current) {
      firstChoice.current?.focus();
      retryRequested.current = false;
    }
  }, [submitted]);

  function retry() {
    retryRequested.current = true;
    setAttempt(unanswered);
  }

  function submit() {
    if (choice === null) return;
    feedbackRequested.current = Boolean(sequence);
    setAttempt({ choice, submitted: true });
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
              onChange={() => setAttempt({ choice: index, submitted: false })}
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
          onClick={submitted ? retry : submit}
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
      {sequence && (submitted || sequence.previous) && (
        <div className="actions lesson-check-actions">
          {submitted && sequence.advance && (
            <button className="btn" type="button" onClick={sequence.advance}>
              Next question
            </button>
          )}
          {submitted && sequence.continueHref && (
            <a className="btn" href={sequence.continueHref}>
              Continue studying
            </a>
          )}
          {submitted && (
            <button className="btn-quiet" type="button" onClick={retry}>
              Try again
            </button>
          )}
          {sequence.previous && (
            <button
              className="btn-quiet"
              type="button"
              onClick={sequence.previous}
            >
              Previous question
            </button>
          )}
        </div>
      )}
      {submitted && sequence?.reviewHref && (
        <a className="lesson-recall-review" href={sequence.reviewHref}>
          Review the lesson
        </a>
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

export function LessonRecall({
  checks,
  reviewHref,
  continueHref,
}: {
  checks: LessonCheckItem[];
  reviewHref?: string;
  continueHref?: string;
}) {
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState<
    Partial<Record<number, AnswerAttempt>>
  >({});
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
  const hasNext = index + 1 < checks.length;

  function goToQuestion(next: number) {
    moveFocus.current = true;
    setIndex(next);
  }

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
          attempt: attempts[index] ?? unanswered,
          onAttemptChange: (attempt) =>
            setAttempts((current) => ({ ...current, [index]: attempt })),
          questionRef,
          advance: hasNext ? () => goToQuestion(index + 1) : undefined,
          previous: index > 0 ? () => goToQuestion(index - 1) : undefined,
          reviewHref,
          continueHref: hasNext ? undefined : continueHref,
        }}
      />
    </div>
  );
}
