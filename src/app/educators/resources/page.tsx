import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { isPubliclyReadable } from "@/lib/editorial";
import { PrintOutlines } from "./print-outlines";
import styles from "../educators.module.css";

export const metadata: Metadata = {
  title: "Teaching outlines",
  description:
    "Browse and print free respiratory care lesson objectives, organized by course.",
  robots: { index: false, follow: true },
};

export default function TeachingResourcesPage() {
  const outlines = courses
    .map((course) => ({
      ...course,
      lessons: lessonsIn(course.slug).filter((lesson) =>
        isPubliclyReadable(lesson.editorial.status),
      ),
    }))
    .filter((course) => course.lessons.length > 0);

  return (
    <div className={`section wrap-wide audience-hub ${styles.outlines}`}>
      <header className={`audience-hero ${styles.printHero}`}>
        <div>
          <h1 className={styles.printHeading}>Teaching outlines</h1>
          <p>
            Review lesson objectives by course, then open a lesson to find its
            activities and sources.
          </p>
        </div>
        {outlines.length > 0 && (
          <section
            className="audience-feature no-print"
            aria-labelledby="print-outlines-title"
          >
            <h2 id="print-outlines-title">Print for class planning</h2>
            <p>Print all outlines or save them as a PDF using your browser.</p>
            <PrintOutlines />
          </section>
        )}
      </header>
      {outlines.length > 0 ? (
        <nav className="audience-jump no-print" aria-label="Jump to a course">
          {outlines.map((course) => (
            <a key={course.slug} href={`#${course.slug}`}>
              {course.title}
            </a>
          ))}
        </nav>
      ) : (
        <p className={styles.reviewNote}>
          Teaching outlines are unavailable.{" "}
          <Link href="/educators">Return to educator resources</Link>.
        </p>
      )}
      <p className={`${styles.reviewNote} ${styles.printNote}`}>
        Lung Learn’s clinical teaching material is awaiting qualified review.
        Use these outlines as a supplement to your program’s curriculum and
        consult the original sources before teaching.
      </p>
      {outlines.map((course) => (
        <section
          className={`audience-section ${styles.outlineCourse}`}
          aria-labelledby={course.slug}
          key={course.slug}
        >
          <h2 id={course.slug} className={styles.anchor} tabIndex={-1}>
            {course.title}
          </h2>
          {course.lessons.map((lesson) => (
            <article className={styles.outline} key={lesson.slug}>
              <div>
                <h3>
                  <Link href={`/academy/${lesson.course}/${lesson.slug}`}>
                    {lesson.title}
                  </Link>
                </h3>
                <p className={styles.outlineMeta}>
                  {lesson.minutes} min · {lesson.level}
                </p>
              </div>
              <ul>
                {lesson.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
