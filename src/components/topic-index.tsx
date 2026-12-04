import Link from "next/link";
import { topicPaths } from "@/content/topic-paths";
import { Icon } from "@/components/ui/icon";

export function TopicIndex({ showSteps = false }: { showSteps?: boolean }) {
  const Heading = showSteps ? "h2" : "h3";
  return (
    <ol className="topic-index" role="list">
      {topicPaths.map((topic, index) => (
        <li key={topic.slug}>
          <Link href={`/topics/${topic.slug}`}>
            {!showSteps ? (
              <span className="topic-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            ) : null}
            <div>
              <Heading>{topic.title}</Heading>
              <p>{topic.summary}</p>
              {showSteps ? (
                <span className="study-topic-count">
                  {topic.steps.length}{" "}
                  {topic.steps.length === 1 ? "step" : "steps"}
                </span>
              ) : null}
            </div>
            <Icon name="arrow" size={22} />
          </Link>
        </li>
      ))}
    </ol>
  );
}
