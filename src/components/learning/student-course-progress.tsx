"use client";

import Link from "next/link";
import { useId } from "react";
import {
  GuestLearningControls,
  useGuestLearning,
} from "@/components/learning/guest-learning";
import type { GuestLesson } from "@/lib/guest-learning";

export type StudentCourseSummary = {
  slug: string;
  title: string;
  lessons: { slug: string; title: string }[];
};

/** Project only recognized reading history; unknown or repeated IDs add no credit. */
export function studentCourseProgress(
  courses: StudentCourseSummary[],
  saved: readonly GuestLesson[],
) {
  const known = new Map(
    courses.flatMap((course) =>
      course.lessons.map(
        (lesson) =>
          [`${course.slug}/${lesson.slug}`, { course, lesson }] as const,
      ),
    ),
  );
  const recognized = saved.filter((entry) =>
    known.has(`${entry.course}/${entry.slug}`),
  );
  const completed = new Set(
    recognized
      .filter((entry) => entry.completed)
      .map((entry) => `${entry.course}/${entry.slug}`),
  );
  const recent = recognized[0];
  const current = recent
    ? known.get(`${recent.course}/${recent.slug}`)
    : undefined;
  const currentIndex = current?.course.lessons.findIndex(
    (lesson) => lesson.slug === current.lesson.slug,
  );
  const isUnfinished = (lesson: StudentCourseSummary["lessons"][number]) =>
    current && !completed.has(`${current.course.slug}/${lesson.slug}`);
  const next = current?.course.lessons
    .slice((currentIndex ?? -1) + 1)
    .find(isUnfinished);
  const earlier = current?.course.lessons.find(isUnfinished);
  const destination = current
    ? completed.has(`${current.course.slug}/${current.lesson.slug}`)
      ? next
        ? { course: current.course, lesson: next, action: "Next lesson" }
        : earlier
          ? {
              course: current.course,
              lesson: earlier,
              action: "Continue course",
            }
          : { ...current, action: "Revisit lesson" }
      : { ...current, action: "Continue reading" }
    : undefined;
  const touched = new Set(recognized.map((entry) => entry.course));
  return {
    destination,
    courses: courses
      .filter((course) => touched.has(course.slug))
      .map((course) => ({
        ...course,
        completed: course.lessons.filter((lesson) =>
          completed.has(`${course.slug}/${lesson.slug}`),
        ).length,
      })),
  };
}

export function StudentCourseProgress({
  courses,
}: {
  courses: StudentCourseSummary[];
}) {
  const guest = useGuestLearning();
  const id = useId();
  if (!guest) return null;
  const progress = studentCourseProgress(courses, guest.data?.lessons ?? []);
  if (!guest.enabled || !guest.data || !progress.destination) {
    return (
      <details className="student-browser-saving">
        <summary>
          {guest.enabled
            ? "Browser saving and privacy"
            : guest.status === "unavailable"
              ? "About browser saving"
              : "Save your place on this device"}
        </summary>
        <GuestLearningControls compact />
      </details>
    );
  }
  return (
    <section
      className="student-course-progress"
      aria-labelledby={`${id}-title`}
    >
      <div className="student-progress-next">
        <p className="kicker">Saved in this browser</p>
        <h2 id={`${id}-title`}>
          {progress.destination ? "Continue studying" : "Your reading history"}
        </h2>
        {progress.destination ? (
          <>
            <p>{progress.destination.course.title}</p>
            <Link
              className="student-progress-link"
              href={`/academy/${progress.destination.course.slug}/${progress.destination.lesson.slug}`}
            >
              <span>{progress.destination.action}</span>
              <strong>{progress.destination.lesson.title}</strong>
            </Link>
          </>
        ) : (
          <p>
            Open a lesson to save a starting point here. No lessons have been
            marked complete yet.
          </p>
        )}
      </div>
      {progress.courses.length > 0 && (
        <div className="student-progress-counts">
          <ul>
            {progress.courses.map((course) => (
              <li key={course.slug}>
                <div>
                  <Link href={`/academy#${course.slug}`}>{course.title}</Link>
                  <span>
                    {course.completed} of {course.lessons.length} marked
                    complete
                  </span>
                </div>
                <progress
                  value={course.completed}
                  max={course.lessons.length}
                  aria-label={`${course.title}: lessons marked complete`}
                />
              </li>
            ))}
          </ul>
          <p>
            These are your reading marks, not a measure of knowledge or clinical
            competence.
          </p>
        </div>
      )}
      <details className="student-browser-saving">
        <summary>Browser saving and privacy</summary>
        <GuestLearningControls compact />
      </details>
    </section>
  );
}
