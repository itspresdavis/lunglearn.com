import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/account/sign-out-button";
import { GuestBoardReview } from "@/components/learning/guest-board-review";
import { GuestLearningDashboard } from "@/components/learning/guest-learning-dashboard";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { anatomyRecords } from "@/content/anatomy";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { courses, getLesson, lessons } from "@/content/curriculum";
import { publicQuestions } from "@/content/questions";
import { topicContexts } from "@/content/topic-paths";
import { hasDailyPractice } from "@/lib/daily-practice";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { dailyPracticeHref } from "@/lib/site-navigation";
import { topicStudyLinks } from "@/lib/study-links";
import { currentSession } from "@/lib/session";
import { accountsAvailable, getStore } from "@/server/runtime-store";
import "@/styles/learning-desk.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "My learning",
  robots: { index: false, follow: false },
};

const studyLinks = [
  { href: "/academy", title: "Courses and lessons", icon: "book" },
  { href: "/atlas", title: "Anatomy atlas", icon: "lungs" },
  { href: "/practice/abg/quick", title: "ABG practice", icon: "pulse" },
  { href: "/board-prep", title: "Board practice", icon: "practice" },
  { href: "/calculators", title: "Clinical calculators", icon: "calculator" },
] as const;

function StudyLinks() {
  const daily = {
    href: dailyPracticeHref,
    title: "Daily practice",
    icon: "practice",
  } as const;
  return (
    <section
      className="study-hub-panel"
      aria-labelledby="learning-desk-tools-title"
    >
      <h2 id="learning-desk-tools-title">Open an activity</h2>
      <HubLinks
        links={hasDailyPractice() ? [daily, ...studyLinks] : studyLinks}
      />
    </section>
  );
}

export default async function LearnPage() {
  const session = await currentSession();
  const readableLessons = lessons.filter(isPubliclyReadableItem);
  const reviewQuestions = publicQuestions().map(({ id, topic, stem }) => {
    const target = topicStudyLinks[topic];
    const lesson =
      target &&
      readableLessons.find(
        (item) => item.course === target.course && item.slug === target.slug,
      );
    return {
      id,
      topic,
      stem,
      lesson: lesson && {
        href: `/academy/${lesson.course}/${lesson.slug}`,
        title: lesson.title,
      },
    };
  });
  if (!session) {
    const canSignIn = accountsAvailable();
    return (
      <div className="section wrap-wide study-hub learning-desk">
        <HubHeading title="My learning">
          Return to a lesson or choose something to practice.
        </HubHeading>
        <div className="study-hub-grid study-hub-grid-main">
          <GuestLearningDashboard
            topics={topicContexts}
            courses={courses.map(({ slug, title }) => ({
              slug,
              title,
              lessons: readableLessons
                .filter((lesson) => lesson.course === slug)
                .map(({ slug: lessonSlug, title: lessonTitle }) => ({
                  slug: lessonSlug,
                  title: lessonTitle,
                })),
            }))}
            structures={anatomyRecords
              .filter(isPubliclyReadableItem)
              .map(({ id, name }) => ({ id, name }))}
            practiceAvailable={isPubliclyReadableItem(anatomyPracticeActivity)}
            reviewQuestions={reviewQuestions}
          />
          <StudyLinks />
        </div>
        <aside className="study-hub-note">
          <Icon name="info" size={19} />
          <p>
            {canSignIn
              ? "Sign in to save notes, flashcards, and lesson progress."
              : "Account syncing is not available."}
          </p>
          {canSignIn && (
            <nav aria-label="Account actions">
              <Link href="/sign-in">Sign in</Link>
              <Link href="/sign-up">Create an account</Link>
            </nav>
          )}
        </aside>
      </div>
    );
  }
  const store = getStore();
  const [progress, cards, miss] = await Promise.all([
    store.progressFor(session.user.id),
    store.flashcardsFor(session.user.id),
    store.latestMiss(session.user.id),
  ]);
  const done = new Set(progress.map((item) => item.lessonSlug));
  const next = readableLessons.find(
    (lesson) => !done.has(`${lesson.course}/${lesson.slug}`),
  );
  const today = new Date().toISOString().slice(0, 10);
  const due = cards.filter((card) => card.dueOn <= today);
  const missLink = miss ? topicStudyLinks[miss.topic] : undefined;
  const missLesson = missLink
    ? getLesson(missLink.course, missLink.slug)
    : undefined;
  return (
    <div className="section wrap-wide study-hub learning-desk">
      <HubHeading title="My learning">
        {session.user.email} · Free access
      </HubHeading>
      <div className="study-hub-grid study-hub-grid-main">
        <section
          className="study-hub-panel study-hub-soft"
          aria-labelledby="saved-learning-title"
        >
          <h2 id="saved-learning-title">Continue studying</h2>
          <ul className="rows learning-desk-saved">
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
                    {readableLessons.length
                      ? "Every lesson on your list is marked complete"
                      : "Browse the course library"}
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
              {isPubliclyReadableItem(missLesson) ? (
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
        </section>
        <StudyLinks />
      </div>
      <div className="learning-desk-local learning-desk-account-review">
        <GuestBoardReview questions={reviewQuestions} showSaving />
      </div>
      <section
        className="learning-courses study-hub-section"
        aria-labelledby="learning-courses-heading"
      >
        <h2 id="learning-courses-heading">Your course library</h2>
        <p className="muted">
          Progress reflects lessons you have marked complete. It does not
          measure clinical competence.
        </p>
        {courses.map((course) => {
          const courseLessons = readableLessons.filter(
            (lesson) => lesson.course === course.slug,
          );
          if (!courseLessons.length) return null;
          const completed = courseLessons.filter((lesson) =>
            done.has(`${lesson.course}/${lesson.slug}`),
          ).length;
          const nextInCourse = courseLessons.find(
            (lesson) => !done.has(`${lesson.course}/${lesson.slug}`),
          );
          return (
            <article
              className="learning-course study-hub-panel"
              key={course.slug}
            >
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
                    {nextInCourse.title} <Icon name="arrow" size={17} />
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
      <div className="learning-desk-account">
        <nav aria-label="Account settings">
          <Link href="/study">Study desk</Link>
          <Link href="/account">Account &amp; security</Link>
          <Link href="/account/billing">Billing</Link>
          <Link href="/account/verification">Verification</Link>
        </nav>
        <SignOutButton />
      </div>
    </div>
  );
}
