"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import {
  findTopicPosition,
  topicStepHref,
  type TopicContext,
} from "@/lib/topic-navigation";
import "@/styles/topic-trail.css";

export function TopicTrail({
  topics,
  footer = false,
  inLesson = false,
}: {
  topics: TopicContext[];
  footer?: boolean;
  inLesson?: boolean;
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
  // Lessons put their topic continuation beside the course continuation, so
  // learners can choose either path without a second footer duplicate.
  if (!context || (footer && /^\/academy\/[^/]+\/[^/]+$/.test(pathname)))
    return null;
  const { topic, index, next } = context;
  const from = pathname.startsWith("/academy/")
    ? pathname + (params.size ? `?${params}` : "") + hash
    : undefined;
  return (
    <nav
      className={`topic-trail${inLesson ? " topic-trail--inline" : ""}`}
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
      {next ? (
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
