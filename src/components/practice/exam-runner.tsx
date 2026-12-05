"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Question } from "@/content/questions";
import { useGuestLearning } from "@/components/learning/guest-learning";
import { References } from "@/components/prose";
import { useAccountAvailability } from "@/components/feature-availability";
import { postJson } from "@/lib/client-api";
import { isPubliclyReadable } from "@/lib/editorial";
import type { PracticeFollowUp } from "@/lib/practice-follow-up";
import { topicStudyLinks } from "@/lib/study-links";
import { createPracticeTimer } from "@/lib/practice-timer";
import { questionChoiceFeedback } from "@/lib/question-feedback";
import { practiceRetrySelection } from "@/lib/practice-retry";

type SaveState =
  | { state: "idle" | "saving" | "saved" }
  | { state: "error"; message: string; status?: number };

export function ExamRunner({
  title,
  minutes,
  items,
  note,
  singleQuestion = false,
  followUp,
}: {
  title: string;
  minutes: number;
  items: Question[];
  note: string;
  singleQuestion?: boolean;
  followUp?: PracticeFollowUp;
}) {
  const [session, setSession] = useState({ items, number: 0 });

  return (
    <ExamSession
      key={session.number}
      title={title}
      minutes={minutes}
      items={session.items}
      note={note}
      singleQuestion={singleQuestion}
      followUp={followUp}
      isRetry={session.number > 0}
      retry={(nextItems) =>
        setSession((previous) => ({
          items: nextItems,
          number: previous.number + 1,
        }))
      }
      allItems={items}
    />
  );
}

