import Link from "next/link";
import { findLesson } from "@/content/curriculum";
import { topicPaths } from "@/content/topic-paths";
import { Icon } from "@/components/ui/icon";
import { topicStepHref } from "@/lib/topic-navigation";

export function TopicIndex() {
  return (
    <ol className="topic-index" role="list">
      {topicPaths.map((topic, index) => (
        <li key={topic.slug}>
          <Link href={`/topics/${topic.slug}`}>
            <span className="topic-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h3>{topic.title}</h3>
              <p>{topic.summary}</p>
            </div>
            <Icon name="arrow" size={22} />
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function TopicStudyDirectory() {
  return (
    <ol className="study-topic-directory" role="list">
      {topicPaths.map((topic) => {
        const [first] = topic.steps;
        const lesson =
          first.kind === "lesson" ? findLesson(first.id) : undefined;
        const titleId = `study-topic-${topic.slug}`;
        const action = first.kind === "lesson" ? "Start lesson" : first.action;
        const outline = `View ${topic.steps.length} ${topic.steps.length === 1 ? "step" : "steps"}`;

        return (
          <li key={topic.slug}>
            <article className="study-topic-entry" aria-labelledby={titleId}>
              <div className="study-topic-description">
                <h2 id={titleId}>{topic.title}</h2>
                <p>{topic.summary}</p>
              </div>
              <div className="study-topic-next">
                <p className="study-topic-first-activity">
                  <strong>{first.title}</strong>
                  {lesson && <span>{lesson.minutes} min</span>}
                </p>
                <div className="study-topic-actions">
                  <Link
                    className="btn"
                    href={topicStepHref(topic.slug, first.href)}
                    aria-label={`${action}: ${first.title} (${topic.title})`}
                  >
                    {action} <Icon name="arrow" size={16} />
                  </Link>
                  <Link
                    href={`/topics/${topic.slug}`}
                    aria-label={`${outline}: ${topic.title}`}
                  >
                    {outline}
                  </Link>
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
