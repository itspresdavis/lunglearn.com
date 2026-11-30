"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  findTopicPosition,
  topicStepHref,
  type TopicContext,
} from "@/lib/topic-navigation";

export function TopicTrail({
  topics,
  footer = false,
}: {
  topics: TopicContext[];
  footer?: boolean;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const position = findTopicPosition(topics, params.get("topic"), pathname);
  if (!position) return null;
  const { topic, index, next } = position;
  return (
    <nav
      className="topic-trail"
      aria-label={footer ? "Continue your topic path" : "Your topic path"}
    >
      <div>
        <Link href={`/topics/${topic.slug}`}>{topic.title}</Link>
        <span>
          Step {index + 1} of {topic.steps.length} · {topic.steps[index].stage}
        </span>
      </div>
      {next ? (
        <Link href={topicStepHref(topic.slug, next.href)}>
          Next: {next.stage} →
        </Link>
      ) : (
        <Link href={`/topics/${topic.slug}`}>Return to topic →</Link>
      )}
    </nav>
  );
}
