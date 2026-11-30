import Link from "next/link";
import { topicPaths } from "@/content/topic-paths";
import { Icon } from "@/components/ui/icon";

export function TopicIndex() {
  return (
    <ol className="topic-index">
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
