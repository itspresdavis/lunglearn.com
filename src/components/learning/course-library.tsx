"use client";

import { useState } from "react";
import Link from "next/link";
import type { Course } from "@/content/curriculum";
import { Icon } from "@/components/ui/icon";
import { matchingLessonIds } from "@/lib/course-library-search";

type CourseSummary = Course & {
  lessons: { slug: string; title: string; minutes: number; access: string }[];
};

export function CourseLibrary({ courses }: { courses: CourseSummary[] }) {
  const [query, setQuery] = useState("");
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
      <div className="student-library-search">
        <label htmlFor="course-query">Find a course or lesson</label>
        <div className="library-controls">
          <input
            id="course-query"
            type="search"
            placeholder="Find a course or lesson…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={160}
          />
          <span className="muted">All lessons are free</span>
        </div>
        <p>
          Search lesson titles here, or{" "}
          <Link href="/search">search the whole library</Link> for practice and
          other resources.
        </p>
      </div>
      <p className="review-caption" role="status">
        {count} {count === 1 ? "lesson" : "lessons"} · Educational drafts
        awaiting clinical review
      </p>
      {matching.length > 1 && (
        <nav className="course-jump" aria-label="Jump to a course">
          {matching.map((course) => (
            <a key={course.slug} href={`#${course.slug}`}>
              {course.title}
            </a>
          ))}
        </nav>
      )}
      {matching.length ? (
        matching.map((course) => (
          <section
            id={course.slug}
            key={course.slug}
            className="course-section"
          >
            <header>
              <Icon name="book" size={26} />
              <div>
                <h2>{course.title}</h2>
                <p>{course.summary}</p>
              </div>
            </header>
            <ul className="rows">
              {course.lessons.map((lesson) => (
                <li key={lesson.slug}>
                  <Link href={`/academy/${course.slug}/${lesson.slug}`}>
                    <span className="row-title">
                      <span className="lesson-number">{lesson.number}</span>
                      {lesson.title}
                    </span>
                    <span className="row-meta">
                      <Icon name="clock" size={14} />
                      Self-paced · Free
                      <Icon name="chevron" size={16} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <div className="empty-state">
          <h2>No lessons found</h2>
          <p>
            Try another term, show all lessons, or search the whole library for
            this topic.
          </p>
          <Link
            className="student-library-search-all"
            href={{ pathname: "/search", query: { q: query.trim() } }}
          >
            Search all resources
          </Link>
          <button
            className="btn-quiet"
            onClick={() => {
              setQuery("");
            }}
          >
            Clear search
          </button>
        </div>
      )}
    </>
  );
}
