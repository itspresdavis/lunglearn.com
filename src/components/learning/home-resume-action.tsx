"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import { guestLessonHref, type GuestLearning } from "@/lib/guest-learning";
import type { TopicContext } from "@/lib/topic-navigation";
import { useGuestLearning } from "./guest-learning";
import {
  studentCourseProgress,
  type StudentCourseSummary,
} from "./student-course-progress";

type ResumeCatalog = {
  courses: StudentCourseSummary[];
  topics: readonly TopicContext[];
  questions: readonly { id: string; topic: string }[];
};

type ResumeAction = {
  label: string;
  description: string;
  href: string;
  icon: IconName;
};

const learningLink: ResumeAction = {
  label: "My learning",
  description: "Lessons and practice",
  href: "/learn",
  icon: "book",
};

export function homeResumeDestination(
  { courses, topics, questions }: ResumeCatalog,
  {
    lessons,
    boardReviewIds,
  }: Pick<GuestLearning, "lessons" | "boardReviewIds">,
): ResumeAction | undefined {
  const progress = studentCourseProgress(courses, lessons, topics);
  const finished = new Set(
    lessons
      .filter((item) => item.completed)
      .map(({ course, slug }) => `${course}/${slug}`),
  );
  const reading = studentCourseProgress(
    courses,
    lessons.filter(({ course, slug }) => !finished.has(`${course}/${slug}`)),
    topics,
  );
  const topic = progress.topicDestination ?? reading.topicDestination;
  if (topic) {
    return {
      label: topic.action,
      description: topic.title,
      href: topic.href,
      icon: "book",
    };
  }

  const lesson = reading.destination ?? progress.destination;
  const questionsById = new Map(questions.map((item) => [item.id, item.topic]));
  const reviewTopic = boardReviewIds
    .map((id) => questionsById.get(id))
    .find((name) => name !== undefined);
  if (reviewTopic && (!lesson || lesson.action === "Revisit lesson")) {
    return {
      label: "Review missed questions",
      description: reviewTopic,
      href: "/learn#learning-desk-review",
      icon: "practice",
    };
  }

  const href =
    lesson &&
    guestLessonHref({
      course: lesson.course.slug,
      slug: lesson.lesson.slug,
    });
  if (lesson && href) {
    return {
      label: lesson.action,
      description: lesson.lesson.title,
      href,
      icon: "book",
    };
  }
}

export function HomeResumeAction({ catalog }: { catalog: ResumeCatalog }) {
  const guest = useGuestLearning();
  const destination =
    guest?.loaded && guest.enabled && guest.data
      ? homeResumeDestination(catalog, guest.data)
      : undefined;
  const { href, icon, label, description } = destination ?? learningLink;
  return (
    <Link className="home-resume-link" href={href} prefetch={false}>
      <Icon name={icon} className="home-resume-icon" size={20} />
      <span className="home-resume-copy">
        <strong className="home-resume-label">{label}</strong>
        <span className="home-resume-description">{description}</span>
      </span>
      <Icon name="arrow" size={17} />
    </Link>
  );
}
