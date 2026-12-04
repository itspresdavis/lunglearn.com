import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { topicStepHref } from "@/lib/topic-navigation";

type PreviewPath = {
  slug: string;
  title: string;
  summary: string;
  steps: readonly { title: string; href: string }[];
};

export function PathPreview({ paths }: { paths: readonly PreviewPath[] }) {
  if (!paths.length) return null;
  return (
    <ul className="path-preview" role="list">
      {paths.map((path) => {
        const firstStep = path.steps[0];
        const overview = `/topics/${path.slug}`;
        return (
          <li key={path.slug}>
            <div>
              <h3>
                <Link href={overview}>{path.title}</Link>
              </h3>
              <p>{path.summary}</p>
            </div>
            {firstStep && (
              <Link
                href={topicStepHref(path.slug, firstStep.href)}
                className="path-preview-start"
                aria-label={`Start ${path.title} with ${firstStep.title}`}
              >
                Start <Icon name="arrow" size={17} />
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
