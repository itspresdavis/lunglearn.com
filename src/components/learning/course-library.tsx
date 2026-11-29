"use client";

import { useState } from "react";
import Link from "next/link";
import type { Course } from "@/content/curriculum";
import { Icon } from "@/components/ui/icon";

type CourseSummary = Course & {
  lessons: { slug: string; title: string; minutes: number; access: string }[];
};

export function CourseLibrary({ courses }: { courses: CourseSummary[] }) {
  const [query, setQuery] = useState("");
  const [access, setAccess] = useState("all");
  const matching = courses
    .map((course) => ({
      ...course,
      lessons: course.lessons
        .map((lesson, index) => ({ ...lesson, number: index + 1 }))
        .filter(
          (lesson) =>
            `${course.title} ${lesson.title}`
              .toLowerCase()
              .includes(query.trim().toLowerCase()) &&
            (access === "all" || lesson.access === access),
        ),
    }))
    .filter((course) => course.lessons.length);
  const count = matching.reduce(
    (total, course) => total + course.lessons.length,
    0,
  );
  return (
    <>
      <div className="library-controls">
        <label className="sr-only" htmlFor="course-query">
          Find a course or lesson
        </label>
        <input
          id="course-query"
          type="search"
          placeholder="Find a course or lesson…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={160}
        />
        <label className="sr-only" htmlFor="course-access">
          Library access
        </label>
        <select
          id="course-access"
          value={access}
          onChange={(event) => setAccess(event.target.value)}
        >
          <option value="all">All lessons</option>
          <option value="free">Free lessons</option>
          <option value="premium">Individual library</option>
        </select>
      </div>
      <p className="review-caption" role="status">
        {count} {count === 1 ? "lesson" : "lessons"} · Educational drafts
        awaiting clinical review
      </p>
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
                      <Icon
                        name={lesson.access === "free" ? "clock" : "lock"}
                        size={14}
                      />
                      {lesson.minutes} min ·{" "}
                      {lesson.access === "free" ? "Free" : "Individual library"}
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
          <p>Try another topic or show all lessons.</p>
          <button
            className="btn-quiet"
            onClick={() => {
              setQuery("");
              setAccess("all");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
