/** Small serializable navigation model; contains no clinical content or answers. */
export type TopicContext = {
  slug: string;
  title: string;
  steps: { title: string; stage: string; href: string }[];
};

export function topicStepHref(topic: string, href: string) {
  return `${href}?${new URLSearchParams({ topic })}`;
}

export function findTopicPosition(
  topics: TopicContext[],
  slug: string | null,
  pathname: string,
) {
  const topic = topics.find((item) => item.slug === slug);
  if (!topic) return null;
  const index = topic.steps.findIndex((step) => step.href === pathname);
  return index < 0 ? null : { topic, index, next: topic.steps[index + 1] };
}
