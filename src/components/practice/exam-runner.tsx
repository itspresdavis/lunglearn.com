"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Question } from "@/content/questions";
import { References } from "@/components/prose";
import { useAccountAvailability } from "@/components/feature-availability";
import { postJson } from "@/lib/client-api";
import { topicStudyLinks } from "@/lib/study-links";

type SaveState =
  | { state: "idle" | "saving" | "saved" }
  | { state: "error"; message: string; status?: number };

export function ExamRunner({
  title,
  minutes,
  items,
  note,
}: {
  title: string;
  minutes: number;
  items: Question[];
  note: string;
}) {
  const accounts = useAccountAvailability();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [confidence, setConfidence] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [timed, setTimed] = useState(false);
  const [left, setLeft] = useState(minutes * 60);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [save, setSave] = useState<SaveState>({ state: "idle" });
  const attemptId = useRef<string | null>(null);
  const posted = useRef(false);
  const saving = useRef(false);
  const questionTitle = useRef<HTMLLegendElement>(null);
  const reviewTitle = useRef<HTMLHeadingElement>(null);
  const navigated = useRef(false);
  const current = items[index];
  const answered = items.filter((item) => picked[item.id] !== undefined).length;
  const score = items.filter((item) => picked[item.id] === item.answer).length;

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
    if (!timed || done) return;
    const timer = window.setInterval(
      () => setLeft((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [timed, done]);

  useEffect(() => {
    if (timed && left === 0) setDone(true);
  }, [timed, left]);

  function goTo(next: number) {
    navigated.current = true;
    setIndex(next);
  }

  if (!current) return <p>This form has no questions.</p>;

  return (
    <section className="practice-workspace" aria-label={title}>
      <header className="practice-intro">
        <p>{note}</p>
        <p className="muted">
          Work at your own pace. Answers stay on this page until you leave or
          reload it.
        </p>
      </header>
      {done ? (
        <div className="practice-review">
          <header className="practice-summary">
            <p className="kicker">Practice complete</p>
            <h2 ref={reviewTitle} tabIndex={-1}>
              Review your reasoning
            </h2>
            <p className="practice-score">
              {score}
              <span> / {items.length} matched the answer key</span>
            </p>
            <p>
              {answered} answered · {items.length - answered} left unanswered
            </p>
            <p className="muted">
              This is a learning exercise, not an examination score or a
              prediction of a credential. Review the explanations and sources,
              especially for draft questions.
            </p>
            <PracticeSaveFeedback
              save={save}
              accounts={accounts}
              retry={() => void saveResults()}
            />
          </header>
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
                          {row.matched} of {row.total} matched the key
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
          <h2>Answer review</h2>
          <p className="muted">
            Unanswered items and answers that did not match the key appear
            first.
          </p>
          {[...items]
            .sort(
              (a, b) =>
                Number(picked[a.id] === a.answer) -
                Number(picked[b.id] === b.answer),
            )
            .map((item) => {
              const choice = picked[item.id];
              const correct = choice === item.answer;
              return (
                <article key={item.id} className="practice-answer">
                  <p className="kicker">
                    Question {items.indexOf(item) + 1} · {item.topic}
                  </p>
                  <h3>{item.stem}</h3>
                  <dl className="practice-answer-key">
                    <div>
                      <dt>Your answer</dt>
                      <dd>
                        {choice === undefined
                          ? "Not answered"
                          : item.choices[choice]}
                      </dd>
                    </div>
                    <div>
                      <dt>Answer key</dt>
                      <dd>{item.choices[item.answer]}</dd>
                    </div>
                  </dl>
                  <p className={correct ? "practice-matched" : "muted"}>
                    {correct ? "Matched the key" : "Review this concept"}
                    {confidence[item.id]
                      ? ` · ${confidence[item.id]} confidence`
                      : ""}
                    {bookmarks.includes(item.id) ? " · marked for review" : ""}
                  </p>
                  <p>{item.explanation}</p>
                  {!correct && choice !== undefined ? (
                    <p>
                      {item.whyWrong[choice] ?? "Review the explanation above."}
                    </p>
                  ) : null}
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
                    <Link href={`/board-prep/questions/${item.id}`}>
                      Open this question
                    </Link>
                  </details>
                </article>
              );
            })}
          <p className="actions">
            <Link className="btn" href="/board-prep">
              Choose another practice set
            </Link>
            <Link className="btn-quiet" href="/learn">
              My learning
            </Link>
          </p>
        </div>
      ) : (
        <div className="practice-layout">
          <div className="practice-question">
            <div className="practice-status">
              <p className="kicker" aria-live="polite">
                Question {index + 1} of {items.length}
              </p>
              <span className="muted">{current.topic}</span>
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
            <div className="practice-navigation">
              <button
                type="button"
                className="btn-quiet"
                disabled={index === 0}
                onClick={() => goTo(index - 1)}
              >
                Previous
              </button>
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
                  onClick={() => setDone(true)}
                >
                  Finish & review
                </button>
              )}
            </div>
          </div>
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
            <label className="practice-timer">
              <input
                type="checkbox"
                checked={timed}
                onChange={(event) => setTimed(event.target.checked)}
              />{" "}
              Use a timer
            </label>
            <p className="muted">
              {timed
                ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} remaining`
                : "Untimed practice"}
            </p>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => setDone(true)}
            >
              Finish & review now
            </button>
            <p className="muted">
              You can finish with unanswered questions. Review marks and
              confidence are kept on this page only.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}

export function QuestionPractice({ item }: { item: Question }) {
  return (
    <ExamRunner
      title="Single item"
      minutes={4}
      items={[item]}
      note="One original item. Not an NBRC question."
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
          Practice is available without an account. Your answers and
          explanations remain on this page; saving is currently unavailable.{" "}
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
