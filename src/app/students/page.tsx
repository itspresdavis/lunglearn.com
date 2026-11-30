import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { CourseCard } from "@/components/learning/course-card";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Respiratory therapy students",
  description:
    "A focused learning library for respiratory therapy: courses, anatomy, practice questions, and educational calculators.",
  alternates: { canonical: "/students" },
};
export default function StudentsPage() {
  const foundations = lessonsIn("foundations");
  return (
    <div className="dashboard section wrap-wide">
      <header className="page-heading">
        <h1>Make your next study session count.</h1>
        <p>
          Build your understanding of respiratory care, one concept at a time.
        </p>
      </header>
      <p className="start-here-inline">
        Not sure where to begin?{" "}
        <Link href="/resources">
          See what each tool does and what you can use today.
        </Link>
      </p>
      <section className="learning-feature" aria-labelledby="foundation-title">
        <div>
          <h2 id="foundation-title">Start with the foundations</h2>
          <p>
            A clear path through respiratory anatomy, physiology, and clinical
            reasoning.
          </p>
          <Link
            className="btn"
            href={`/academy/${foundations[0].course}/${foundations[0].slug}`}
          >
            Start lesson 1
            <Icon name="arrow" size={17} />
          </Link>
        </div>
        <ol>
          {foundations.map((lesson, index) => (
            <li key={lesson.slug}>
              <Link href={`/academy/${lesson.course}/${lesson.slug}`}>
                <span className="lesson-number">{index + 1}</span>
                <span>{lesson.title}</span>
                <Icon name="chevron" size={16} />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="focus-title">
        <div className="section-heading">
          <h2 id="focus-title">Choose your focus</h2>
          <Link href="/academy">
            View course library
            <Icon name="arrow" size={17} />
          </Link>
        </div>
        <div className="course-grid">
          {courses.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
        <p className="review-caption">
          <Icon name="info" size={14} />
          Draft learning material · Pending clinical review
        </p>
      </section>
      <p className="review-caption">
        Courses and basic study tools are free.{" "}
        <Link href="/pricing">Optional Student Plus: $45/year</Link>
      </p>
      <section aria-labelledby="practice-title">
        <div className="section-heading">
          <h2 id="practice-title">Put knowledge into practice</h2>
        </div>
        <div className="practice-overview">
          <div className="practice-links">
            <Link href="/board-prep">
              <Icon name="practice" size={27} />
              <div>
                <h3>Practice questions</h3>
                <p>Test your understanding, then learn from the explanation.</p>
              </div>
              <Icon name="arrow" />
            </Link>
            <Link href="/calculators">
              <Icon name="calculator" size={27} />
              <div>
                <h3>Respiratory calculators</h3>
                <p>Work through the formulas, units, and limitations.</p>
              </div>
              <Icon name="arrow" />
            </Link>
          </div>
          <Link className="atlas-callout" href="/atlas">
            <Icon name="lungs" size={70} />
            <div>
              <h3>Explore the thorax</h3>
              <p>74 named structures</p>
              <span>
                Open anatomy atlas
                <Icon name="arrow" size={17} />
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
