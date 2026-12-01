import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessons, lessonsIn } from "@/content/curriculum";
import { CourseLibrary } from "@/components/learning/course-library";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import "@/styles/student-learning.css";

export const metadata: Metadata = {
  title: "Courses and lessons",
  description:
    "Browse free respiratory-care courses and individual lessons, with related anatomy, calculations and practice.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/academy" },
};

export default function AcademyPage() {
  const firstLesson = lessonsIn("foundations")[0];
  return (
    <section className="section wrap-wide student-academy">
      <header className="student-library-heading">
        <div>
          <p className="kicker">Free respiratory education</p>
          <h1>Courses and lessons</h1>
          <p>
            Read a course in order, or find the lesson for the subject you need.
            Use the links within a lesson to explore related learning
            activities.
          </p>
        </div>
        <dl className="student-library-counts">
          <div>
            <dt>Courses</dt>
            <dd>{courses.length}</dd>
          </div>
          <div>
            <dt>Lessons</dt>
            <dd>{lessons.length}</dd>
          </div>
        </dl>
      </header>
      <div className="student-library-start">
        <div>
          <strong>New to respiratory care?</strong>
          <p>
            Begin with{" "}
            <Link href={`/academy/${firstLesson.course}/${firstLesson.slug}`}>
              {firstLesson.title}
            </Link>
            .
          </p>
        </div>
        <Link
          className="btn"
          href={`/academy/${firstLesson.course}/${firstLesson.slug}`}
        >
          Start the first lesson
        </Link>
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
      <nav className="student-library-footer" aria-label="Other ways to study">
        <Link href="/topics">Study by topic</Link>
        <Link href="/practice">Find a practice activity</Link>
        <Link href="/atlas">Open the anatomy atlas</Link>
      </nav>
    </section>
  );
}
