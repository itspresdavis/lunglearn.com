import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { getTopicPath, topicPaths } from "@/content/topic-paths";
import { topicStepHref } from "@/lib/topic-navigation";
import "@/styles/study-courses.css";

export function generateStaticParams() {
  return topicPaths.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const topic = getTopicPath((await params).slug);
  return {
    title: topic?.title ?? "Study topic",
    alternates: { canonical: topic ? `/topics/${topic.slug}` : "/topics" },
    robots: { index: false, follow: true },
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const topic = getTopicPath((await params).slug);
  if (!topic) notFound();

  return (
    <article className="section wrap-wide study-pathway">
      <Link className="study-back" href="/topics">
        <Icon name="back" size={17} /> All topics
      </Link>
      <header className="study-topic-intro">
        <h1>{topic.title}</h1>
        <p>{topic.summary}</p>
        <p className="study-topic-review">
          <Icon name="info" size={17} />
          Educational drafts · Clinical review pending
        </p>
      </header>
      <div className="study-pathway-layout">
        <section aria-labelledby="sequence-title">
          <div className="study-catalog-directory-heading">
            <h2 id="sequence-title">Study sequence</h2>
            <p>{topic.steps.length} steps</p>
          </div>
          <ol className="study-pathway-steps" role="list">
            {topic.steps.map((step, index) => (
              <li key={step.href} id={`step-${index + 1}`}>
                <Link
                  href={topicStepHref(topic.slug, step.href)}
                  aria-labelledby={`step-title-${index + 1}`}
                  aria-describedby={`step-description-${index + 1}`}
                >
                  <span className="study-pathway-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <p className="study-pathway-stage">{step.stage}</p>
                    <h3 id={`step-title-${index + 1}`}>{step.title}</h3>
                    <p id={`step-description-${index + 1}`}>{step.purpose}</p>
                  </div>
                  <Icon name="arrow" size={21} />
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <aside className="study-pathway-aside">
          <nav aria-label="In this topic">
            <h2>Jump to a step</h2>
            <ol>
              {topic.steps.map((step, index) => (
                <li key={step.href}>
                  <a href={`#step-${index + 1}`}>{step.stage}</a>
                </li>
              ))}
            </ol>
          </nav>
          {topic.patient && (
            <section>
              <h2>Patient guide</h2>
              <Link href={topic.patient.href}>{topic.patient.title}</Link>
            </section>
          )}
          {topic.resources?.length ? (
            <section>
              <h2>Explore further</h2>
              <ul>
                {topic.resources.map((resource) => (
                  <li key={resource.href}>
                    <Link href={resource.href}>{resource.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
      <nav className="study-pathway-related" aria-label="Other topics">
        <h2>Other topics</h2>
        <div className="study-catalog-footer">
          {topicPaths
            .filter((item) => item.slug !== topic.slug)
            .map((item) => (
              <Link key={item.slug} href={`/topics/${item.slug}`}>
                {item.title} <Icon name="arrow" size={17} />
              </Link>
            ))}
        </div>
      </nav>
    </article>
  );
}
