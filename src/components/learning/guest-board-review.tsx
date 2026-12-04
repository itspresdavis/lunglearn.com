"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { GuestLearningControls, useGuestLearning } from "./guest-learning";

export type BoardReviewQuestion = {
  id: string;
  topic: string;
  stem: string;
  lesson?: { href: string; title: string };
};

function QuestionList({ questions }: { questions: BoardReviewQuestion[] }) {
  return (
    <ul className="learning-desk-review-list" role="list">
      {questions.map(({ id, topic, stem, lesson }) => (
        <li key={id}>
          <h3>{topic}</h3>
          <p id={`review-question-${id}`}>{stem}</p>
          <div className="learning-desk-review-actions">
            <Link
              className="btn-quiet"
              href={`/board-prep/questions/${id}`}
              aria-describedby={`review-question-${id}`}
            >
              Retry question
            </Link>
            {lesson && <Link href={lesson.href}>{lesson.title}</Link>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function GuestBoardReview({
  questions,
  showSaving = false,
}: {
  questions: BoardReviewQuestion[];
  showSaving?: boolean;
}) {
  const guest = useGuestLearning();
  const heading = useRef<HTMLHeadingElement>(null);
  const enabled = guest?.enabled;
  useEffect(() => {
    // A direct hash visit reaches the page before browser saving has loaded.
    if (!enabled || window.location.hash !== "#learning-desk-review") return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView();
  }, [enabled]);
  if (!guest) return null;
  const catalog = new Map(questions.map((question) => [question.id, question]));
  const saved = [...new Set(guest.data?.boardReviewIds)]
    .map((id) => catalog.get(id))
    .filter((question) => question !== undefined);

  return (
    <>
      {guest.enabled && (
        <section
          className="study-hub-panel learning-desk-history learning-desk-review"
          aria-labelledby="learning-desk-review"
        >
          <h2 id="learning-desk-review" tabIndex={-1} ref={heading}>
            Questions to revisit
          </h2>
          {saved.length ? (
            <>
              <p>
                A correct answer removes the question from this browser’s list.
              </p>
              <QuestionList questions={saved.slice(0, 3)} />
              {saved.length > 3 && (
                <details className="learning-desk-settings">
                  <summary>Show {saved.length - 3} more</summary>
                  <QuestionList questions={saved.slice(3)} />
                </details>
              )}
            </>
          ) : (
            <p>
              No questions to revisit. Misses from one-question board practice
              will appear here.
            </p>
          )}
        </section>
      )}
      {showSaving && (
        <section
          className="study-hub-panel learning-desk-storage"
          aria-labelledby="local-learning-title"
        >
          <h2 id="local-learning-title" tabIndex={-1}>
            Browser saving
          </h2>
          <details className="learning-desk-settings">
            <summary>Manage browser saving</summary>
            <GuestLearningControls compact />
          </details>
        </section>
      )}
    </>
  );
}
