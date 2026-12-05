"use client";

import Link from "next/link";
import {
  Suspense,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import {
  findTopicFollowUp,
  findTopicPosition,
  topicStepHref,
  type TopicContext,
} from "@/lib/topic-navigation";
import "@/styles/topic-trail.css";

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function HydratedTopicTrail({
  topics,
  footer,
}: {
  topics: TopicContext[];
  footer?: boolean;
}) {
  // The shared layout persists during navigation. Its route-specific server
  // markup can otherwise be hydrated with the destination's pathname.
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot,
  );
  if (!hydrated) return null;

  // Keep the search parameter boundary out of the initial server markup.
  return (
    <Suspense fallback={null}>
      <TopicTrail topics={topics} footer={footer} />
    </Suspense>
  );
}

export function TopicTrail({
  topics,
  footer = false,
  inLesson = false,
  fallback,
}: {
  topics: TopicContext[];
  footer?: boolean;
  inLesson?: boolean;
  fallback?: ReactNode;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [pathname]);
  const lesson = /^\/academy\/[^/]+\/[^/]+$/.test(pathname);
  const anatomyRecord = /^\/atlas\/[^/]+$/.test(pathname);
  if (footer && (lesson || anatomyRecord)) return null;
  const inline = inLesson || anatomyRecord;
  const search = params.size ? `?${params}` : "";
  const slug = params.get("topic");
  const followUp = findTopicFollowUp(topics, slug, pathname, search);
  const position = followUp
    ? null
    : findTopicPosition(topics, slug, pathname, search);
  const sourcePosition =
    !followUp &&
    !position &&
    (pathname === "/atlas" || pathname.startsWith("/atlas/")) &&
    params.get("from")?.startsWith("/academy/")
      ? findTopicPosition(topics, params.get("topic"), params.get("from")!)
      : null;
  const context = position ?? sourcePosition;
  const topic = followUp ?? context?.topic;
  if (!topic) return fallback ?? null;
  const next = context?.next;
  const description = followUp
    ? "Follow-up activity"
    : sourcePosition
      ? `Anatomy linked from ${sourcePosition.topic.steps[sourcePosition.index].title}`
      : context &&
        `Step ${context.index + 1} of ${topic.steps.length} · ${topic.steps[context.index].stage}`;
  const lessonHeading = lesson && !inLesson;
  const from = pathname.startsWith("/academy/")
    ? pathname + search + hash
    : undefined;
  return (
    <nav
      className={`topic-trail${inline ? " topic-trail--inline" : ""}${lessonHeading ? " topic-trail--lesson-heading wrap" : ""}`}
      aria-label={
        footer || inline ? "Continue your topic path" : "Your topic path"
      }
    >
      <div>
        <Link href={`/topics/${topic.slug}`}>{topic.title}</Link>
        <span>{description}</span>
      </div>
      {lessonHeading || followUp ? null : next ? (
        <Link href={topicStepHref(topic.slug, next.href, from)}>
          Next in topic: {next.title} <Icon name="arrow" size={17} />
        </Link>
      ) : topic.followUp ? (
        <Link
          href={topicStepHref(
            topic.slug,
            topic.followUp.href,
            from ?? params.get("from") ?? undefined,
          )}
        >
          {topic.followUp.title} <Icon name="arrow" size={17} />
        </Link>
      ) : (
        <Link href={`/topics/${topic.slug}`}>
          Return to topic <Icon name="arrow" size={17} />
        </Link>
      )}
    </nav>
  );
}
