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
  const position = findTopicPosition(
    topics,
    params.get("topic"),
    pathname,
    params.size ? `?${params}` : "",
  );
  const sourcePosition =
    !position &&
    (pathname === "/atlas" || pathname.startsWith("/atlas/")) &&
    params.get("from")?.startsWith("/academy/")
      ? findTopicPosition(topics, params.get("topic"), params.get("from")!)
      : null;
  const context = position ?? sourcePosition;
  const lesson = /^\/academy\/[^/]+\/[^/]+$/.test(pathname);
  if (footer && lesson) return null;
  if (!context) return fallback ?? null;
  const { topic, index, next } = context;
  const lessonHeading = lesson && !inLesson;
  const from = pathname.startsWith("/academy/")
    ? pathname + (params.size ? `?${params}` : "") + hash
    : undefined;
  return (
    <nav
      className={`topic-trail${inLesson ? " topic-trail--inline" : ""}${lessonHeading ? " topic-trail--lesson-heading wrap" : ""}`}
      aria-label={
        footer || inLesson ? "Continue your topic path" : "Your topic path"
      }
    >
      <div>
        <Link href={`/topics/${topic.slug}`}>{topic.title}</Link>
        <span>
          {sourcePosition
            ? `Anatomy linked from ${topic.steps[index].title}`
            : `Step ${index + 1} of ${topic.steps.length} · ${topic.steps[index].stage}`}
        </span>
      </div>
      {lessonHeading ? null : next ? (
        <Link href={topicStepHref(topic.slug, next.href, from)}>
          Next in topic: {next.title} <Icon name="arrow" size={17} />
        </Link>
      ) : (
        <Link href={`/topics/${topic.slug}`}>
          Return to topic <Icon name="arrow" size={17} />
        </Link>
      )}
    </nav>
  );
}
