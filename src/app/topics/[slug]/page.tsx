import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopicPath, topicPaths } from "@/content/topic-paths";
import { topicStepHref } from "@/lib/topic-navigation";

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
    <article className="section wrap-wide editorial-page topic-page">
      <Link className="back-link" href="/topics">
        ← All topics
      </Link>
      <header className="editorial-heading">
        <h1>{topic.title}</h1>
        <p>{topic.summary}</p>
      </header>
      <p className="path-review">
        Educational drafts · Clinical review pending
      </p>
      <div className="topic-layout">
        <section aria-labelledby="sequence-title">
          <h2 id="sequence-title">Your study sequence</h2>
          <ol className="topic-steps">
            {topic.steps.map((step, index) => (
              <li key={step.href} id={`step-${index + 1}`}>
                <span className="topic-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{step.stage}</h3>
                  <Link
                    className="step-title"
                    href={topicStepHref(topic.slug, step.href)}
                  >
                    {step.title}
                  </Link>
                  <p>{step.purpose}</p>
                </div>
                <Link
                  className={index === 0 ? "btn" : "step-action"}
                  href={topicStepHref(topic.slug, step.href)}
                >
                  {step.action}
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <aside className="topic-aside">
          <nav aria-label="In this topic">
            <h2>In this topic</h2>
            {topic.steps.map((step, index) => (
              <a key={step.href} href={`#step-${index + 1}`}>
                {step.stage}
              </a>
            ))}
          </nav>
          <section>
            <h2>Use it your way</h2>
            <p>
              Follow the sequence, or open the resource you need. No account
              required.
            </p>
            <p className="path-small">
              Your position is carried in the link. It is not a saved completion
              record.
            </p>
          </section>
          {topic.patient && (
            <section>
              <h2>Patient perspective</h2>
              <Link href={topic.patient.href}>{topic.patient.title}</Link>
              <p>Plain-language education for patients and families.</p>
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
      <nav className="topic-related" aria-label="Continue exploring">
        <h2>Continue exploring</h2>
        {topicPaths
          .filter((item) => item.slug !== topic.slug)
          .map((item) => (
            <Link key={item.slug} href={`/topics/${item.slug}`}>
              {item.title}
            </Link>
          ))}
      </nav>
    </article>
  );
}
