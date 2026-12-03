import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/account/sign-out-button";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import { courses, getLesson, lessons, lessonsIn } from "@/content/curriculum";
import { topicStudyLinks } from "@/lib/study-links";
import { currentSession } from "@/lib/session";
import { accountsAvailable, getStore } from "@/server/runtime-store";
import "@/styles/student-learning.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "My learning",
  robots: { index: false, follow: false },
};

export default async function LearnPage() {
  const session = await currentSession();
  if (!session) {
    return (
      <section className="section wrap">
        <h1>My learning</h1>
        <p className="lede">
          Continue a course, practice a topic, or explore the anatomy atlas. You
          can save your reading progress on this device.
        </p>
        <StudentCourseProgress
          courses={courses.map(({ slug, title }) => ({
            slug,
            title,
            lessons: lessonsIn(slug).map(({ slug, title }) => ({
              slug,
              title,
            })),
          }))}
        />
        <nav className="resource-grid" aria-label="Choose a learning activity">
          <Link className="resource-link" href="/academy">
            Explore courses →
          </Link>
          <Link className="resource-link" href="/board-prep">
            Practice questions →
          </Link>
          <Link className="resource-link" href="/atlas">
            Explore anatomy →
          </Link>
          <Link className="resource-link" href="/calculators">
            Open calculators →
          </Link>
        </nav>
        <p className="muted">
          {accountsAvailable()
            ? "Sign in to save notes, flashcards, and lesson progress."
            : "Account syncing is not available yet. You can explore the free learning library without an account."}
        </p>
        {accountsAvailable() && (
          <p className="actions">
            <Link className="btn" href="/sign-in">
              Sign in
            </Link>
            <Link className="btn-quiet" href="/sign-up">
              Create an account
            </Link>
          </p>
        )}
      </section>
    );
  }
  const store = getStore();
  const [progress, cards, miss] = await Promise.all([
    store.progressFor(session.user.id),
    store.flashcardsFor(session.user.id),
    store.latestMiss(session.user.id),
  ]);
  const done = new Set(progress.map((item) => item.lessonSlug));
  const next = lessons.find(
    (lesson) => !done.has(`${lesson.course}/${lesson.slug}`),
  );
  const today = new Date().toISOString().slice(0, 10);
  const due = cards.filter((card) => card.dueOn <= today);
  const missLink = miss ? topicStudyLinks[miss.topic] : undefined;
  const missLesson = missLink
    ? getLesson(missLink.course, missLink.slug)
    : undefined;
  return (
    <section className="section wrap">
      <p className="kicker">Your learning workspace</p>
      <h1>My learning</h1>
      <p className="lede">
        Pick up a lesson, revisit a concept, or review your flashcards.
      </p>
      <p className="muted">{session.user.email} · Free access</p>
      <ul className="rows">
        <li>
          {next ? (
            <Link href={`/academy/${next.course}/${next.slug}`}>
              <span className="row-title">Next unfinished lesson</span>
              <span className="row-meta">{next.title}</span>
            </Link>
          ) : (
            <Link href="/academy">
              <span className="row-title">Lessons</span>
              <span className="row-meta">
                Every lesson on your list is marked complete
              </span>
            </Link>
          )}
        </li>
        <li>
          <Link href="/study">
            <span className="row-title">
              {due.length === 0
                ? "No cards are due"
                : due.length === 1
                  ? "1 card is due"
                  : `${due.length} cards are due`}
            </span>
            <span className="row-meta">Study desk</span>
          </Link>
        </li>
        <li>
          {missLesson ? (
            <Link href={`/academy/${missLesson.course}/${missLesson.slug}`}>
              <span className="row-title">Revisit {miss?.topic}</span>
              <span className="row-meta">
                From saved practice · {missLesson.title}
              </span>
            </Link>
          ) : (
            <Link href="/board-prep">
              <span className="row-title">Explore a practice set</span>
              <span className="row-meta">
                No missed topic in your saved history
              </span>
            </Link>
          )}
        </li>
      </ul>
      <section
        className="learning-courses"
        aria-labelledby="learning-courses-heading"
      >
        <h2 id="learning-courses-heading">Your course library</h2>
        <p className="muted">
          Progress reflects lessons you have marked complete. It does not
          measure clinical competence.
        </p>
        {courses.map((course) => {
          const courseLessons = lessons.filter(
            (lesson) => lesson.course === course.slug,
          );
          const completed = courseLessons.filter((lesson) =>
            done.has(`${lesson.course}/${lesson.slug}`),
          ).length;
          const nextInCourse = courseLessons.find(
            (lesson) => !done.has(`${lesson.course}/${lesson.slug}`),
          );
          return (
            <article className="learning-course" key={course.slug}>
              <div className="learning-course-heading">
                <div>
                  <h3>
                    <Link href={`/academy/${course.slug}`}>{course.title}</Link>
                  </h3>
                  <p className="muted">{course.summary}</p>
                </div>
                <div className="learning-course-progress">
                  <p>
                    {completed} of {courseLessons.length} complete
                  </p>
                  <progress
                    aria-label={`${course.title}: lessons marked complete`}
                    value={completed}
                    max={courseLessons.length}
                  />
                </div>
              </div>
              {nextInCourse ? (
                <p>
                  <Link
                    href={`/academy/${nextInCourse.course}/${nextInCourse.slug}`}
                  >
                    Next: {nextInCourse.title} →
                  </Link>
                </p>
              ) : (
                <p>
                  All lessons marked complete. Open any lesson below to revisit
                  it.
                </p>
              )}
              <details>
                <summary>View {courseLessons.length} lessons</summary>
                <ul className="rows">
                  {courseLessons.map((lesson, index) => {
                    const key = `${lesson.course}/${lesson.slug}`;
                    return (
                      <li key={key}>
                        <Link href={`/academy/${key}`}>
                          <span className="row-title">
                            {index + 1}. {lesson.title}
                          </span>
                          <span className="row-meta">
                            Self-paced ·{" "}
                            {done.has(key)
                              ? "Marked complete"
                              : "Not marked complete"}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </article>
          );
        })}
      </section>
      <p className="muted">
        <Link href="/study">Study desk</Link> ·{" "}
        <Link href="/account">Account & security</Link> ·{" "}
        <Link href="/account/billing">Billing</Link> ·{" "}
        <Link href="/account/verification">Verification</Link>
      </p>
      <SignOutButton />
    </section>
  );
}
