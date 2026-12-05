import type { Metadata } from "next";
import Link from "next/link";
import { HubHeading } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { publicPracticeForms, publicQuestions } from "@/content/questions";
import { hasDailyPractice } from "@/lib/daily-practice";
import { practiceTopics } from "@/lib/practice-topics";
import { dailyPracticeHref } from "@/lib/site-navigation";
import styles from "./board-prep.module.css";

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
  const starter = topics
    .find((topic) => topic.slug === "airway")
    ?.questions.find((question) => question.difficulty === "basic");
  const daily = hasDailyPractice(questions);
  const starterHref = daily
    ? dailyPracticeHref
    : starter && `/board-prep/questions/${starter.id}`;
  return (
    <section className={`section wrap-wide study-hub ${styles.hub}`}>
      <HubHeading title="Practice questions">
        Check one answer, work through a short set, or practice a topic.
      </HubHeading>
      {starterHref && (
        <section className={styles.starter} aria-labelledby="practice-starter">
          <div>
            <h2 id="practice-starter">
              {daily ? "Daily practice" : "Try one question"}
            </h2>
            <p>Check your answer right away and see what to study next.</p>
          </div>
          <Link className="btn" href={starterHref}>
            {daily ? "Try today’s question" : "Start airway question"}{" "}
            <Icon name="arrow" size={17} />
          </Link>
        </section>
      )}
      <p className={styles.notice}>
        Clinical review is pending. These original Lung Learn questions are for
        study and do not represent complete examination coverage.
      </p>
      <div className={styles.directory}>
        {practiceForms.length > 0 && (
          <section aria-labelledby="practice-sets">
            <h2 id="practice-sets">Choose a practice set</h2>
            <p>Check your reasoning after the set.</p>
            <ul className="rows">
              {practiceForms.map((form) => (
                <li key={form.id}>
                  <Link href={`/board-prep/forms/${form.id}`}>
                    <span className="row-title">{form.title}</span>
                    <span className="row-meta">
                      {form.minutes} minutes with the optional timer
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section aria-labelledby="practice-topics">
          <h2 id="practice-topics">Practice one topic</h2>
          <p>Topic practice is untimed by default.</p>
          <ul className={styles.topics} role="list">
            {topics.map((topic) => (
              <li key={topic.slug}>
                <Link
                  className={styles.topicLink}
                  href={`/board-prep/topics/${topic.slug}`}
                >
                  <strong>{topic.title}</strong>
                  <span>
                    {topic.questions.length}{" "}
                    {topic.questions.length === 1 ? "question" : "questions"}
                  </span>
                  <Icon name="arrow" size={16} />
                </Link>
                <details>
                  <summary>Preview questions</summary>
                  <ul className="rows notes">
                    {topic.questions.map((question) => (
                      <li key={question.id}>
                        <Link href={`/board-prep/questions/${question.id}`}>
                          <span className="row-title">{question.stem}</span>
                          <span className="row-meta">
                            {question.difficulty}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </section>
      </div>
      {examInformation.length ? (
        <section className={styles.examInformation}>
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
      <p className={styles.source}>
        Public source:{" "}
        <a href="https://www.nbrc.org/rt/">
          NBRC respiratory therapy examinations
        </a>
        .
      </p>
    </section>
  );
}
