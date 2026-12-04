"use client";

import { useId, useState } from "react";
import { anatomyPracticeQuestion } from "@/lib/anatomy-practice";
import { isPubliclyReadableItem } from "@/lib/editorial";

export function AtlasAirwayCheck() {
  const id = useId();
  const [choice, setChoice] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const question = anatomyPracticeQuestion("anatomy-locate-left-main");
  const prompt = question?.alternative;
  if (!isPubliclyReadableItem(question) || !prompt) return null;

  const selected = checked
    ? prompt.choices.find((answer) => answer.id === choice)
    : undefined;
  const correct = prompt.choices.find((answer) => answer.id === prompt.answer);

  return (
    <div className="atlas-airway-check">
      <h4>Check what you remember</h4>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (choice !== null) setChecked(true);
        }}
      >
        <fieldset>
          <legend>{prompt.prompt}</legend>
          {prompt.choices.map((answer) => (
            <label key={answer.id}>
              <input
                type="radio"
                name={id}
                value={answer.id}
                checked={choice === answer.id}
                onChange={() => {
                  setChoice(answer.id);
                  setChecked(false);
                }}
              />
              <span>{answer.label}</span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className="btn" disabled={!choice || checked}>
          Check answer
        </button>
      </form>
      <div role="status" aria-atomic="true">
        {selected && (
          <div className="atlas-airway-feedback">
            <p>
              <strong>
                {selected.id === prompt.answer
                  ? "Correct."
                  : "Here’s how the airways connect."}
              </strong>{" "}
              {selected.rationale}
            </p>
            {selected.id !== prompt.answer && <p>{correct?.rationale}</p>}
            {question.references.map((source) => (
              <a href={source.url} key={source.url}>
                {source.source} reference
                <span className="sr-only"> — {source.title}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
