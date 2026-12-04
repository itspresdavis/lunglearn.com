import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { CourseLibrary } from "@/components/learning/course-library";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import { Icon } from "@/components/ui/icon";
import "@/styles/student-learning.css";
import "@/styles/study-courses.css";

export const metadata: Metadata = {
  title: "Courses and lessons",
  description:
    "Browse free respiratory-care courses and individual lessons, with related anatomy, calculations and practice.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/academy" },
};

export default function AcademyPage() {
  const firstLesson = lessonsIn("foundations")[0];
  const catalog = courses.map((course) => ({
    ...course,
    lessons: lessonsIn(course.slug).map(({ slug, title, minutes }) => ({
      slug,
      title,
      minutes,
    })),
  }));

  return (
    <section className="section wrap-wide student-academy study-catalog">
      <CourseLibrary
        courses={catalog}
        featured={
          <Link
            className="study-catalog-feature"
            href={`/academy/${firstLesson.course}/${firstLesson.slug}`}
          >
            <span className="study-catalog-feature-icon">
              <Icon name="book" size={21} />
            </span>
            <span>
              <span className="study-catalog-feature-label">
                New to respiratory care? Start here
              </span>
              <strong>{firstLesson.title}</strong>
              <span>{firstLesson.minutes} min lesson</span>
            </span>
            <Icon name="arrow" size={21} />
          </Link>
        }
      >
        <StudentCourseProgress courses={catalog} />
      </CourseLibrary>
      <nav className="study-catalog-footer" aria-label="Other ways to study">
        <Link href="/topics">
          Study by topic <Icon name="arrow" size={17} />
        </Link>
        <Link href="/practice">
          Find a practice activity <Icon name="arrow" size={17} />
        </Link>
        <Link href="/atlas">
          Open the anatomy atlas <Icon name="arrow" size={17} />
        </Link>
      </nav>
    </section>
  );
}
