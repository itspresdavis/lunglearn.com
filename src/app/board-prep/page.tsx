import type { Metadata } from "next";
import Link from "next/link";
import { publicPracticeForms, publicQuestions } from "@/content/questions";
import { practiceTopics } from "@/lib/practice-topics";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Respiratory therapy examination practice",
  description:
    "Free original respiratory therapy practice questions with answer explanations. Educational drafts, not an NBRC product or a score prediction.",
};

export default function BoardPage() {
  const topics = practiceTopics();
  const questions = publicQuestions();
  const practiceForms = publicPracticeForms();
  const examInformation = questions.filter(
    (question) => question.topic === "Credential",
  );
  return (
    <section className="section wrap">
      <h1>Practice questions</h1>
      <p className="lede">
        Try a short set or practice one topic. After you answer, review the
        reasoning and sources.
      </p>
      <p className="muted">
        {questions.length} original questions · {practiceForms.length} short
        practice sets
      </p>
      <aside className="editorial-note">
        Clinical review is pending. These are original Lung Learn questions for
        study. The sets do not represent complete examination coverage.
      </aside>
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
      <h2>Practice one topic</h2>
      <p>Topic practice is untimed by default.</p>
      {topics.map((topic) => (
        <section key={topic.slug}>
          <h3>
            <Link href={`/board-prep/topics/${topic.slug}`}>
              {topic.title} · {topic.questions.length}{" "}
              {topic.questions.length === 1 ? "question" : "questions"}
            </Link>
          </h3>
          <details>
            <summary>Preview questions</summary>
            <ul className="rows notes">
              {topic.questions.map((question) => (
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
          </details>
        </section>
      ))}
      {examInformation.length ? (
        <section>
          <h2>Examination information questions</h2>
          <p>
            <Link href="/board-prep/2027">
              Read the January 2027 RT exam guide
            </Link>
          </p>
          <p>
            Review the credentialing rules and exam format for your test date.
          </p>
          <ul className="rows notes">
            {examInformation.map((question) => (
              <li key={question.id}>
                <Link href={`/board-prep/questions/${question.id}`}>
                  {question.stem}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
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
