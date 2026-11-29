"use client";

import { useId, useState } from "react";

export type LessonCheckItem = {
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
};

function KnowledgeCheck({
  check,
  number,
}: {
  check: LessonCheckItem;
  number: number;
}) {
  const id = useId();
  const [choice, setChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  return (
    <fieldset className="lesson-check">
      <legend>
        {number}. {check.question}
      </legend>
      <div className="answer-options">
        {check.choices.map((label, index) => (
          <label className="answer-option" key={label}>
            <input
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
      {submitted ? (
        <button
          className="btn-quiet"
          type="button"
          onClick={() => {
            setSubmitted(false);
            setChoice(null);
          }}
        >
          Try again
        </button>
      ) : (
        <button
          className="btn"
          type="button"
          disabled={choice === null}
          onClick={() => setSubmitted(true)}
        >
          Check answer
        </button>
      )}
      <div aria-live="polite">
        {submitted && (
          <p className="answer-feedback">
            <strong>
              {choice === check.answer ? "Correct." : "Review this concept."}
            </strong>
            {check.explanation}
          </p>
        )}
      </div>
    </fieldset>
  );
}

export function LessonChecks({ checks }: { checks: LessonCheckItem[] }) {
  return (
    <div className="lesson-checks">
      {checks.map((check, index) => (
        <KnowledgeCheck key={check.question} check={check} number={index + 1} />
      ))}
    </div>
  );
}
