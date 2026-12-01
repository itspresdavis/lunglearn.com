import type { Metadata } from "next";
import Link from "next/link";
import { practiceForms, questions } from "@/content/questions";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Respiratory therapy examination practice",
  description:
    "Original practice questions aligned with public NBRC examination descriptions. Not an NBRC product and not a score prediction.",
};

export default function BoardPage() {
  const topics = [...new Set(questions.map((question) => question.topic))];
  return (
    <section className="section wrap">
      <p className="kicker">Practice</p>
      <h1>Practice questions</h1>
      <p className="lede">
        Practice core concepts, understand each answer, and find the lesson
        behind the question.
      </p>
      <p className="muted">
        {questions.length} original questions · {practiceForms.length} short
        practice sets
      </p>
      <aside className="editorial-note">
        These educational drafts await clinical review. Practice sets are not
        full-length examinations or a prediction of your board score. Lung Learn
        is not affiliated with the NBRC.
      </aside>
      <section aria-labelledby="exam-guide-heading">
        <h2 id="exam-guide-heading">Understand the January 2027 RT exam</h2>
        <p>
          The NBRC specifies 100 scored breadth-of-knowledge items and 60 scored
          clinical-judgment items, with 25 additional unscored pretest items.
          These small practice sets are not a full-length or validated exam
          simulation.
        </p>
        <p>
          <Link href="/board-prep/2027">
            Read the official exam structure and study coverage guide
          </Link>
        </p>
      </section>
      <h2>Choose a practice set</h2>
      <ul className="rows">
        {practiceForms.map((form) => (
          <li key={form.id}>
            <Link href={`/board-prep/forms/${form.id}`}>
              <span className="row-title">{form.title}</span>
              <span className="row-meta">
                {form.access} · {form.minutes} minutes
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <h2>Topics</h2>
      {topics.map((topic) => (
        <section key={topic}>
          <h3>{topic}</h3>
          <ul className="rows notes">
            {questions
              .filter((question) => question.topic === topic)
              .map((question) => (
                <li key={question.id}>
                  <Link href={`/board-prep/questions/${question.id}`}>
                    <span className="row-title">{question.stem}</span>
                    <span className="row-meta">
                      {question.difficulty} · {question.access}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p>
        Public source:{" "}
        <a href="https://www.nbrc.org/rt/">
          NBRC respiratory therapy examinations
        </a>
        .
      </p>
    </section>
  );
}
