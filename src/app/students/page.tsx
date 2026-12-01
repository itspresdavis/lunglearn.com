import type { Metadata } from "next";
import Link from "next/link";
import { lessonsIn } from "@/content/curriculum";
import { TopicIndex } from "@/components/topic-index";

export const metadata: Metadata = {
  title: "Respiratory therapy students",
  description:
    "Connect respiratory lessons, anatomy, calculations and practice in a focused study sequence. All learning resources are free.",
  alternates: { canonical: "/students" },
};
export default function StudentsPage() {
  const foundations = lessonsIn("foundations");
  return (
    <div className="section wrap-wide editorial-page">
      <header className="editorial-heading">
        <h1>Learn respiratory care.</h1>
        <p>
          Study the physiology, examine the anatomy, and practice applying what
          you learn. All lessons and learning activities are free.
        </p>
        <div className="actions">
          <Link className="btn" href="/practice">
            Choose a practice activity
          </Link>
          <Link className="btn-quiet" href="/atlas">
            Open anatomy atlas
          </Link>
        </div>
      </header>
      <p className="path-review">
        Free educational drafts · Qualified clinical review pending. No account
        is needed to read or practice.
      </p>
      <section className="home-topics" aria-labelledby="student-topics">
        <div>
          <h2 id="student-topics">Study by topic</h2>
          <p>Find the lesson, anatomy and practice for the subject you need.</p>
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
        <h2>Lessons and learning tools</h2>
        <Link href="/academy">All courses & lessons</Link>
        <Link href="/atlas?mode=guided&tour=airway">Guided airway anatomy</Link>
        <Link href="/practice/abg">ABG laboratory</Link>
        <Link href="/practice/ventilation">
          Ventilation mechanics laboratory
        </Link>
        <Link href="/practice">All practice activities</Link>
        <Link href="/calculators">Calculators</Link>
        <Link href="/resources#availability-title">About saved study work</Link>
      </nav>
      <p className="path-footnote">
        <Link href="/resources">
          What works today and what needs an account
        </Link>{" "}
        · <Link href="/pricing">Free access for everyone</Link>
      </p>
    </div>
  );
}
