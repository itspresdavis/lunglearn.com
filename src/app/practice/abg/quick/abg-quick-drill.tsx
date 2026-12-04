"use client";

import Link from "next/link";
import { useEffect, useId, useReducer, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { QuickAbgCase } from "@/content/abg-quick";
import {
  abgPhFinding,
  abgRoundAnswer,
  abgRounds,
  abgRoundSamples,
  abgRoundScore,
  type AbgRound,
} from "@/lib/abg-game";
import {
  advanceQuickAbg,
  quickAbgChoices,
  quickAbgPhChoices,
  startQuickAbg,
  type QuickAbgResponse,
} from "@/lib/abg-quick";
import game from "./abg-game.module.css";

const labels = { ...quickAbgChoices, ...quickAbgPhChoices };
const patternOptions = Object.keys(quickAbgChoices) as QuickAbgResponse[];
const phOptions = Object.keys(quickAbgPhChoices) as QuickAbgResponse[];
const roundModes = Object.entries(abgRounds) as [
  AbgRound,
  (typeof abgRounds)[AbgRound],
][];

function AbgSample({ sample }: { sample: QuickAbgCase["sample"] }) {
  return (
    <dl className={game.sample} aria-label="Fictional arterial sample">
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

function AbgRationale({ item, mode }: { item: QuickAbgCase; mode: AbgRound }) {
  if (mode === "ph") {
    const finding = abgPhFinding(item.sample.pH);
    const relation = {
      acidemia: "below",
      alkalemia: "above",
      "in-range-ph": "within",
    } as const;
    return (
      <p>
        <strong>{labels[finding]}.</strong> A pH of {item.sample.pH.toFixed(2)}{" "}
        falls {relation[finding]} the adult arterial teaching interval of
        7.35–7.45.
      </p>
    );
  }
  return (
    <>
      <p>
        <strong>{item.interpretation}</strong>
      </p>
      <p>{item.reasoning}</p>
      {item.response && <p>{item.response}</p>}
    </>
  );
}

function AbgWalkthrough({ mode }: { mode: AbgRound }) {
  return (
    <details className={game.walkthrough}>
      <summary>Walk me through it</summary>
      <ol>
        <li>
          <strong>Read the pH.</strong> Is it below, within, or above the
          7.35–7.45 teaching interval? Below is acidemia. Above is alkalemia.
        </li>
        {mode !== "ph" && (
          <>
            <li>
              <strong>Find what moves pH.</strong> More carbon dioxide (PaCO₂)
              tends to lower pH. More bicarbonate (HCO₃⁻) tends to raise it. The
              directions reverse when those values fall. Compare PaCO₂ with
              35–45 mm Hg and HCO₃⁻ with 22–26 mEq/L.
            </li>
            <li>
              <strong>Check the other value.</strong> Compensation is a response
              that tends to move pH toward its usual range. When both changes
              move pH the same way, consider a mixed pattern. If pH is in range,
              still check both other values.
            </li>
          </>
        )}
      </ol>
    </details>
  );
}

function nextPracticeTip(item: QuickAbgCase, mode: AbgRound) {
  if (mode === "ph")
    return "Compare the pH with both ends of 7.35–7.45 before reading the other values.";
  if (item.answer === "within-intervals" || item.answer === "no-single-process")
    return "Check PaCO₂ and HCO₃⁻ separately when the pH falls in range.";
  if (item.category !== "primary")
    return "Use the sample explanation to compare the observed response with the expected estimate.";
  return "Start with the pH direction. Then ask whether PaCO₂ or HCO₃⁻ moves pH that way.";
}

function AbgAnswerComparison({
  answer,
  rightAnswer,
}: {
  answer: QuickAbgResponse;
  rightAnswer: QuickAbgResponse;
}) {
  return (
    <dl className={game.answerComparison}>
      <div>
        <dt>Correct answer</dt>
        <dd>{labels[rightAnswer]}</dd>
      </div>
      <div>
        <dt>Your answer</dt>
        <dd>{labels[answer]}</dd>
      </div>
    </dl>
  );
}

function Results({
  points,
  correct,
  count,
  bestStreak,
}: {
  points: number;
  correct: number;
  count: number;
  bestStreak: number;
}) {
  return (
    <dl className={game.results}>
      <div>
        <dt>Correct</dt>
        <dd>
          {correct} / {count}
        </dd>
      </div>
      <div>
        <dt>Points</dt>
        <dd>{points}</dd>
      </div>
      <div>
        <dt>Best streak</dt>
        <dd>{bestStreak}</dd>
      </div>
    </dl>
  );
}

export function AbgQuickDrill({ cases }: { cases: readonly QuickAbgCase[] }) {
  const [attempt, dispatch] = useReducer(advanceQuickAbg, cases, startQuickAbg);
  const [mode, setMode] = useState<AbgRound>("patterns");
  const [replay, setReplay] = useState(false);
  const [pendingMode, setPendingMode] = useState<AbgRound | null>(null);
  const { index, selected } = attempt;
  const item = attempt.cases[index];
  const answer = attempt.answers[index];
  const reviewed = answer !== undefined;
  const rightAnswer = item ? abgRoundAnswer(item, mode) : undefined;
  const score = abgRoundScore(attempt.cases, attempt.answers, mode);
  const questionId = useId();
  const focusTarget = useRef<HTMLHeadingElement>(null);
  const sampleTarget = useRef<HTMLDivElement>(null);
  const modeTarget = useRef<HTMLSelectElement>(null);
  const confirmationTarget = useRef<HTMLHeadingElement>(null);
  const focusRequested = useRef(false);
  const finalSample = index + 1 === attempt.cases.length;

  useEffect(() => {
    if (!focusRequested.current) return;
    focusRequested.current = false;
    if (item && !reviewed && sampleTarget.current) {
      focusTarget.current?.focus({ preventScroll: true });
      sampleTarget.current.scrollIntoView({ block: "nearest" });
      return;
    }
    focusTarget.current?.focus();
  }, [attempt, item, reviewed]);

  useEffect(() => {
    if (pendingMode) confirmationTarget.current?.focus();
  }, [pendingMode]);

  function start(round: AbgRound, misses?: readonly QuickAbgCase[]) {
    const samples = abgRoundSamples(misses ?? cases, round);
    if (!samples.length) return;
    setPendingMode(null);
    setMode(round);
    setReplay(Boolean(misses));
    focusRequested.current = true;
    dispatch({ type: "start", cases: samples });
  }

  if (!cases.length) {
    return (
      <section className={game.summary}>
        <h2>Quick practice is unavailable</h2>
        <Link href="/practice/abg">Open the reasoning lab</Link>
      </section>
    );
  }

  const reviewedSamples = item
    ? []
    : attempt.cases
        .map((sample, position) => ({
          sample,
          position,
          correct: score.outcomes[position],
        }))
        .sort((a, b) => Number(a.correct) - Number(b.correct));
  const missed = reviewedSamples
    .filter(({ correct }) => !correct)
    .map(({ sample }) => sample);
  const reviewTips = [
    ...new Set(missed.map((sample) => nextPracticeTip(sample, mode))),
  ];
  const hasMixedPatterns = cases.some(({ category }) => category !== "primary");
  const nextRound =
    mode === "ph"
      ? "patterns"
      : mode === "patterns" && hasMixedPatterns
        ? "compensation"
        : null;
  return (
    <section aria-label="Quick ABG practice" className={game.drill}>
      <div className={game.topline}>
        <label className={game.roundChoice}>
          <span className={game.roundLabel}>Round</span>
          <select
            ref={modeTarget}
            value={mode}
            onChange={(event) => {
              const next = event.target.value as AbgRound;
              if (item && attempt.answers.length) setPendingMode(next);
              else start(next);
            }}
          >
            {roundModes.map(([key, round]) => (
              <option
                key={key}
                value={key}
                disabled={key === "compensation" && !hasMixedPatterns}
              >
                {round.label}
              </option>
            ))}
          </select>
        </label>
        {item && (
          <dl className={game.score}>
            <div>
              <dt>Points</dt>
              <dd>{score.points}</dd>
            </div>
            <div>
              <dt>Streak</dt>
              <dd>{score.streak}</dd>
            </div>
          </dl>
        )}
      </div>
      {pendingMode && (
        <section
          className={game.confirm}
          aria-labelledby={`${questionId}-confirm`}
        >
          <h2
            id={`${questionId}-confirm`}
            ref={confirmationTarget}
            tabIndex={-1}
          >
            Switch rounds?
          </h2>
          <p>Switching clears your current answers and score.</p>
          <div className={game.actions}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPendingMode(null);
                modeTarget.current?.focus();
              }}
            >
              Keep playing
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => start(pendingMode)}
            >
              Switch round
            </button>
          </div>
        </section>
      )}
      {item ? (
        <>
          <div ref={sampleTarget} className={game.sampleRegion}>
            <div className={game.progress}>
              <p>
                {replay && "Review · "}
                Sample {index + 1} of {attempt.cases.length}
              </p>
              <ol aria-hidden="true">
                {attempt.cases.map((sample, position) => (
                  <li
                    key={sample.id}
                    data-state={
                      score.outcomes[position] === true
                        ? "correct"
                        : score.outcomes[position] === false
                          ? "missed"
                          : position === index
                            ? "current"
                            : undefined
                    }
                  >
                    {score.outcomes[position] === true && (
                      <Icon name="check" size={12} />
                    )}
                    {score.outcomes[position] === false && (
                      <Icon name="close" size={12} />
                    )}
                  </li>
                ))}
              </ol>
            </div>
            <AbgSample sample={item.sample} />
          </div>
          {reviewed ? (
            <div className={game.answerArea}>
              <section
                className={game.feedback}
                data-correct={answer === rightAnswer}
                aria-labelledby={`${questionId}-feedback`}
              >
                <div className={game.feedbackHeading}>
                  <h2
                    id={`${questionId}-feedback`}
                    ref={focusTarget}
                    tabIndex={-1}
                  >
                    {answer === rightAnswer ? "Correct" : "Incorrect"}
                  </h2>
                  {answer === rightAnswer && (
                    <p className={game.earned}>+{score.lastPoints} points</p>
                  )}
                </div>
                {rightAnswer && answer !== rightAnswer && (
                  <AbgAnswerComparison
                    answer={answer}
                    rightAnswer={rightAnswer}
                  />
                )}
                <AbgRationale item={item} mode={mode} />
                {answer !== rightAnswer && (
                  <div className={game.practiceTip}>
                    <p>
                      <strong>What to practice.</strong>{" "}
                      {nextPracticeTip(item, mode)}
                    </p>
                  </div>
                )}
              </section>
              <div className={game.actions}>
                <button
                  type="button"
                  className={`btn ${game.primary}`}
                  onClick={() => {
                    focusRequested.current = true;
                    dispatch({ type: "next", index });
                  }}
                >
                  {finalSample ? "See results" : "Next sample"}
                  <Icon name="arrow" size={17} />
                </button>
                {answer === rightAnswer ? (
                  <a href="#abg-quick-references">References</a>
                ) : (
                  <Link href="/practice/abg" prefetch={false}>
                    Practice step by step in the lab
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <form
              className={game.answerArea}
              onSubmit={(event) => {
                event.preventDefault();
                if (!selected) return;
                focusRequested.current = true;
                dispatch({ type: "check", index });
              }}
            >
              <h2 id={questionId} ref={focusTarget} tabIndex={-1}>
                {mode === "ph"
                  ? "How would you describe the pH?"
                  : "Which acid–base pattern fits this sample?"}
              </h2>
              {mode === "ph" && (
                <p className={game.phGuide}>Teaching interval: 7.35–7.45</p>
              )}
              <AbgWalkthrough mode={mode} />
              <fieldset className={game.choices} aria-labelledby={questionId}>
                {(mode === "ph" ? phOptions : patternOptions).map((key) => (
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
                    <span>{labels[key]}</span>
                  </label>
                ))}
              </fieldset>
              <button
                type="submit"
                className={`btn ${game.primary}`}
                disabled={!selected}
              >
                Check answer <Icon name="arrow" size={17} />
              </button>
            </form>
          )}
        </>
      ) : (
        <section className={game.summary} aria-labelledby={questionId}>
          <h2 id={questionId} ref={focusTarget} tabIndex={-1}>
            Round complete
          </h2>
          <Results
            points={score.points}
            correct={score.correct}
            count={attempt.cases.length}
            bestStreak={score.bestStreak}
          />
          {reviewTips.length > 0 && (
            <div className={game.practiceTip}>
              <p>
                <strong>Focus your review</strong>
              </p>
              <ul>
                {reviewTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
          <div className={game.actions}>
            {missed.length > 0 ? (
              <button
                type="button"
                className="btn"
                onClick={() => start(mode, missed)}
              >
                Review missed samples
              </button>
            ) : nextRound ? (
              <button
                type="button"
                className="btn"
                onClick={() => start(nextRound)}
              >
                {nextRound === "patterns"
                  ? "Try the pattern round"
                  : "Try mixed patterns"}
              </button>
            ) : (
              <Link href="/practice/abg" prefetch={false} className="btn">
                Work through the reasoning lab
              </Link>
            )}
            <button
              type="button"
              className="btn-quiet"
              onClick={() => start(mode)}
            >
              {replay ? "Play the full round" : "Play again"}
            </button>
            <a href="#abg-quick-references">References</a>
          </div>
          <h3 className={game.answerReviewHeading}>Review your answers</h3>
          <ol className={game.answerReview}>
            {reviewedSamples.map(({ sample, position, correct }) => {
              const given = attempt.answers[position];
              return (
                <li key={sample.id}>
                  <details>
                    <summary data-correct={correct}>
                      <span className={game.reviewIcon}>
                        <Icon name={correct ? "check" : "close"} size={16} />
                        <span className="sr-only">
                          {correct ? "Correct" : "Incorrect"}
                          {": "}
                        </span>
                      </span>
                      <span>
                        {position + 1}. {labels[abgRoundAnswer(sample, mode)]}
                      </span>
                      <Icon name="chevron" size={15} />
                    </summary>
                    <div className={game.reviewBody}>
                      <p className={game.chosenAnswer}>
                        pH {sample.sample.pH.toFixed(2)} · PaCO₂{" "}
                        {sample.sample.paCO2} mm Hg · HCO₃⁻{" "}
                        {sample.sample.bicarbonate} mEq/L
                      </p>
                      {!correct && (
                        <AbgAnswerComparison
                          answer={given}
                          rightAnswer={abgRoundAnswer(sample, mode)}
                        />
                      )}
                      <AbgRationale item={sample} mode={mode} />
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      <details className={game.rules}>
        <summary>How scoring works</summary>
        <p>
          A correct answer earns 100 points. Consecutive correct answers earn
          125, 150, 175, and then 200 points each. A missed answer resets the
          streak.
        </p>
        <p>Take as long as you need. Answers and scores stay on this page.</p>
      </details>
    </section>
  );
}
