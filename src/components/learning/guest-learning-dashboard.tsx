"use client";

import Link from "next/link";
import { useRef } from "react";
import { Icon } from "@/components/ui/icon";
import { restoreAnatomyPracticeSession } from "@/lib/anatomy-practice";
import {
  guestLessonHref,
  guestLessonTopicPosition,
  readGuestAnatomy,
} from "@/lib/guest-learning";
import type { TopicContext } from "@/lib/topic-navigation";
import {
  GuestBoardReview,
  type BoardReviewQuestion,
} from "./guest-board-review";
import {
  GuestStudyGoals,
  guestGoalTitles,
  useGuestLearning,
} from "./guest-learning";
import { HubLinks, type HubDestination } from "./hub-layout";
import {
  studentCourseProgress,
  type StudentCourseSummary,
} from "./student-course-progress";

type GuestLearning = NonNullable<ReturnType<typeof useGuestLearning>>;

function BrowserSaving({ guest }: { guest: GuestLearning }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const incompatible = guest.status === "incompatible";
  const needsReplacement = incompatible || guest.status === "corrupt";
  const unavailable = guest.status === "unavailable";
  const message = guest.enabled
    ? "On. Reading history, anatomy practice, and missed board questions are saved in this browser."
    : incompatible
      ? "This browser has saved learning from a different version. You can study now and keep that data."
      : needsReplacement
        ? "This browser’s saved learning could not be read. You can study now and choose whether to replace that data."
        : unavailable
          ? "Browser saving is unavailable. You can still read and practice."
          : "Save your reading history, anatomy practice, and missed board questions on this device.";

  function enable() {
    guest.enable();
    heading.current?.focus();
  }

  function changeSaving() {
    if (guest.enabled) guest.reset();
    else guest.startFresh();
    heading.current?.focus();
  }

  return (
    <section
      className="study-hub-panel learning-desk-storage"
      aria-labelledby="local-learning-title"
    >
      <h2 id="local-learning-title" tabIndex={-1} ref={heading}>
        Browser saving
      </h2>
      <p role="status">{message}</p>
      {guest.enabled || needsReplacement ? (
        <details className="learning-desk-settings" key={guest.status}>
          <summary>
            {guest.enabled
              ? "Manage saved history"
              : "Start fresh in this browser"}
          </summary>
          <p>
            {guest.enabled
              ? "Clearing removes saved lessons, goals, anatomy practice, and missed board questions from this browser and turns saving off."
              : "Starting fresh replaces existing browser learning data with an empty history."}
          </p>
          <button className="btn-warn" type="button" onClick={changeSaving}>
            {guest.enabled
              ? "Clear browser learning and stop saving"
              : "Replace saved learning"}
          </button>
        </details>
      ) : (
        <button
          className="btn-quiet"
          type="button"
          onClick={enable}
          disabled={!guest.loaded}
        >
          {unavailable
            ? "Try browser saving again"
            : "Save learning in this browser"}
        </button>
      )}
      {guest.enabled && (
        <details className="learning-desk-settings">
          <summary>Study goals</summary>
          <GuestStudyGoals />
          {guest.data?.goals.length ? (
            <HubLinks
              links={[...new Set(guest.data.goals)].map((goal) => ({
                href: `/topics/${goal}`,
                title: guestGoalTitles[goal],
              }))}
            />
          ) : null}
        </details>
      )}
    </section>
  );
}

function HistoryGroup({
  id,
  title,
  links,
}: {
  id: string;
  title: string;
  links: HubDestination[];
}) {
  if (!links.length) return null;
  return (
    <section
      className="study-hub-panel learning-desk-history"
      aria-labelledby={id}
    >
      <h2 id={id}>{title}</h2>
      <HubLinks links={links.slice(0, 4)} />
      {links.length > 4 && (
        <details className="learning-desk-settings">
          <summary>Show all {title.toLowerCase()}</summary>
          <HubLinks links={links.slice(4)} />
        </details>
      )}
    </section>
  );
}

