import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { CourseLibrary } from "@/components/learning/course-library";

export const metadata: Metadata = {
  title: "Course library",
  robots: { index: false, follow: true },
};

export default function AcademyPage() {
  const firstLesson = lessonsIn("foundations")[0];
  return (
    <section className="section wrap">
      <header className="page-heading">
        <p className="kicker">Your learning path</p>
        <h1>Course library</h1>
        <p>
          Build a foundation, connect the concepts, and check your
          understanding.
        </p>
      </header>
      <section className="course-start" aria-labelledby="course-start-title">
        <div>
          <h2 id="course-start-title">New to respiratory care?</h2>
          <p>
            Begin with {firstLesson.title.toLowerCase()}, then follow the
            lessons in order. No account needed.
          </p>
        </div>
        <Link
          className="btn"
          href={`/academy/${firstLesson.course}/${firstLesson.slug}`}
        >
          Start lesson 1 →
        </Link>
      </section>

      <CourseLibrary
        courses={courses.map((course) => ({
          ...course,
          lessons: lessonsIn(course.slug).map(
            ({ slug, title, minutes, access }) => ({
              slug,
              title,
              minutes,
              access,
            }),
          ),
        }))}
      />
    </section>
  );
}
