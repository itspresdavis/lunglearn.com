/** Small serializable navigation model; contains no clinical content or answers. */
export type TopicFollowUp = { title: string; href: string };

export type TopicContext = {
  slug: string;
  title: string;
  steps: { title: string; stage: string; href: string }[];
  followUp?: TopicFollowUp;
};

export type LessonSource = { href: string; title: string };

/** Navigation never accepts an external URL, protocol-relative URL or backslash. */
export function internalLearningUrl(value: unknown): URL | null {
  if (
    typeof value !== "string" ||
    value.length > 2000 ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u001f\u007f]/.test(value)
  )
    return null;
  try {
    const url = new URL(value, "https://lunglearn.invalid");
    return url.origin === "https://lunglearn.invalid" ? url : null;
  } catch {
    return null;
  }
}

/** Only actual lesson paths supplied by the server may become return links. */
export function lessonReturnSource(
  value: unknown,
  lessons: readonly LessonSource[],
): LessonSource | null {
  const url = internalLearningUrl(value);
  if (!url || !/^\/academy\/[^/]+\/[^/]+$/.test(url.pathname)) return null;
  const lesson = lessons.find((item) => item.href === url.pathname);
  if (!lesson) return null;
  // A source link does not carry nested return destinations into the lesson.
  url.searchParams.delete("from");
  url.searchParams.delete("returnTo");
  return { ...lesson, href: url.pathname + url.search + url.hash };
}

export function topicStepHref(topic: string, href: string, from?: string) {
  const url = internalLearningUrl(href);
  if (!url) return "/topics";
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(topic) && topic.length <= 80)
    url.searchParams.set("topic", topic);
  const source = internalLearningUrl(from);
  if (
    url.pathname.startsWith("/atlas") &&
    source &&
    /^\/academy\/[^/]+\/[^/]+$/.test(source.pathname)
  ) {
    source.searchParams.delete("from");
    source.searchParams.delete("returnTo");
    url.searchParams.set("from", source.pathname + source.search + source.hash);
  }
  return url.pathname + url.search + url.hash;
}

export function findTopicFollowUp(
  topics: readonly TopicContext[],
  slug: string | null,
  pathname: string,
  search = "",
) {
  const topic = topics.find((item) => item.slug === slug);
  const destination = internalLearningUrl(topic?.followUp?.href);
  const current = internalLearningUrl(pathname + search);
  if (!topic || !destination || current?.pathname !== destination.pathname)
    return null;
  // The Atlas path also serves exploration and guided study. Display format
  // can change within practice without leaving the follow-up activity.
  if (
    destination.searchParams.has("mode") &&
    current.searchParams.get("mode") !== destination.searchParams.get("mode")
  )
    return null;
  return topic;
}

export function findTopicPosition(
  topics: readonly TopicContext[],
  slug: string | null,
  pathname: string,
  search = "",
) {
  const topic = topics.find((item) => item.slug === slug);
  if (!topic) return null;
  const url = internalLearningUrl(pathname + search);
  if (!url) return null;
  let index = topic.steps.findIndex(
    (step) => internalLearningUrl(step.href)?.pathname === url.pathname,
  );
  if (index < 0 && url.pathname === "/atlas") {
    const structure = url.searchParams.get("structure");
    index = topic.steps.findIndex(
      (step) => step.href === `/atlas/${structure}`,
    );
    // Switching learning modes keeps the anatomical step, without placing a
    // practice answer or an unavailable text-only structure in the model URL.
    if (index < 0)
      index = topic.steps.findIndex((step) =>
        /^\/atlas\/fma-\d+$/.test(step.href),
      );
  }
  return index < 0 ? null : { topic, index, next: topic.steps[index + 1] };
}
