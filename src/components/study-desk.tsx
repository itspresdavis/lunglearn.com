"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { postJson } from "@/lib/client-api";
import { reviewCard, type ReviewGrade } from "@/lib/srs";

type Card = {
  revision?: number;
  id: string;
  front: string;
  back: string;
  dueOn: string;
  sourceHref: string | null;
  ease: number;
  intervalDays: number;
  repetitions: number;
};
type Desk = {
  notes: { id: string; title: string; body: string }[];
  bookmarks: { id: string; href: string; title: string }[];
  cards: Card[];
  progress: { lessonSlug: string; completedAt: string }[];
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function duePhrase(dueOn: string, today: string) {
  if (dueOn <= today) return "today";
  const days = Math.round(
    (Date.parse(`${dueOn}T00:00:00.000Z`) -
      Date.parse(`${today}T00:00:00.000Z`)) /
      86_400_000,
  );
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}

export function StudyDesk() {
  const [desk, setDesk] = useState<Desk | null>(null);
  const [error, setError] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [goal, setGoal] = useState(10);
  const [examDate, setExamDate] = useState("");
  const [queue, setQueue] = useState<Card[] | null>(null);

  async function reload() {
    try {
      const response = await fetch("/api/study", {
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) {
        setNeedsSignIn(response.status === 401);
        setError(
          response.status === 401
            ? "Your session ended. Sign in again to open your study desk."
            : "Your saved work could not be loaded. Please try again.",
        );
        return false;
      }
      setDesk((await response.json()) as Desk);
      setNeedsSignIn(false);
      setError("");
      return true;
    } catch {
      setError(
        "Unable to connect. Your saved work has not been changed. Please try again.",
      );
      return false;
    }
  }

  async function save(
    payload: Record<string, unknown>,
    onSaved: () => void,
    confirmation: string,
  ) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setMessage("");
    const result = await postJson("/api/study", payload);
    if (result.ok && payload.action === "card" && result.added === 0) {
      setError(
        "A card with this front already exists. Change the front to save a separate card; your draft is still here.",
      );
    } else if (result.ok) {
      onSaved();
      setMessage(confirmation);
      await reload();
    } else {
      setNeedsSignIn(result.status === 401);
      setError(
        result.error ||
          "Your work was not saved. Your draft is still here; please try again.",
      );
    }
    busy.current = false;
    setPending(false);
  }

  function savePreference(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      setMessage(
        "This preference will last for this visit only; browser storage is unavailable.",
      );
    }
  }

  useEffect(() => {
    try {
      const storedGoal = Number(window.localStorage.getItem("ll-goal"));
      const storedExam = window.localStorage.getItem("ll-exam");
      if (Number.isFinite(storedGoal) && storedGoal >= 5 && storedGoal <= 240)
        setGoal(storedGoal);
      if (storedExam) setExamDate(storedExam);
    } catch {
      /* Browser preferences are optional; server work still loads. */
    }
    void reload();
  }, []);

  const today = todayIso();
  const due = desk?.cards.filter((card) => card.dueOn <= today) ?? [];
  const waiting = desk?.cards.filter((card) => card.dueOn > today) ?? [];
  const nextDue = waiting.map((card) => card.dueOn).sort()[0];
  const days = examDate
    ? Math.ceil((Date.parse(examDate) - Date.now()) / 86_400_000)
    : null;

  if (!desk)
    return (
      <section className="study-loading" aria-label="Study desk status">
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button className="btn" type="button" onClick={() => void reload()}>
              Try again
            </button>{" "}
            <Link href="/sign-in?next=/study">Sign in</Link>
          </>
        ) : (
          <p role="status">Loading your saved study work…</p>
        )}
      </section>
    );

  return (
    <div className="grid grid-2 study-workspace">
      {error ? (
        <p className="banner span-2" role="alert">
          {error}
          {needsSignIn ? (
            <>
              {" "}
              <Link href="/sign-in?next=/study" target="_blank" rel="noopener">
                Sign in in a new tab
              </Link>
              , then retry here. Keep this page open to preserve your draft.
            </>
          ) : null}
        </p>
      ) : null}
      <p className="study-save-status span-2" role="status" aria-live="polite">
        {pending ? "Saving…" : message}
      </p>
      <section className="card">
        <h2>Today</h2>
        <p>
          {due.length} {due.length === 1 ? "card is" : "cards are"} due.{" "}
          {desk.progress.length}{" "}
          {desk.progress.length === 1 ? "lesson is" : "lessons are"} marked
          complete. The {goal}
          -minute goal is a reminder stored on this browser.
        </p>
        {waiting.length ? (
          <p className="muted">
            {waiting.length} more{" "}
            {waiting.length === 1 ? "card waits" : "cards wait"}
            {nextDue ? `, next on ${nextDue}` : ""}.
          </p>
        ) : null}
        <label className="field">
          Daily minute goal
          <input
            type="number"
            min={5}
            max={240}
            value={goal}
            onChange={(event) => {
              setGoal(Number(event.target.value));
              savePreference("ll-goal", event.target.value);
            }}
          />
        </label>
        <label className="field">
          Examination date, if you have one
          <input
            type="date"
            value={examDate}
            onChange={(event) => {
              setExamDate(event.target.value);
              savePreference("ll-exam", event.target.value);
            }}
          />
        </label>
        {days !== null && Number.isFinite(days) ? (
          <p>
            {days >= 0
              ? `${days} days until that date.`
              : "That date has passed."}{" "}
            A countdown is not a study plan and it is not an NBRC schedule.
          </p>
        ) : null}
        {due.length > 0 && !queue ? (
          <p className="actions">
            <button type="button" className="btn" onClick={() => setQueue(due)}>
              Review {due.length} due {due.length === 1 ? "card" : "cards"}
            </button>
          </p>
        ) : null}
      </section>
      <section className="card">
        <h2>{queue ? "Review" : "Due flashcards"}</h2>
        {queue ? (
          <ReviewSession
            cards={queue}
            today={today}
            onClose={async () => {
              setQueue(null);
              await reload();
            }}
          />
        ) : due.length === 0 ? (
          <p>
            Nothing is due. Add terms from a lesson, or write a card below. The
            answer stays hidden until you ask for it.
          </p>
        ) : (
          <p>
            Start the review when you are ready. You will see the front, then
            the answer, then choose how soon to see it again.
          </p>
        )}
      </section>
      <section className="card">
        <h2>Write a card</h2>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await save(
              { action: "card", front, back, sourceHref: null },
              () => {
                setFront("");
                setBack("");
              },
              "Flashcard saved.",
            );
          }}
        >
          <label className="field">
            Front
            <input
              disabled={pending}
              maxLength={500}
              value={front}
              onChange={(event) => setFront(event.target.value)}
              required
            />
          </label>
          <label className="field">
            Back
            <textarea
              disabled={pending}
              maxLength={2000}
              value={back}
              onChange={(event) => setBack(event.target.value)}
              required
            />
          </label>
          <button
            className="btn"
            type="submit"
            disabled={pending}
            aria-busy={pending}
          >
            Add card
          </button>
        </form>
      </section>
      <section className="card">
        <h2>Notes and bookmarks</h2>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await save(
              { action: "note", title, body },
              () => {
                setTitle("");
                setBody("");
              },
              "Note saved.",
            );
          }}
        >
          <label className="field">
            Note title
            <input
              disabled={pending}
              maxLength={160}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </label>
          <label className="field">
            Note
            <textarea
              disabled={pending}
              maxLength={8000}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              required
            />
          </label>
          <button
            className="btn"
            type="submit"
            disabled={pending}
            aria-busy={pending}
          >
            Save note
          </button>
        </form>
        <h3>Saved notes</h3>
        {!desk.notes.length ? (
          <p className="muted">
            No notes yet. Save a question or a takeaway from your next lesson.
          </p>
        ) : null}
        <ul className="study-notes">
          {desk.notes.map((note) => (
            <li key={note.id}>
              <strong>{note.title}</strong>
              <div>{note.body}</div>
            </li>
          ))}
        </ul>
        <h3>Bookmarks</h3>
        {!desk.bookmarks.length ? (
          <p className="muted">Bookmark a resource to find it here.</p>
        ) : null}
        <ul>
          {desk.bookmarks.map((mark) => (
            <li key={mark.id}>
              <Link href={mark.href}>{mark.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ReviewSession({
  cards,
  today,
  onClose,
}: {
  cards: Card[];
  today: string;
  onClose: () => Promise<void>;
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [log, setLog] = useState<{ grade: ReviewGrade; dueOn: string }[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const card = cards[index];

  if (!card) {
    const again = log.filter((entry) => entry.grade === 0).length;
    const good = log.filter((entry) => entry.grade === 3).length;
    const easy = log.filter((entry) => entry.grade === 5).length;
    const next = log.map((entry) => entry.dueOn).sort()[0];
    return (
      <div>
        <p>
          {log.length} reviewed. {again} again, {good} good, {easy} easy.
          {next
            ? ` The soonest of these comes back ${duePhrase(next, today)}.`
            : ""}
        </p>
        <p className="muted">
          Again brings a card back tomorrow. Good and Easy stretch the interval.
          This is a memory schedule, not a grade.
        </p>
        <button type="button" className="btn" onClick={() => void onClose()}>
          Done
        </button>
      </div>
    );
  }

  const preview = (grade: ReviewGrade) =>
    reviewCard(
      {
        ease: card.ease,
        intervalDays: card.intervalDays,
        repetitions: card.repetitions,
        dueOn: card.dueOn,
      },
      grade,
      today,
    );

  async function grade(value: ReviewGrade) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    const result = await postJson("/api/study", {
      action: "review",
      cardId: card.id,
      grade: value,
      expectedRevision: card.revision ?? 0,
    });
    if (!result.ok || !result.card) {
      setError(result.error || "The review was not saved. Please try again.");
    } else {
      setError("");
      setLog((current) => [
        ...current,
        { grade: value, dueOn: result.card!.dueOn },
      ]);
      setRevealed(false);
      setIndex((current) => current + 1);
    }
    busy.current = false;
    setPending(false);
  }

  return (
    <article className="review-card">
      <button
        className="btn-quiet"
        type="button"
        disabled={pending}
        onClick={() => void onClose()}
      >
        Close review
      </button>
      <p className="meta" aria-live="polite" aria-atomic="true">
        <span>
          Card {index + 1} of {cards.length}
        </span>
      </p>
      <h3>{card.front}</h3>
      {revealed ? <p className="review-back">{card.back}</p> : null}
      {revealed && card.sourceHref ? (
        <p>
          <Link href={card.sourceHref}>Open the lesson</Link>
        </p>
      ) : null}
      {error ? (
        <p className="banner" role="alert">
          {error}
        </p>
      ) : null}
      <p role="status">{pending ? "Saving review…" : ""}</p>
      {revealed ? (
        <div className="toolbar">
          {([0, 3, 5] as const).map((value) => (
            <button
              key={value}
              disabled={pending}
              aria-busy={pending}
              type="button"
              className="btn-quiet"
              onClick={() => void grade(value)}
            >
              {value === 0 ? "Again" : value === 3 ? "Good" : "Easy"} ·{" "}
              {duePhrase(preview(value).dueOn, today)}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" className="btn" onClick={() => setRevealed(true)}>
          Show answer
        </button>
      )}
    </article>
  );
}
