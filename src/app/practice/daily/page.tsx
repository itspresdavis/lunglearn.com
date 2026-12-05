import type { Metadata } from "next";
import Link from "next/link";
import { QuestionPractice } from "@/components/practice/exam-runner";
import { EditorialNote } from "@/components/prose";
import { dailyPracticeQuestion } from "@/lib/daily-practice";
import { practiceFollowUp } from "@/lib/practice-follow-up";
import { dailyPracticeHref } from "@/lib/site-navigation";
import { siteShareImage } from "@/lib/site-social";
import styles from "../../board-prep/board-prep.module.css";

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
        <QuestionPractice
          key={item.id}
          item={item}
          followUp={practiceFollowUp(item.id)}
        />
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
