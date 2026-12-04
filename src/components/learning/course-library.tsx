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
  featured,
  children,
}: {
  courses: CourseSummary[];
  featured: ReactNode;
  children: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const matchingIds = matchingLessonIds(courses, query);
  const matching = courses
    .map((course) => ({
      ...course,
      totalLessons: course.lessons.length,
      lessons: course.lessons.filter((lesson) =>
        matchingIds.has(`${course.slug}/${lesson.slug}`),
      ),
    }))
    .filter((course) => course.lessons.length);
  const count = matching.reduce(
    (total, course) => total + course.lessons.length,
    0,
  );
  const isSearching = Boolean(query.trim());

  function clearSearch() {
    setQuery("");
    searchInput.current?.focus();
  }

  return (
    <>
      <header className="study-catalog-intro">
        <h1>Courses and lessons</h1>
        <p>
          Follow a course in order or look up a lesson. All lessons are free.
        </p>
      </header>
      <div className="study-catalog-layout">
        <div className="study-catalog-controls">
          <label htmlFor="course-query">Find a course or lesson</label>
          <div className="study-catalog-search">
            <Icon name="search" size={19} />
            <input
              ref={searchInput}
              id="course-query"
              type="search"
              placeholder="e.g. blood gases"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={160}
              aria-controls="course-results"
            />
          </div>
          {matching.length > 1 ? (
            <nav className="study-catalog-jump" aria-label="Jump to a course">
              <h2>Jump to a course</h2>
              {matching.map((course) => (
                <a key={course.slug} href={`#${course.slug}`}>
                  {course.title}
                </a>
              ))}
            </nav>
          ) : null}
          {!isSearching ? featured : null}
        </div>
        <div className="study-catalog-directory" id="course-results">
          {children}
          <div className="study-catalog-directory-heading">
            <h2>{isSearching ? "Search results" : "Browse courses"}</h2>
            <p role="status">
              {count} {count === 1 ? "lesson" : "lessons"}
              {isSearching ? " found" : ` in ${matching.length} courses`}
            </p>
          </div>
          {matching.length ? (
            <div className="study-course-list">
              {matching.map((course) => (
                <section
                  id={course.slug}
                  key={course.slug}
                  className="study-course-group"
                  aria-labelledby={`course-${course.slug}-title`}
                >
                  <header>
                    <p className="study-course-level">
                      <span>{course.level}</span> · {course.totalLessons}{" "}
                      {course.totalLessons === 1 ? "lesson" : "lessons"}
                    </p>
                    <h3 id={`course-${course.slug}-title`}>{course.title}</h3>
                    <p>{course.summary}</p>
                  </header>
                  <ol className="study-course-lessons" role="list">
                    {course.lessons.map((lesson) => (
                      <li key={lesson.slug}>
                        <Link href={`/academy/${course.slug}/${lesson.slug}`}>
                          <span>{lesson.title}</span>
                          <span className="study-course-time">
                            {lesson.minutes} min
                          </span>
                          <Icon name="arrow" size={18} />
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          ) : (
            <div className="study-catalog-empty">
              <h3>No lessons found</h3>
              <p>Try another term or search the whole site for this topic.</p>
              <div className="actions">
                <button
                  className="btn-quiet"
                  type="button"
                  onClick={clearSearch}
                >
                  Clear search
                </button>
                <Link
                  href={{ pathname: "/search", query: { q: query.trim() } }}
                >
                  Search all resources
                </Link>
              </div>
            </div>
          )}
          <p className="study-catalog-review">
            Each lesson lists its sources and clinical review status.
          </p>
        </div>
      </div>
    </>
  );
}
