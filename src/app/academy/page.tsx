import type { Metadata } from "next";
import { courses, lessonsIn } from "@/content/curriculum";
import { CourseLibrary } from "@/components/learning/course-library";

export const metadata: Metadata = {
  title: "Course library",
  robots: { index: false, follow: true },
};

export default function AcademyPage() {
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
