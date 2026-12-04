import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { TopicIndex } from "@/components/topic-index";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import { Icon } from "@/components/ui/icon";
import "@/styles/student-learning.css";

export const metadata: Metadata = {
  title: "Respiratory therapy students",
  description:
    "Free respiratory therapy lessons, anatomy and practice. Start with the foundations, study a topic or return to reading saved in this browser.",
  alternates: { canonical: "/students" },
};

const studyTools = [
  { href: "/atlas", title: "Anatomy atlas", icon: "lungs" },
  { href: "/practice/abg/quick", title: "ABG practice", icon: "pulse" },
  { href: "/practice/ventilation", title: "Ventilation lab", icon: "layers" },
  { href: "/practice", title: "All practice activities", icon: "practice" },
  { href: "/calculators", title: "Calculators", icon: "calculator" },
] as const;

export default function StudentsPage() {
  const foundations = lessonsIn("foundations");
  return (
    <div className="section wrap-wide student-entry">
      <header className="student-intro">
        <h1>Respiratory therapy student library</h1>
        <p>
          Start with the foundations or choose the subject you’re studying
          today.
        </p>
        <Link href="/academy">Browse all lessons</Link>
      </header>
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
      <div className="student-start">
        <section
          className="student-first-course"
          aria-labelledby="student-first-course-title"
        >
          <h2 id="student-first-course-title">
            Foundations of respiratory care
          </h2>
          <ol role="list">
            {foundations.map((lesson) => (
              <li key={lesson.slug}>
                <Link href={`/academy/${lesson.course}/${lesson.slug}`}>
                  <strong>{lesson.title}</strong>
                  <Icon name="arrow" size={17} />
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section
          className="student-study-tools"
          aria-labelledby="student-tools-title"
        >
          <h2 id="student-tools-title">Study tools</h2>
          <ul role="list">
            {studyTools.map((tool) => (
              <li key={tool.href}>
                <Link href={tool.href}>
                  <Icon name={tool.icon} size={19} />
                  {tool.title}
                  <Icon name="arrow" size={17} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="student-subjects" aria-labelledby="student-topics">
        <h2 id="student-topics">Study by topic</h2>
        <TopicIndex />
      </section>
      <aside className="student-reading-note">
        <p>Free to use without an account. Clinical review pending.</p>
        <nav aria-label="Learning availability and editorial information">
          <Link href="/editorial">Editorial standards</Link>
          <Link href="/learn">My learning</Link>
        </nav>
      </aside>
    </div>
  );
}
