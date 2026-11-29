"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Question } from "@/content/questions";
import { topicStudyLinks } from "@/lib/study-links";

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
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [confidence, setConfidence] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [timed, setTimed] = useState(true);
  const [left, setLeft] = useState(minutes * 60);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const posted = useRef(false);
  const current = items[index];

  useEffect(() => {
    if (!done || posted.current) return;
    posted.current = true;
    void fetch("/api/study", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "practice",
        items: items.map((item) => ({
          questionId: item.id,
          missed: picked[item.id] !== item.answer,
        })),
      }),
    });
  }, [done, items, picked]);

  useEffect(() => {
    if (!timed || done) return;
    const timer = window.setInterval(() => {
      setLeft((value) => {
        if (value <= 1) {
          setDone(true);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timed, done]);

  const score = useMemo(
    () => items.filter((item) => picked[item.id] === item.answer).length,
    [items, picked],
  );

  if (!current) return <p>This form has no questions.</p>;

  return (
    <section className="card">
      <h2>{title}</h2>
      <p>{note}</p>
      <p className="meta">
        <span>
          Item {Math.min(index + 1, items.length)} of {items.length}
        </span>
        <label>
          <input
            type="checkbox"
            checked={timed}
            onChange={(event) => setTimed(event.target.checked)}
          />{" "}
          Timed
        </label>
        {timed ? (
          <span>
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
        ) : (
          <span>Untimed</span>
        )}
      </p>
      {done ? (
        <div>
          <p className="stat">
            {score} / {items.length}
          </p>
          <p>
            This is a count of matches to the answer key. It is not an
            examination score and it does not predict a credential.
          </p>
          {topicTally(items, picked).map((row) => {
            const link = topicStudyLinks[row.topic];
            return (
              <p key={row.topic}>
                {row.topic}: {row.matched} of {row.total} matched the key.
                {row.missed && link ? (
                  <>
                    {" "}
                    <Link href={`/academy/${link.course}/${link.slug}`}>
                      Review {link.label}
                    </Link>
                    .
                  </>
                ) : null}
              </p>
            );
          })}
          {[...items]
            .sort(
              (left, right) =>
                Number(picked[left.id] === left.answer) -
                Number(picked[right.id] === right.answer),
            )
            .map((item) => {
              const choice = picked[item.id];
              const correct = choice === item.answer;
              return (
                <article key={item.id}>
                  <h3>{item.stem}</h3>
                  <p>
                    {correct
                      ? "Matched the key."
                      : choice === undefined
                        ? "Not answered."
                        : "Did not match the key."}
                  </p>
                  <p>{item.explanation}</p>
                  {!correct && choice !== undefined ? (
                    <p>{item.whyWrong[choice] ?? "Review the explanation."}</p>
                  ) : null}
                  <p className="muted">
                    {item.topic} · {item.difficulty}
                    {confidence[item.id]
                      ? ` · confidence ${confidence[item.id]}`
                      : ""}
                    {bookmarks.includes(item.id) ? " · bookmarked" : ""}
                  </p>
                </article>
              );
            })}
        </div>
      ) : (
        <div>
          <h3>{current.stem}</h3>
          <div className="checks">
            {current.choices.map((choice, choiceIndex) => (
              <label key={choice}>
                <input
                  type="radio"
                  name={current.id}
                  checked={picked[current.id] === choiceIndex}
                  onChange={() =>
                    setPicked({ ...picked, [current.id]: choiceIndex })
                  }
                />{" "}
                {choice}
              </label>
            ))}
          </div>
          <label className="field">
            Confidence
            <select
              value={confidence[current.id] ?? ""}
              onChange={(event) =>
                setConfidence({
                  ...confidence,
                  [current.id]: event.target.value,
                })
              }
            >
              <option value="">Not marked</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <div className="toolbar">
            <button
              type="button"
              className="btn-quiet"
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() =>
                setIndex((value) => Math.min(items.length - 1, value + 1))
              }
            >
              Next
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() =>
                setBookmarks((currentMarks) =>
                  currentMarks.includes(current.id)
                    ? currentMarks
                    : [...currentMarks, current.id],
                )
              }
            >
              Bookmark
            </button>
            <button type="button" className="btn" onClick={() => setDone(true)}>
              Finish
            </button>
          </div>
          {bookmarks.length ? (
            <p className="muted">
              {bookmarks.length} bookmarked for the end of this form.
            </p>
          ) : null}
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
