"use client";

import Link from "next/link";
import { useAccountAvailability } from "@/components/feature-availability";
import { useState } from "react";
import { postJson } from "@/lib/client-api";
import { GuestCompleteLesson } from "@/components/learning/guest-learning";
import type { TopicContext } from "@/lib/topic-navigation";

type Result = Awaited<ReturnType<typeof postJson>>;
function StudyAction({
  label,
  payload,
  success,
}: {
  label: string;
  payload: Record<string, unknown>;
  success: (result: Result) => string;
}) {
  const accounts = useAccountAvailability();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  if (!accounts)
    return (
      <span className="study-action no-print">
        <span className="unavailable-action">{label} · unavailable</span>
        <Link href="/resources#availability-title">Why can’t I save?</Link>
      </span>
    );
  return (
    <span className="study-action no-print">
      <button
        type="button"
        className="btn-quiet"
        disabled={pending || saved}
        aria-busy={pending}
        onClick={async () => {
          if (pending) return;
          setPending(true);
          const result = await postJson("/api/study", payload);
          setMessage(
            result.ok
              ? success(result)
              : result.error || "Unable to save. Please try again.",
          );
          setSaved(result.ok);
          setPending(false);
        }}
      >
        {pending ? "Saving…" : saved ? "Saved" : label}
      </button>
      <span role="status" className="muted">
        {message}
      </span>
    </span>
  );
}
export function BookmarkButton({
  href,
  title,
}: {
  href: string;
  title: string;
}) {
  return (
    <StudyAction
      label="Bookmark"
      payload={{ action: "bookmark", href, title }}
      success={() => "Saved to your study desk."}
    />
  );
}
export function FlashcardButton({
  front,
  back,
  sourceHref,
}: {
  front: string;
  back: string;
  sourceHref: string;
}) {
  return (
    <StudyAction
      label="Make a flashcard"
      payload={{ action: "card", front, back, sourceHref }}
      success={(result) =>
        result.added ? "Card added." : "Already on your study desk."
      }
    />
  );
}
export function AddTermsButton({
  terms,
  sourceHref,
}: {
  terms: { front: string; back: string }[];
  sourceHref: string;
}) {
  return (
    <StudyAction
      label="Add these terms to my cards"
      payload={{
        action: "cards",
        cards: terms.map((term) => ({ ...term, sourceHref })),
      }}
      success={(result) =>
        result.added
          ? `Added ${result.added} cards to your study desk.`
          : "These terms are already on your study desk."
      }
    />
  );
}
export function CompleteLessonButton({
  slug,
  topics = [],
}: {
  slug: string;
  topics?: readonly TopicContext[];
}) {
  const accounts = useAccountAvailability();
  const [course, lessonSlug] = slug.split("/");
  if (!accounts && course && lessonSlug)
    return (
      <GuestCompleteLesson course={course} slug={lessonSlug} topics={topics} />
    );
  return (
    <StudyAction
      label="Mark complete"
      payload={{ action: "complete", lessonSlug: slug }}
      success={() => "Lesson marked complete."}
    />
  );
}