function ExamSession({
  title,
  minutes,
  items,
  note,
  singleQuestion,
  followUp,
  isRetry,
  retry,
  allItems,
}: {
  title: string;
  minutes: number;
  items: Question[];
  note: string;
  singleQuestion: boolean;
  followUp?: PracticeFollowUp;
  isRetry: boolean;
  retry: (items: Question[]) => void;
  allItems: Question[];
}) {
  const accounts = useAccountAvailability();
  const guest = useGuestLearning();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [confidence, setConfidence] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [timed, setTimed] = useState(false);
  const [left, setLeft] = useState(minutes * 60);
  const [expired, setExpired] = useState(false);
  const [clock] = useState(() => createPracticeTimer(minutes * 60));
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [save, setSave] = useState<SaveState>({ state: "idle" });
  const [clearedReview, setClearedReview] = useState(false);
  const attemptId = useRef<string | null>(null);
  const posted = useRef(false);
  const saving = useRef(false);
  const finished = useRef(false);
  const questionTitle = useRef<HTMLLegendElement>(null);
  const reviewTitle = useRef<HTMLHeadingElement>(null);
  const navigated = useRef(false);
  const current = items[index];
  const answered = items.filter((item) => picked[item.id] !== undefined).length;
  const score = items.filter((item) => picked[item.id] === item.answer).length;
  const remainingTime = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  const timerText = timed
    ? `${remainingTime} remaining`
    : left < minutes * 60
      ? `Timer paused. ${remainingTime} remaining`
      : "Untimed practice";
  const retrySelection = practiceRetrySelection(items, picked);
  const savePending =
    accounts && (save.state === "idle" || save.state === "saving");

  const finishPractice = useCallback(
    (reason: "submitted" | "expired") => {
      if (finished.current) return false;
      finished.current = true;
      const reading = clock.pause(Date.now());
      const didExpire = reason === "expired" || reading.expired;
      setExpired(didExpire);
      setDone(true);
      return !didExpire;
    },
    [clock],
  );

  const saveResults = useCallback(async () => {
    if (!accounts || saving.current) return;
    saving.current = true;
    setSave({ state: "saving" });
    attemptId.current ??= crypto.randomUUID();
    const result = await postJson("/api/study", {
      action: "practice",
      attemptId: attemptId.current,
      items: items.map((item) => ({
        questionId: item.id,
        questionVersion: item.editorial.version,
        selectedIndex: picked[item.id] ?? null,
      })),
    });
    saving.current = false;
    setSave(
      result.ok
        ? { state: "saved" }
        : {
            state: "error",
            status: result.status,
            message:
              result.status === 401
                ? "Your results are not saved. Sign in in a new tab, then return here and retry."
                : (result.error ??
                  "Your results could not be saved. Please retry."),
          },
    );
  }, [accounts, items, picked]);

  useEffect(() => {
    if (!done || posted.current || !items.length || !accounts) return;
    posted.current = true;
    void saveResults();
  }, [accounts, done, items.length, saveResults]);

  useEffect(() => {
    if (done) reviewTitle.current?.focus();
  }, [done]);

  useEffect(() => {
    if (navigated.current) questionTitle.current?.focus();
  }, [index]);

  useEffect(() => {
    if (isRetry) questionTitle.current?.focus();
  }, [isRetry]);

  useEffect(() => {
    if (!timed || done) return;
    function update() {
      const reading = clock.read(Date.now());
      setLeft(reading.remainingSeconds);
      if (reading.expired) finishPractice("expired");
    }
    clock.resume(Date.now());
    update();
    const interval = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
      window.removeEventListener("focus", update);
      clock.pause(Date.now());
    };
  }, [timed, done, clock, finishPractice]);

  function goTo(next: number) {
    navigated.current = true;
    setIndex(next);
  }

  if (!current) return <p>This form has no questions.</p>;

  const study = singleQuestion ? topicStudyLinks[current.topic] : undefined;
  const checkedChoice = picked[current.id];
  const nextQuestion =
    !expired && checkedChoice !== undefined ? followUp : undefined;
  const showStudyFeedback =
    singleQuestion && !score && checkedChoice !== undefined;
  const savedForReview =
    singleQuestion &&
    guest?.enabled &&
    guest.data?.boardReviewIds.includes(current.id);

  function submitAnswer() {
    if (finished.current) return;
    if (singleQuestion && checkedChoice === undefined) return;
    const submittedInTime = finishPractice("submitted");
    // An elapsed timer or a finished question set cannot queue a standalone miss.
    if (
      submittedInTime &&
      singleQuestion &&
      checkedChoice !== undefined &&
      guest?.enabled &&
      isPubliclyReadable(current.editorial.status)
    ) {
      const correct = checkedChoice === current.answer;
      const result = guest.recordBoardQuestionResult(current.id, correct);
      if (
        correct &&
        savedForReview &&
        result.status === "ready" &&
        !result.data?.boardReviewIds.includes(current.id)
      ) {
        setClearedReview(true);
      }
    }
  }

  const reflection = (
    <div className="practice-reflection">
      <label className="field">
        How confident are you?
        <select
          value={confidence[current.id] ?? ""}
          onChange={(event) =>
            setConfidence((value) => ({
              ...value,
              [current.id]: event.target.value,
            }))
          }
        >
          <option value="">Not marked</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>
      <button
        type="button"
        className="btn-quiet"
        aria-pressed={bookmarks.includes(current.id)}
        onClick={() =>
          setBookmarks((marks) =>
            marks.includes(current.id)
              ? marks.filter((id) => id !== current.id)
              : [...marks, current.id],
          )
        }
      >
        {bookmarks.includes(current.id)
          ? "Marked for review"
          : "Mark for review"}
      </button>
    </div>
  );
  const timer = (
    <>
      <label className="practice-timer">
        <input
          type="checkbox"
          checked={timed}
          onChange={(event) => {
            if (!event.target.checked) {
              const reading = clock.pause(Date.now());
              setLeft(reading.remainingSeconds);
              if (reading.expired) finishPractice("expired");
            }
            setTimed(event.target.checked);
          }}
        />{" "}
        Use a timer
      </label>
      {!singleQuestion && (
        <p className="muted" role="timer" aria-live="off">
          {timerText}
        </p>
      )}
    </>
  );
  const saveFeedback = (
    <PracticeSaveFeedback
      save={save}
      accounts={accounts}
      retry={() => void saveResults()}
    />
  );

  return (
    <section
      className={`practice-workspace${singleQuestion ? " practice-one" : ""}`}
      aria-label={title}
    >
      {(!singleQuestion || !done) && (
        <header className="practice-intro">
          <p>{note}</p>
          {!singleQuestion && (
            <p className="muted">
              Choose an answer. Select <strong>Finish &amp; review</strong> when
              you are ready to see the explanations. Answers stay on this page
              until you leave or reload it.
            </p>
          )}
        </header>
      )}
      {done ? (
        <div className="practice-review">
          <header
            className="practice-summary"
            data-outcome={
              singleQuestion && !score && checkedChoice !== undefined
                ? "missed"
                : undefined
            }
          >
            <h2 ref={reviewTitle} tabIndex={-1}>
              {singleQuestion
                ? score
                  ? "Correct"
                  : checkedChoice === undefined
                    ? "Unanswered"
                    : "Incorrect"
                : "Your results"}
            </h2>
            {expired ? (
              <p role="status">Time is up. Your answers are ready to review.</p>
            ) : null}
            {!singleQuestion && (
              <>
                <p className="practice-score">
                  {score}
                  <span> / {items.length} correct</span>
                </p>
                <p>
                  {retrySelection.incorrect.length} incorrect ·{" "}
                  {retrySelection.unanswered.length} unanswered
                </p>
                {retrySelection.retry.length > 0 && (
                  <div className="actions">
                    <button
                      type="button"
                      className="btn"
                      disabled={savePending}
                      onClick={() => retry(retrySelection.retry)}
                    >
                      Retry {retrySelection.retry.length} missed or unanswered
                    </button>
                  </div>
                )}
              </>
            )}
          </header>
          {!singleQuestion && (
            <>
              <h2>Answer review</h2>
              <p className="muted">
                Incorrect and unanswered questions appear first.
              </p>
            </>
          )}
          {[...items]
            .sort(
              (a, b) =>
                Number(picked[a.id] === a.answer) -
                Number(picked[b.id] === b.answer),
            )
            .map((item) => {
              const choice = picked[item.id];
              const correct = choice === item.answer;
              const selectedFeedback =
                !correct && choice !== undefined
                  ? questionChoiceFeedback(item, choice)
                  : null;
              return (
                <article key={item.id} className="practice-answer">
                  <p className="kicker">
                    Question {items.indexOf(item) + 1} · {item.topic}
                  </p>
                  <h3>{item.stem}</h3>
                  <dl className="practice-answer-key">
                    <div>
                      <dt>
                        {correct ? "Your correct answer" : "Correct answer"}
                      </dt>
                      <dd>{item.choices[item.answer]}</dd>
                    </div>
                    {!correct && (
                      <div>
                        <dt>Your answer</dt>
                        <dd>
                          {choice === undefined
                            ? "Not answered"
                            : item.choices[choice]}
                        </dd>
                      </div>
                    )}
                  </dl>
                  {(!singleQuestion ||
                    confidence[item.id] ||
                    bookmarks.includes(item.id)) && (
                    <p className={correct ? "practice-matched" : "muted"}>
                      {[
                        !singleQuestion &&
                          (correct
                            ? "Correct"
                            : choice === undefined
                              ? "Unanswered"
                              : "Incorrect"),
                        confidence[item.id] &&
                          `${confidence[item.id]} confidence`,
                        bookmarks.includes(item.id) && "marked for review",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  <div className="practice-reasoning">
                    <h4>Why the correct answer fits</h4>
                    <p>{item.explanation}</p>
                    {selectedFeedback && (
                      <>
                        <h4>Why your answer does not fit</h4>
                        <p>{selectedFeedback}</p>
                      </>
                    )}
                  </div>
                  {singleQuestion && (
                    <div className="practice-one-next">
                      <h4>Keep studying</h4>
                      <div className="actions">
                        {nextQuestion && (
                          <Link className="btn" href={nextQuestion.href}>
                            {nextQuestion.label}
                          </Link>
                        )}
                        <button
                          type="button"
                          className={
                            nextQuestion || (score && study)
                              ? "btn-quiet"
                              : "btn"
                          }
                          disabled={savePending}
                          onClick={() => retry(allItems)}
                        >
                          Try this question again
                        </button>
                        {study && (
                          <Link
                            className={
                              score && !nextQuestion ? "btn" : "btn-quiet"
                            }
                            href={`/academy/${study.course}/${study.slug}`}
                          >
                            {study.label}
                          </Link>
                        )}
                      </div>
                      <div className="practice-one-links">
                        <Link href="/board-prep">
                          Find more practice questions
                        </Link>
                        {showStudyFeedback && savedForReview && (
                          <Link href="/learn#learning-desk-review">
                            Open your saved review list
                          </Link>
                        )}
                        {clearedReview && guest?.enabled && (
                          <Link href="/learn#learning-desk-review">
                            Cleared from browser review. Open your list.
                          </Link>
                        )}
                        {showStudyFeedback &&
                          guest?.loaded &&
                          guest.status === "off" && (
                            <Link href="/learn#local-learning-title">
                              Set up browser review for future misses
                            </Link>
                          )}
                      </div>
                    </div>
                  )}
                  <PracticeChoiceReview item={item} selected={choice} />
                  <details>
                    <summary>Sources and question details</summary>
                    <p className="muted">
                      {item.difficulty} · Version {item.editorial.version} ·{" "}
                      {item.editorial.status.replaceAll("_", " ")}
                    </p>
                    <References
                      references={item.references}
                      id={`practice-references-${item.id}`}
                      headingAs="h4"
                    />
                    {!singleQuestion && (
                      <Link href={`/board-prep/questions/${item.id}`}>
                        Open this question
                      </Link>
                    )}
                  </details>
                </article>
              );
            })}
          {!singleQuestion && (
            <section
              aria-labelledby="practice-next-heading"
              className="practice-next"
            >
              <h3 id="practice-next-heading">Where to focus next</h3>
              <ul className="rows">
                {topicTally(items, picked).map((row) => {
                  const link = topicStudyLinks[row.topic];
                  return (
                    <li key={row.topic}>
                      <div className="practice-topic">
                        <span>
                          <strong>{row.topic}</strong>
                          <span className="row-meta">
                            {row.matched} of {row.total} correct
                          </span>
                        </span>
                        {link ? (
                          <Link href={`/academy/${link.course}/${link.slug}`}>
                            {row.missed ? "Revisit" : "Explore"} {link.label} →
                          </Link>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {singleQuestion &&
          accounts &&
          save.state === "error" &&
          save.status === 401 ? (
            <details className="practice-one-options">
              <summary>Save this answer to an account</summary>
              {saveFeedback}
            </details>
          ) : (
            saveFeedback
          )}
          {!singleQuestion && (
            <p className="actions">
              <button
                type="button"
                className="btn-quiet"
                disabled={savePending}
                onClick={() => retry(allItems)}
              >
                Try the full set again
              </button>
              <Link className="btn" href="/practice">
                Choose another activity
              </Link>
              <Link className="btn-quiet" href="/learn">
                My learning
              </Link>
            </p>
          )}
          <p className="muted">Starting a new attempt clears this review.</p>
        </div>
      ) : (
        <div className="practice-layout">
          <div className="practice-question">
            <div className="practice-status">
              {singleQuestion ? (
                <>
                  <p className="kicker">{current.topic}</p>
                  <span className="muted" role="timer" aria-live="off">
                    {timerText}
                  </span>
                </>
              ) : (
                <>
                  <p className="kicker" aria-live="polite">
                    Question {index + 1} of {items.length}
                  </p>
                  <span className="muted">{current.topic}</span>
                </>
              )}
            </div>
            <fieldset className="practice-options">
              <legend ref={questionTitle} tabIndex={-1}>
                {current.stem}
              </legend>
              {current.choices.map((choice, choiceIndex) => (
                <label
                  key={choice}
                  className={
                    picked[current.id] === choiceIndex
                      ? "is-selected"
                      : undefined
                  }
                >
                  <input
                    type="radio"
                    name={current.id}
                    checked={picked[current.id] === choiceIndex}
                    onChange={() =>
                      setPicked((value) => ({
                        ...value,
                        [current.id]: choiceIndex,
                      }))
                    }
                  />
                  <span>{choice}</span>
                </label>
              ))}
            </fieldset>
            {!singleQuestion && reflection}
            <div className="practice-navigation">
              {!singleQuestion && (
                <button
                  type="button"
                  className="btn-quiet"
                  disabled={index === 0}
                  onClick={() => goTo(index - 1)}
                >
                  Previous
                </button>
              )}
              {index < items.length - 1 ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => goTo(index + 1)}
                >
                  Next question →
                </button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  disabled={singleQuestion && picked[current.id] === undefined}
                  onClick={submitAnswer}
                >
                  {singleQuestion ? "Check answer" : "Finish & review"}
                </button>
              )}
            </div>
            {singleQuestion && (
              <details className="practice-one-options">
                <summary>Timer and review options</summary>
                {timer}
                {reflection}
                <p className="muted">
                  Review marks and confidence stay in this attempt.
                </p>
              </details>
            )}
          </div>
          {!singleQuestion && (
            <aside className="practice-outline" aria-label="Practice session">
              <h2>Your session</h2>
              <p>
                {answered} of {items.length} answered
              </p>
              <progress
                value={answered}
                max={items.length}
                aria-label="Questions answered"
              />
              <nav
                className="practice-question-links"
                aria-label="Questions in this set"
              >
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    className={
                      picked[item.id] !== undefined ? "is-answered" : undefined
                    }
                    aria-current={index === i ? "step" : undefined}
                    aria-label={`Question ${i + 1}, ${picked[item.id] !== undefined ? "answered" : "unanswered"}${bookmarks.includes(item.id) ? ", marked for review" : ""}`}
                    onClick={() => goTo(i)}
                  >
                    {i + 1}
                    {bookmarks.includes(item.id) ? (
                      <span aria-hidden="true">•</span>
                    ) : null}
                  </button>
                ))}
              </nav>
              {timer}
              <button
                type="button"
                className="btn-quiet"
                onClick={() => finishPractice("submitted")}
              >
                Finish & review now
              </button>
              <p className="muted">
                You can finish with unanswered questions. Review marks and
                confidence are kept on this page only. While enabled, the timer
                continues in other tabs. Turning it off pauses the remaining
                time.
              </p>
            </aside>
          )}
        </div>
      )}
    </section>
  );
}

/** Show the authored distractor explanations only after the session is finished. */
export function PracticeChoiceReview({
  item,
  selected,
}: {
  item: Question;
  selected: number | undefined;
}) {
  const alternatives = item.choices
    .map((choice, index) => ({
      choice,
      index,
      feedback: questionChoiceFeedback(item, index),
    }))
    .filter(({ index }) => index !== item.answer);

  if (!alternatives.length) return null;

  return (
    <details className="practice-choice-review">
      <summary>Why the other choices do not fit</summary>
      <dl>
        {alternatives.map(({ choice, index, feedback }) => (
          <div key={index}>
            <dt>
              {choice}
              {selected === index ? " (your answer)" : ""}
            </dt>
            <dd>
              {feedback ?? "A specific explanation is not yet available."}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export function QuestionPractice({
  item,
  followUp,
}: {
  item: Question;
  followUp?: PracticeFollowUp;
}) {
  return (
    <ExamRunner
      title="Single question"
      minutes={4}
      items={[item]}
      note="Choose an answer, then check the reasoning."
      followUp={followUp}
      singleQuestion
    />
  );
}

function topicTally(items: Question[], picked: Record<string, number>) {
  const rows = new Map<string, { matched: number; total: number }>();
  for (const item of items) {
    const row = rows.get(item.topic) ?? { matched: 0, total: 0 };
    row.total += 1;
    if (picked[item.id] === item.answer) row.matched += 1;
    rows.set(item.topic, row);
  }
  return [...rows.entries()].map(([topic, row]) => ({
    topic,
    ...row,
    missed: row.matched < row.total,
  }));
}

export function PracticeSaveFeedback({
  save,
  accounts,
  retry,
}: {
  save: SaveState;
  accounts: boolean;
  retry: () => void;
}) {
  return (
    <div className="practice-save" aria-busy={save.state === "saving"}>
      {!accounts && save.state !== "saved" ? (
        <p role="status">
          Account saving is currently unavailable. Your answers and explanations
          remain on this page.{" "}
          <Link href="/resources#availability-title">About saved work</Link>
        </p>
      ) : save.state === "error" ? (
        <>
          <p role="alert">
            {save.message} Your answers and explanations are still below.
          </p>
          <div className="toolbar">
            {save.status === 401 ? (
              <Link
                className="btn-quiet"
                href="/sign-in"
                target="_blank"
                rel="noopener noreferrer"
              >
                Sign in in a new tab
              </Link>
            ) : null}
            {save.status !== 409 ? (
              <button className="btn-quiet" onClick={retry}>
                Retry saving results
              </button>
            ) : null}
          </div>
        </>
      ) : (
        <p role="status">
          {save.state === "saved"
            ? "Practice results saved to your account. Answer explanations remain available on this page."
            : "Saving practice results…"}
        </p>
      )}
    </div>
  );
}
