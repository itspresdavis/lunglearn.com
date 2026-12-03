import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { CourseLibrary } from "@/components/learning/course-library";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import { Icon } from "@/components/ui/icon";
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
    <section className="section wrap-wide audience-hub student-academy">
      <CourseLibrary
        heading={
          <>
            <h1>Courses and lessons</h1>
            <p>
              Follow a course in order or find a lesson for the subject you
              need.
            </p>
            <p className="student-library-count">
              {courses.length} courses · All lessons are free
            </p>
          </>
        }
        feature={
          <section
            className="audience-feature student-study-panel"
            aria-labelledby="library-start-title"
          >
            <h2 id="library-start-title">
              {firstLesson
                ? "Start with the foundations"
                : "Your course progress"}
            </h2>
            {firstLesson && (
              <>
                <p>Begin with {firstLesson.title}.</p>
                <Link
                  className="btn"
                  href={`/academy/${firstLesson.course}/${firstLesson.slug}`}
                >
                  Start the first lesson <Icon name="arrow" size={18} />
                </Link>
              </>
            )}
            <StudentCourseProgress
              headingAs="h3"
              courses={courses.map((course) => ({
                slug: course.slug,
                title: course.title,
                lessons: lessonsIn(course.slug).map(({ slug, title }) => ({
                  slug,
                  title,
                })),
              }))}
            />
          </section>
        }
        courses={courses.map((course) => ({
          ...course,
          lessons: lessonsIn(course.slug).map(({ slug, title, minutes }) => ({
            slug,
            title,
            minutes,
          })),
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
