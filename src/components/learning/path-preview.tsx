import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import { topicStepHref } from "@/lib/topic-navigation";

type PreviewPath = {
  slug: string;
  title: string;
  summary: string;
  steps: readonly { title: string; href: string }[];
  icon?: IconName;
};

export function PathPreview({ paths }: { paths: readonly PreviewPath[] }) {
  if (!paths.length) return null;
  return (
    <ul className="home-topic-list" role="list">
      {paths.map((path) => {
        const firstStep = path.steps[0];
        return (
          <li key={path.slug}>
            <Link
              href={
                firstStep
                  ? topicStepHref(path.slug, firstStep.href)
                  : `/topics/${path.slug}`
              }
            >
              <span className="home-topic-icon">
                <Icon name={path.icon ?? "book"} size={25} />
              </span>
              <span>
                <strong>{path.title}</strong>
                <span className="home-topic-summary">{path.summary}</span>
              </span>
              <Icon name="arrow" size={18} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
