import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { TopicIndex } from "@/components/topic-index";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import "@/styles/student-learning.css";

export const metadata: Metadata = {
  title: "Respiratory therapy students",
  description:
    "Free respiratory therapy lessons, anatomy and practice. Start with the foundations, study a topic or return to reading saved in this browser.",
  alternates: { canonical: "/students" },
};

export default function StudentsPage() {
  const foundations = lessonsIn("foundations");
  const first = foundations[0];
  return (
    <div className="section wrap-wide student-entry">
      <header className="student-start">
        <div className="student-start-copy">
          <p className="kicker">For respiratory therapy students</p>
          <h1>Study respiratory care.</h1>
          <p>
            Read the lesson, examine the anatomy and work through the practice.
            Start with the foundations or choose a subject you are studying now.
          </p>
          <div className="actions">
            <Link
              className="btn"
              href={`/academy/${first.course}/${first.slug}`}
            >
              Start the first lesson
            </Link>
            <Link className="btn-quiet" href="/academy">
              Browse all lessons
            </Link>
          </div>
          <nav className="student-direct" aria-label="Open a learning tool">
            <Link href="/atlas">Anatomy atlas</Link>
            <Link href="/practice">Practice activities</Link>
            <Link href="/calculators">Calculators</Link>
          </nav>
          <nav
            className="student-labs"
            aria-label="Interactive respiratory laboratories"
          >
            <span>Try a lab</span>
            <Link href="/practice/abg">ABG interpretation</Link>
            <Link href="/practice/ventilation">Ventilation mechanics</Link>
          </nav>
        </div>
        <StudentCourseProgress
          courses={courses.map((course) => ({
            slug: course.slug,
            title: course.title,
            lessons: lessonsIn(course.slug).map(({ slug, title }) => ({
              slug,
              title,
            })),
          }))}
        />
        <section
          className="student-first-course"
          aria-labelledby="student-first-course-title"
        >
          <p className="kicker">A starting course</p>
          <h2 id="student-first-course-title">
            Foundations of respiratory care
          </h2>
          <ol>
            {foundations.map((lesson, index) => (
              <li key={lesson.slug}>
                <Link href={`/academy/${lesson.course}/${lesson.slug}`}>
                  <span aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <strong>{lesson.title}</strong>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
          <p>
            Read in order or open the lesson you need. All lessons are free.
          </p>
        </section>
      </header>
      <section className="student-subjects" aria-labelledby="student-topics">
        <header>
          <div>
            <p className="kicker">Study by subject</p>
            <h2 id="student-topics">What are you working on?</h2>
          </div>
          <p>
            Open a subject to see its lesson and related learning activities in
            a suggested order.
          </p>
        </header>
        <TopicIndex />
      </section>
      <aside className="student-reading-note">
        <p>
          <strong>Free access. Clinical review pending.</strong> No account is
          needed to read or practice. Clinical drafts show their sources and
          review status.
        </p>
        <nav aria-label="Learning availability and editorial information">
          <Link href="/editorial">Editorial standards</Link>
          <Link href="/resources#availability-title">
            About saved study work
          </Link>
        </nav>
      </aside>
    </div>
  );
}
