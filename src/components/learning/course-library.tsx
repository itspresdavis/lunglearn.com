"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Course } from "@/content/curriculum";
import { Icon } from "@/components/ui/icon";
import { matchingLessonIds } from "@/lib/course-library-search";

type CourseSummary = Course & {
  lessons: { slug: string; title: string; minutes: number }[];
};

export function CourseLibrary({
  courses,
  heading,
  feature,
}: {
  courses: CourseSummary[];
  heading: ReactNode;
  feature: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const queryInput = useRef<HTMLInputElement>(null);
  const matchingIds = matchingLessonIds(courses, query);
  const matching = courses
    .map((course) => ({
      ...course,
      lessons: course.lessons
        .map((lesson, index) => ({ ...lesson, number: index + 1 }))
        .filter((lesson) => matchingIds.has(`${course.slug}/${lesson.slug}`)),
    }))
    .filter((course) => course.lessons.length);
  const count = matching.reduce(
    (total, course) => total + course.lessons.length,
    0,
  );
  return (
    <>
      <header className="audience-hero student-library-heading">
        <div>
          {heading}
          <div
            className="student-library-search"
            role="search"
            aria-label="Course library"
          >
            <label htmlFor="course-query">Find a course or lesson</label>
            <div className="library-controls student-library-control">
              <Icon name="search" size={19} />
              <input
                id="course-query"
                ref={queryInput}
                type="search"
                placeholder="Try ABG or breathing mechanics"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                maxLength={160}
              />
            </div>
            <p>
              <Link href="/search">Search the whole library</Link> for practice,
              anatomy and other resources.
            </p>
          </div>
        </div>
        {feature}
      </header>
      {matching.length > 1 && (
        <nav
          className="audience-jump student-course-jump"
          aria-label="Jump to a course"
        >
          {matching.map((course) => (
            <a key={course.slug} href={`#${course.slug}`}>
              {course.title}
            </a>
          ))}
        </nav>
      )}
      <div className="student-library-status">
        <p role="status">
          {count} {count === 1 ? "lesson" : "lessons"}
          {query.trim() ? " found" : " available"}
        </p>
        <p className="review-caption">
          Educational drafts awaiting clinical review
        </p>
      </div>
      {matching.length ? (
        matching.map((course) => (
          <section
            id={course.slug}
            key={course.slug}
            className="audience-section student-course-section"
            aria-labelledby={`${course.slug}-title`}
          >
            <h2 id={`${course.slug}-title`}>{course.title}</h2>
            <p>{course.summary}</p>
            <ol className="student-lesson-list" role="list">
              {course.lessons.map((lesson) => (
                <li key={lesson.slug} value={lesson.number}>
                  <Link href={`/academy/${course.slug}/${lesson.slug}`}>
                    <span className="student-lesson-order" aria-hidden="true">
                      {lesson.number}
                    </span>
                    <strong>{lesson.title}</strong>
                    <span className="student-lesson-time">
                      About {lesson.minutes} min
                    </span>
                    <Icon name="arrow" size={18} />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))
      ) : (
        <div className="empty-state">
          <h2>No lessons found</h2>
          <p>Try another term or search the whole library for this topic.</p>
          <Link
            className="student-library-search-all"
            href={{ pathname: "/search", query: { q: query.trim() } }}
          >
            Search all resources
          </Link>
          <button
            className="btn-quiet"
            type="button"
            onClick={() => {
              setQuery("");
              queryInput.current?.focus();
            }}
          >
            Clear search
          </button>
        </div>
      )}
    </>
  );
}
