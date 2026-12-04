import type { Metadata } from "next";
import Link from "next/link";
import { TopicIndex } from "@/components/topic-index";
import { Icon } from "@/components/ui/icon";
import "@/styles/study-courses.css";
import "@/styles/topic-workspace.css";

export const metadata: Metadata = {
  title: "Study by topic",
  alternates: { canonical: "/topics" },
  description:
    "Study respiratory anatomy, ventilation, oxygenation, and blood gases through lessons and practice.",
  robots: { index: false, follow: true },
};

export default function TopicsPage() {
  return (
    <section className="section wrap-wide study-topics">
      <header className="study-topic-intro">
        <h1>Study by topic</h1>
        <p>
          Choose what you want to understand. Each topic links a short sequence
          of lessons and activities.
        </p>
        <p className="study-topic-review">
          <Icon name="info" size={17} />
          Educational drafts · Clinical review pending
        </p>
      </header>
      <TopicIndex showSteps />
      <nav className="study-catalog-footer" aria-label="Other ways to study">
        <Link href="/academy#foundations">
          Foundations course <Icon name="arrow" size={17} />
        </Link>
        <Link href="/patients">
          Patient and family guides <Icon name="arrow" size={17} />
        </Link>
      </nav>
    </section>
  );
}
