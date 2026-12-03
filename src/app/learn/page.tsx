import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/account/sign-out-button";
import { GuestPracticeContinuation } from "@/components/learning/guest-practice-continuation";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import { Icon } from "@/components/ui/icon";
import { courses, getLesson, lessons, lessonsIn } from "@/content/curriculum";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { topicStudyLinks } from "@/lib/study-links";
import { currentSession } from "@/lib/session";
import { accountsAvailable, getStore } from "@/server/runtime-store";
import "@/styles/student-learning.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "My learning",
  robots: { index: false, follow: false },
};

const learningLinks = [
  ["/academy", "Explore courses"],
  ["/simulator", "Open the respiratory simulator"],
  ["/board-prep", "Practice questions"],
  ["/atlas", "Explore anatomy"],
  ["/calculators", "Open calculators"],
] as const;

export default async function LearnPage() {
  const session = await currentSession();
  if (!session) {
    const accounts = accountsAvailable();
    return (
      <section className="section wrap-wide audience-hub student-workspace">
        <header className="audience-hero">
          <div>
            <h1>My learning</h1>
            <p>
              Continue a course, practice a topic or revisit the anatomy atlas.
              All learning resources are free.
            </p>
          </div>
          <section
            className="audience-feature student-study-panel"
            aria-labelledby="browser-learning-title"
          >
            <h2 id="browser-learning-title">Study on this device</h2>
            <p>
              Save your reading progress and anatomy practice in this browser.
            </p>
            <StudentCourseProgress
              headingAs="h3"
              courses={courses.map(({ slug, title }) => ({
                slug,
                title,
                lessons: lessonsIn(slug).map(({ slug, title }) => ({
                  slug,
                  title,
                })),
              }))}
            />
            <GuestPracticeContinuation />
          </section>
        </header>
        <div className="audience-grid student-workspace-grid">
          <section
            className="audience-section"
            aria-labelledby="choose-activity-title"
          >
            <h2 id="choose-activity-title">Choose a learning activity</h2>
            <nav aria-label="Learning activities">
              <ul className="audience-list">
                {learningLinks.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href}>
                      {label} <Icon name="arrow" size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </section>
          <section
            className="audience-section"
            aria-labelledby="learning-account-title"
          >
            <h2 id="learning-account-title">Learning account</h2>
            <p>
              {accounts
                ? "Sign in to save notes, flashcards, and lesson progress."
                : "Account syncing is not available yet. You can explore the free learning library without an account."}
            </p>
            {accounts && (
              <div className="actions">
                <Link className="btn" href="/sign-in">
                  Sign in
                </Link>
                <Link className="btn-quiet" href="/sign-up">
                  Create an account
                </Link>
              </div>
            )}
          </section>
        </div>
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
  const readableLessons = lessons.filter(isPubliclyReadableItem);
  const next = readableLessons.find(
    (lesson) => !done.has(`${lesson.course}/${lesson.slug}`),
  );
  const today = new Date().toISOString().slice(0, 10);
  const due = cards.filter((card) => card.dueOn <= today);
  const missLink = miss ? topicStudyLinks[miss.topic] : undefined;
  const missedLesson = missLink
    ? getLesson(missLink.course, missLink.slug)
    : undefined;
  const missLesson = isPubliclyReadableItem(missedLesson)
    ? missedLesson
    : undefined;
  return (
    <section className="section wrap-wide audience-hub student-workspace">
      <header className="audience-hero">
        <div>
          <h1>My learning</h1>
          <p>Pick up a lesson, revisit a concept or review your flashcards.</p>
          <p className="student-account-context">
            {session.user.email} · Free access
          </p>
        </div>
        <section
          className="audience-feature student-study-panel"
          aria-labelledby="next-lesson-title"
        >
          <h2 id="next-lesson-title">
            {next ? "Next unfinished lesson" : "Course lessons"}
          </h2>
          {next ? (
            <Link
              className="student-text-action"
              href={`/academy/${next.course}/${next.slug}`}
            >
              {next.title} <Icon name="arrow" size={18} />
            </Link>
          ) : (
            <>
              <p>
                {readableLessons.length
                  ? "Every lesson on your list is marked complete."
                  : "Course lessons are currently unavailable."}
              </p>
              <Link className="student-text-action" href="/academy">
                Browse lessons <Icon name="arrow" size={18} />
              </Link>
            </>
          )}
        </section>
      </header>
      <div className="audience-grid student-workspace-grid">
        <section
          className="audience-section"
          aria-labelledby="study-desk-title"
        >
          <h2 id="study-desk-title">Study desk</h2>
          <p>
            {due.length === 0
              ? "No cards are due"
              : due.length === 1
                ? "1 card is due"
                : `${due.length} cards are due`}
          </p>
          <Link className="student-text-action" href="/study">
            Open study desk <Icon name="arrow" size={18} />
          </Link>
        </section>
        <section
          className="audience-section"
          aria-labelledby="practice-review-title"
        >
          <h2 id="practice-review-title">Practice review</h2>
          {missLesson ? (
            <>
              <p>From saved practice · {missLesson.title}</p>
              <Link
                className="student-text-action"
                href={`/academy/${missLesson.course}/${missLesson.slug}`}
              >
                Revisit {miss?.topic} <Icon name="arrow" size={18} />
              </Link>
            </>
          ) : (
            <>
              <p>
                {miss
                  ? "The lesson for your last missed topic is unavailable."
                  : "No missed topic in your saved history"}
              </p>
              <Link className="student-text-action" href="/board-prep">
                Explore a practice set <Icon name="arrow" size={18} />
              </Link>
            </>
          )}
        </section>
      </div>
      <section
        className="audience-section learning-courses"
        aria-labelledby="learning-courses-heading"
      >
        <h2 id="learning-courses-heading">Your course library</h2>
        <p className="muted">
          Progress reflects lessons you have marked complete. It does not
          measure clinical competence.
        </p>
        {courses.map((course) => {
          const courseLessons = lessonsIn(course.slug);
          if (!courseLessons.length) return null;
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
                    className="student-text-action"
                    href={`/academy/${nextInCourse.course}/${nextInCourse.slug}`}
                  >
                    Next: {nextInCourse.title} <Icon name="arrow" size={18} />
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
      <nav
        className="student-account-links"
        aria-label="Study and account settings"
      >
        <Link href="/study">Study desk</Link>
        <Link href="/account">Account &amp; security</Link>
        <Link href="/account/billing">Billing</Link>
        <Link href="/account/verification">Verification</Link>
      </nav>
      <SignOutButton />
    </section>
  );
}
