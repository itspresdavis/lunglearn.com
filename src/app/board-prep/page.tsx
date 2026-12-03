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
        <h2 id="exam-guide-heading">The January 2027 RT examination</h2>
        <p>
          Learn how the NBRC describes the examination and its content outline.
          Our short practice sets do not cover the whole blueprint.
        </p>
        <p>
          <Link href="/board-prep/2027">Explore the 2027 exam guide</Link>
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
      <p>
        <Link href="/simulator">
          Explore ventilator waveforms in the simulator
        </Link>
      </p>
      <h2>Practice one topic</h2>
      <p>
        Use the questions available for one subject. These small exercises are
        untimed by default and do not represent complete examination coverage.
      </p>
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
            These questions cover credentialing and exam format. They are
            separate from the respiratory-topic exercises above; historical
            questions state the dates they describe.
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
