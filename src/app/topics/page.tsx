import type { Metadata } from "next";
import Link from "next/link";
import { TopicIndex } from "@/components/topic-index";
import { Icon } from "@/components/ui/icon";
import "@/styles/study-courses.css";

export const metadata: Metadata = {
  title: "Study by topic",
  alternates: { canonical: "/topics" },
  description:
    "Follow a connected sequence through existing respiratory lessons, anatomy, calculations and practice.",
  robots: { index: false, follow: true },
};

export default function TopicsPage() {
  return (
    <section className="section wrap-wide study-topics">
      <header className="study-topic-intro">
        <h1>Study by topic</h1>
        <p>Choose a subject to study across lessons, anatomy, and practice.</p>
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
