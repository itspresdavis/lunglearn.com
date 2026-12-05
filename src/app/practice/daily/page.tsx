import type { Metadata } from "next";
import Link from "next/link";
import { QuestionPractice } from "@/components/practice/exam-runner";
import { EditorialNote, References } from "@/components/prose";
import { dailyPracticeQuestion } from "@/lib/daily-practice";
import { practiceFollowUp } from "@/lib/practice-follow-up";
import { dailyPracticeHref } from "@/lib/site-navigation";
import { siteShareImage } from "@/lib/site-social";
import styles from "../../board-prep/board-prep.module.css";
import dailyStyles from "./daily-practice.module.css";

const title = "Daily practice";
const description =
  "Try one original respiratory care question each day for free.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: dailyPracticeHref },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    title: `${title} · Lung Learn`,
    description,
    siteName: "Lung Learn",
    url: dailyPracticeHref,
    images: [siteShareImage],
  },
};

// Resolve the UTC day on the server for each visit, without caching a date at build time.
export const dynamic = "force-dynamic";

export default function DailyPracticePage() {
  const item = dailyPracticeQuestion(new Date());

  return (
    <article className={`section wrap ${styles.questionPage}`}>
      <header className={styles.questionHeader}>
        <h1>Daily practice</h1>
        {item && <EditorialNote editorial={item.editorial} compact />}
      </header>
      {item ? (
        <>
          <div className={dailyStyles.interactive}>
            <QuestionPractice
              key={item.id}
              item={item}
              followUp={practiceFollowUp(item.id)}
            />
          </div>
          <noscript>
            <section
              className={dailyStyles.selfCheck}
              aria-labelledby="daily-self-check"
            >
              <h2 id="daily-self-check">{item.stem}</h2>
              <p>Choose an answer, then reveal the explanation.</p>
              <ol className={dailyStyles.choices}>
                {item.choices.map((choice) => (
                  <li key={choice}>{choice}</li>
                ))}
              </ol>
              <details className={dailyStyles.answer}>
                <summary>Reveal answer and reasoning</summary>
                <h3>Correct answer</h3>
                <p>{item.choices[item.answer]}</p>
                <h3>Why this answer fits</h3>
                <p>{item.explanation}</p>
                <References
                  references={item.references}
                  id="daily-self-check-references"
                  headingAs="h3"
                />
              </details>
            </section>
          </noscript>
        </>
      ) : (
        <p>Today’s question is unavailable.</p>
      )}
      <div className="actions">
        <Link className="btn-quiet" href="/board-prep">
          Browse the question library
        </Link>
      </div>
    </article>
  );
}
