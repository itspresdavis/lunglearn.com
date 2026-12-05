import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StudyPathShare } from "@/components/learning/study-path-share";
import { Icon } from "@/components/ui/icon";
import { getTopicPath, topicPaths } from "@/content/topic-paths";
import { siteShareImage } from "@/lib/site-social";
import { topicStepHref } from "@/lib/topic-navigation";
import "@/styles/study-courses.css";
import "@/styles/topic-workspace.css";

export function generateStaticParams() {
  return topicPaths.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const topic = getTopicPath((await params).slug);
  const canonical = topic ? `/topics/${topic.slug}` : "/topics";
  return {
    title: topic?.title ?? "Study topic",
    description: topic?.summary,
    alternates: { canonical },
    robots: { index: false, follow: true },
    ...(topic && {
      openGraph: {
        type: "website",
        siteName: "Lung Learn",
        title: `${topic.title} study path · Lung Learn`,
        description: topic.summary,
        url: canonical,
        images: [siteShareImage],
      },
    }),
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const topic = getTopicPath((await params).slug);
  if (!topic) notFound();
  const [firstStep] = topic.steps;

  return (
    <article className="section wrap-wide study-pathway">
      <Link className="study-back" href="/topics">
        <Icon name="back" size={17} /> All topics
      </Link>
      <header className="study-topic-intro">
        <h1>{topic.title}</h1>
        <p>{topic.summary}</p>
        {firstStep && (
          <div className="study-pathway-start">
            <Link
              className="btn"
              href={topicStepHref(topic.slug, firstStep.href)}
              aria-describedby="first-topic-step"
            >
              Start studying <Icon name="arrow" size={18} />
            </Link>
            <p id="first-topic-step">{firstStep.title}</p>
          </div>
        )}
        <p className="study-topic-review">
          <Icon name="info" size={17} />
          Educational drafts · Clinical review pending
        </p>
      </header>
      <div className="study-pathway-layout">
        <section aria-labelledby="sequence-title">
          <div className="study-catalog-directory-heading">
            <h2 id="sequence-title">Study steps</h2>
            <p>
              {topic.steps.length} {topic.steps.length === 1 ? "step" : "steps"}
            </p>
          </div>
          <ol className="study-pathway-steps" role="list">
            {topic.steps.map((step, index) => (
              <li key={step.href} id={`step-${index + 1}`}>
                <span className="study-pathway-number" aria-hidden="true">
                  {index + 1}
                </span>
                <Link href={topicStepHref(topic.slug, step.href)}>
                  <div>
                    <p className="study-pathway-stage">{step.stage}</p>
                    <h3>{step.title}</h3>
                    <p>{step.purpose}</p>
                  </div>
                  <Icon name="arrow" size={21} />
                </Link>
              </li>
            ))}
          </ol>
          {topic.followUp && (
            <section
              className="study-pathway-follow-up"
              aria-labelledby="topic-follow-up-title"
            >
              <h2 id="topic-follow-up-title">Keep studying</h2>
              <Link
                className="btn"
                href={topicStepHref(topic.slug, topic.followUp.href)}
              >
                {topic.followUp.title} <Icon name="arrow" size={17} />
              </Link>
            </section>
          )}
        </section>
        <aside className="study-pathway-aside" aria-label="Related resources">
          {topic.patient && (
            <section aria-labelledby="topic-patient-title">
              <h2 id="topic-patient-title">Patient guide</h2>
              <Link href={topic.patient.href}>
                {topic.patient.title} <Icon name="arrow" size={16} />
              </Link>
            </section>
          )}
          {topic.resources?.length ? (
            <section aria-labelledby="topic-resources-title">
              <h2 id="topic-resources-title">Explore further</h2>
              <ul>
                {topic.resources.map((resource) => (
                  <li key={resource.href}>
                    <Link href={resource.href}>
                      {resource.title} <Icon name="arrow" size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <StudyPathShare
            url={
              new URL(
                `/topics/${topic.slug}`,
                process.env.NEXT_PUBLIC_SITE_URL || "https://lunglearn.com",
              ).href
            }
          />
          <nav
            className="study-pathway-related"
            aria-labelledby="topic-related-title"
          >
            <h2 id="topic-related-title">Other topics</h2>
            <ul>
              {topicPaths
                .filter((item) => item.slug !== topic.slug)
                .map((item) => (
                  <li key={item.slug}>
                    <Link href={`/topics/${item.slug}`}>
                      {item.title} <Icon name="arrow" size={16} />
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        </aside>
      </div>
    </article>
  );
}
