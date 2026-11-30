import type { Metadata } from "next";
import Link from "next/link";
import { lessonsIn } from "@/content/curriculum";
import { TopicIndex } from "@/components/topic-index";

export const metadata: Metadata = {
  title: "Respiratory therapy students",
  description:
    "Connect respiratory lessons, anatomy, calculations and practice in a focused study sequence. Essential learning is free.",
  alternates: { canonical: "/students" },
};
export default function StudentsPage() {
  const foundations = lessonsIn("foundations");
  return (
    <div className="section wrap-wide editorial-page">
      <header className="editorial-heading">
        <h1>Build clinical understanding.</h1>
        <p>
          Pick a topic. Read the lesson, explore the concept, then test your
          reasoning. Each step leads to the next.
        </p>
      </header>
      <p className="path-review">
        Free educational drafts · Qualified clinical review pending. No account
        is needed to read or practice.
      </p>
      <section className="home-topics" aria-labelledby="student-topics">
        <div>
          <h2 id="student-topics">Choose a study sequence</h2>
          <p>Related resources, in one place. Start where you are.</p>
        </div>
        <TopicIndex />
      </section>
      <section className="learning-feature" aria-labelledby="foundation-title">
        <div>
          <h2 id="foundation-title">New to respiratory care?</h2>
          <p>Start with the foundations, then move into a topic sequence.</p>
          <Link
            className="btn"
            href={`/academy/${foundations[0].course}/${foundations[0].slug}`}
          >
            Start lesson 1
          </Link>
        </div>
        <ol>
          {foundations.map((lesson, index) => (
            <li key={lesson.slug}>
              <Link href={`/academy/${lesson.course}/${lesson.slug}`}>
                <span className="lesson-number">{index + 1}</span>
                <span>{lesson.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <nav className="topic-related" aria-label="Learning tools">
        <h2>Choose a tool directly</h2>
        <Link href="/academy">All courses & lessons</Link>
        <Link href="/atlas">Anatomy atlas</Link>
        <Link href="/board-prep">Practice questions</Link>
        <Link href="/calculators">Calculators</Link>
        <Link href="/study">Saved study work</Link>
      </nav>
      <p className="path-footnote">
        <Link href="/resources">
          What works today and what needs an account
        </Link>{" "}
        · <Link href="/pricing">Free access & optional Student Plus</Link>
      </p>
    </div>
  );
}