export function GuestLearningDashboard({
  courses,
  structures,
  practiceAvailable,
  reviewQuestions,
  topics = [],
}: {
  courses: StudentCourseSummary[];
  structures: { id: string; name: string }[];
  practiceAvailable: boolean;
  reviewQuestions: BoardReviewQuestion[];
  topics?: readonly TopicContext[];
}) {
  const guest = useGuestLearning();
  if (!guest) return null;

  const knownLessons = new Map(
    courses.flatMap((course) =>
      course.lessons.map(
        (lesson) => [`${course.slug}/${lesson.slug}`, lesson] as const,
      ),
    ),
  );
  const history = guest.data?.lessons ?? [];
  const savedLessons = new Map<
    string,
    HubDestination & { completed: boolean }
  >();
  for (const item of history) {
    const key = `${item.course}/${item.slug}` as const;
    const lesson = knownLessons.get(key);
    const topic = guestLessonTopicPosition(item, topics);
    const href = topic?.href ?? guestLessonHref(item);
    if (!lesson || !href) continue;
    const existing = savedLessons.get(key);
    savedLessons.set(key, {
      title: lesson.title,
      href: existing?.href ?? href,
      icon: "book",
      completed: item.completed || (existing?.completed ?? false),
    });
  }
  const recent = [...savedLessons.values()].filter((item) => !item.completed);
  const completed = [...savedLessons.values()].filter((item) => item.completed);
  const knownStructures = new Map(structures.map(({ id, name }) => [id, name]));
  const anatomy: HubDestination[] = [];
  for (const id of new Set(
    guest.data?.recentStructures.map((item) => item.id),
  )) {
    const name = knownStructures.get(id);
    if (name)
      anatomy.push({ href: `/atlas/${id}`, title: name, icon: "lungs" });
  }

  const practice = practiceAvailable
    ? readGuestAnatomy(guest.data, restoreAnatomyPracticeSession)
    : null;
  const practiceHref = `/atlas?mode=practice&view=${practice?.method === "model" ? "3d" : "text"}`;
  const practiceLink: HubDestination | undefined = practice
    ? {
        href: practiceHref,
        title:
          practice.phase === "summary"
            ? "Review saved anatomy session"
            : "Continue anatomy practice",
        description:
          practice.phase === "summary"
            ? `${practice.questionIds.length} questions answered`
            : `Question ${practice.position + 1} of ${practice.questionIds.length}`,
        icon: "practice",
      }
    : practiceAvailable &&
        (guest.data?.anatomyCheckpoint || guest.data?.recentPractice.length)
      ? {
          href: practiceHref,
          title: "Open anatomy practice",
          description: guest.data.anatomyCheckpoint
            ? "This saved session no longer matches the practice set."
            : "View your recent sessions in the atlas.",
          icon: "practice",
        }
      : undefined;

  const practiceDestination = practice &&
    practiceLink && {
      ...practiceLink,
      title: "Anatomy practice",
      action:
        practice.phase === "summary"
          ? "Review saved practice"
          : "Open saved practice",
    };
  const progress = studentCourseProgress(courses, history, topics);
  const courseStep = recent.length === 0 ? progress.destination : undefined;
  const courseHref =
    courseStep &&
    guestLessonHref({
      course: courseStep.course.slug,
      slug: courseStep.lesson.slug,
    });
  const courseDestination = courseStep &&
    courseHref && {
      action: courseStep.action,
      description: courseStep.course.title,
      href: courseHref,
      title: courseStep.lesson.title,
    };
  const hasReviewQuestions = reviewQuestions.some(({ id }) =>
    guest.data?.boardReviewIds.includes(id),
  );
  const primary =
    progress.topicDestination ||
    (recent[0] && { ...recent[0], action: "Continue reading" }) ||
    (practice?.phase !== "summary" && practiceDestination) ||
    courseDestination ||
    (hasReviewQuestions && {
      action: "Open saved question review",
      description: "Revisit the topic or try the question again.",
      href: "#learning-desk-review",
      title: "Board questions to revisit",
    }) ||
    practiceDestination;

  return (
    <div className="learning-desk-local">
      <section
        className="study-hub-panel study-hub-feature learning-desk-focus"
        aria-labelledby="learning-desk-focus-title"
      >
        <h2 id="learning-desk-focus-title">
          {primary ? "Continue studying" : "Choose a lesson"}
        </h2>
        {primary ? (
          <>
            <p className="learning-desk-focus-title">{primary.title}</p>
            {primary.description && <p>{primary.description}</p>}
            <Link className="study-hub-feature-action" href={primary.href}>
              {primary.action} <Icon name="arrow" size={17} />
            </Link>
          </>
        ) : (
          <>
            {guest.enabled && <p>Lessons you open will appear here.</p>}
            <Link className="study-hub-feature-action" href="/academy">
              Browse courses <Icon name="arrow" size={17} />
            </Link>
          </>
        )}
      </section>
      <BrowserSaving guest={guest} />
      <GuestBoardReview questions={reviewQuestions} />
      {guest.enabled && (
        <>
          <HistoryGroup
            id="learning-desk-recent"
            title="Recent reading"
            links={recent}
          />
          <HistoryGroup
            id="learning-desk-complete"
            title="Completed lessons"
            links={completed}
          />
          <HistoryGroup
            id="learning-desk-practice"
            title="Anatomy practice"
            links={practiceLink ? [practiceLink] : []}
          />
          <HistoryGroup
            id="learning-desk-anatomy"
            title="Recently explored anatomy"
            links={anatomy}
          />
        </>
      )}
    </div>
  );
}
