"use client";

import Link from "next/link";
import { useEffect, useId, useReducer, useRef } from "react";
import type { QuickAbgCase } from "@/content/abg-quick";
import {
  advanceQuickAbg,
  quickAbgChoices,
  startQuickAbg,
  type QuickAbgChoice,
} from "@/lib/abg-quick";
import styles from "../abg-practice.module.css";

const choices = Object.entries(quickAbgChoices) as [QuickAbgChoice, string][];

function AbgSample({ sample }: { sample: QuickAbgCase["sample"] }) {
  return (
    <dl className={styles.sample} aria-label="Fictional arterial sample">
      <div>
        <dt>pH</dt>
        <dd>{sample.pH.toFixed(2)}</dd>
      </div>
      <div>
        <dt>PaCO₂</dt>
        <dd>
          {sample.paCO2} <span>mm Hg</span>
        </dd>
      </div>
      <div>
        <dt>HCO₃⁻</dt>
        <dd>
          {sample.bicarbonate} <span>mEq/L</span>
        </dd>
      </div>
    </dl>
  );
}

export function AbgQuickDrill({ cases }: { cases: readonly QuickAbgCase[] }) {
  const [attempt, dispatch] = useReducer(advanceQuickAbg, cases, startQuickAbg);
  const { index, selected } = attempt;
  const item = attempt.cases[index];
  const answer = attempt.answers[index];
  const reviewed = answer !== undefined;
  const questionId = useId();
  const focusTarget = useRef<HTMLHeadingElement>(null);
  const sampleTarget = useRef<HTMLDivElement>(null);
  const focusRequested = useRef(false);
  const finalSample = index + 1 === attempt.cases.length;

  useEffect(() => {
    if (!focusRequested.current) return;
    focusRequested.current = false;
    if (!reviewed && sampleTarget.current) {
      focusTarget.current?.focus({ preventScroll: true });
      sampleTarget.current.scrollIntoView({ block: "nearest" });
      return;
    }
    focusTarget.current?.focus();
  }, [index, reviewed]);

  function start(next: readonly QuickAbgCase[]) {
    focusRequested.current = true;
    dispatch({ type: "start", cases: next });
  }

  if (!item) {
    if (!attempt.cases.length) {
      return (
        <section className={styles.summary}>
          <h2>Quick practice is unavailable</h2>
          <Link href="/practice/abg">Open the reasoning lab</Link>
        </section>
      );
    }
    const missed = attempt.cases.filter(
      (sample, position) => sample.answer !== attempt.answers[position],
    );
    return (
      <section className={styles.summary} aria-labelledby={questionId}>
        <h2 id={questionId} ref={focusTarget} tabIndex={-1}>
          Practice complete
        </h2>
        <p className={styles.score}>
          {attempt.cases.length - missed.length} of {attempt.cases.length}{" "}
          correct
        </p>
        {missed.length > 0 && (
          <>
            <h3>Samples to revisit</h3>
            <ul className={styles.missed}>
              {missed.map((sample) => (
                <li key={sample.id}>
                  <strong>{sample.interpretation}</strong>
                  <span>
                    pH {sample.sample.pH.toFixed(2)} · PaCO₂{" "}
                    {sample.sample.paCO2} mm Hg · HCO₃⁻{" "}
                    {sample.sample.bicarbonate} mEq/L
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className={styles.summaryActions}>
          {missed.length > 0 && (
            <button type="button" className="btn" onClick={() => start(missed)}>
              Review missed samples
            </button>
          )}
          <button
            type="button"
            className={missed.length ? "btn-quiet" : "btn"}
            onClick={() => start(cases)}
          >
            Restart practice
          </button>
          <Link href="/practice/abg">Work through a full case</Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Quick ABG practice" className={styles.drill}>
      <div ref={sampleTarget} className={styles.sampleRegion}>
        <div className={styles.progress}>
          <p id={`${questionId}-progress`}>
            Sample {index + 1} of {attempt.cases.length}
          </p>
          <progress
            aria-labelledby={`${questionId}-progress`}
            value={index + 1}
            max={attempt.cases.length}
          />
        </div>
        <AbgSample sample={item.sample} />
      </div>
      {!reviewed ? (
        <>
          <h2
            className={styles.question}
            id={questionId}
            ref={focusTarget}
            tabIndex={-1}
          >
            Which acid–base pattern fits this sample?
          </h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!selected) return;
              focusRequested.current = true;
              dispatch({ type: "check", index });
            }}
          >
            <fieldset className={styles.choices} aria-labelledby={questionId}>
              {choices.map(([key, label]) => (
                <label key={key}>
                  <input
                    type="radio"
                    name={`${questionId}-pattern`}
                    value={key}
                    checked={selected === key}
                    onChange={() =>
                      dispatch({ type: "choose", index, choice: key })
                    }
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            <button
              type="submit"
              className={`btn ${styles.primaryAction}`}
              disabled={!selected}
            >
              Check answer
            </button>
          </form>
        </>
      ) : (
        <>
          <section
            className={styles.feedback}
            aria-labelledby={`${questionId}-feedback`}
          >
            <h2
              id={`${questionId}-feedback`}
              ref={focusTarget}
              tabIndex={-1}
              data-correct={answer === item.answer}
            >
              {answer === item.answer ? "Correct" : "Review the reasoning"}
            </h2>
            {answer !== item.answer && (
              <p className={styles.chosenAnswer}>
                Your answer: {quickAbgChoices[answer]}
              </p>
            )}
            <p>
              <strong>{item.interpretation}</strong>
            </p>
            <p>{item.reasoning}</p>
            {item.response && <p>{item.response}</p>}
          </section>
          <button
            type="button"
            className={`btn ${styles.primaryAction}`}
            onClick={() => {
              focusRequested.current = true;
              dispatch({ type: "next", index });
            }}
          >
            {finalSample ? "See results" : "Next sample"}
          </button>
          <a className={styles.sources} href="#abg-quick-references">
            References
          </a>
        </>
      )}
    </section>
  );
}
