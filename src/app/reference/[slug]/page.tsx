import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Blocks, EditorialNote, References } from "@/components/prose";
import { Icon } from "@/components/ui/icon";
import { abgLab } from "@/content/abg-lab";
import { getReferenceArticle, referenceArticles } from "@/content/tools";
import { ventilationLab } from "@/content/ventilation-lab";
import styles from "@/styles/reference-reading.module.css";

type Params = { slug: string };

const practiceByArticle: Partial<
  Record<
    string,
    {
      lab: typeof ventilationLab | typeof abgLab;
      label: string;
      description: string;
    }
  >
> = {
  waveforms: {
    lab: ventilationLab,
    label: "Open the ventilation lab",
    description:
      "Compare pressure, flow, and volume traces in a teaching model, then explain what changed.",
  },
  "reference-intervals": {
    lab: abgLab,
    label: "Open the ABG lab",
    description:
      "Use the teaching intervals as you work through fictional blood-gas samples.",
  },
};

export function generateStaticParams() {
  return referenceArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getReferenceArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    alternates: { canonical: `/reference/${article.slug}` },
    robots: { index: isIndexable(article), follow: true },
  };
}

export default async function ReferenceArticlePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const article = getReferenceArticle(slug);
  if (!article) notFound();
  const practice = practiceByArticle[article.slug];
  const showPractice = practice && isPubliclyReadableItem(practice.lab);
  const hasSources = article.references.length > 0;
  return (
    <article className="section wrap reading">
      <header className={styles.heading}>
        <h1>{article.title}</h1>
        <p>{article.description}</p>
      </header>
      <EditorialNote editorial={article.editorial} />
      {(hasSources || showPractice) && (
        <nav
          className={`${styles.shortcuts} no-print`}
          aria-label="In this reference"
        >
          {hasSources && <a href="#references">Sources</a>}
          {showPractice && <a href="#practice">Practice this skill</a>}
        </nav>
      )}
      <Blocks blocks={article.blocks} />
      {hasSources && (
        <section
          className={styles.sources}
          id="references"
          aria-labelledby="references-title"
          tabIndex={-1}
        >
          <References id="references-title" references={article.references} />
        </section>
      )}
      {showPractice && (
        <section
          className={`${styles.practice} no-print`}
          id="practice"
          aria-labelledby="reference-practice-title"
          tabIndex={-1}
        >
          <h2 id="reference-practice-title">Practice this skill</h2>
          <p>{practice.description}</p>
          <Link className={styles.utilityLink} href={practice.lab.href}>
            {practice.label} <Icon name="chevron" size={16} />
          </Link>
        </section>
      )}
      <footer className={`${styles.articleEnd} no-print`}>
        <Link className={styles.utilityLink} href="/reference">
          <Icon name="back" size={16} /> All clinical references
        </Link>
      </footer>
    </article>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;
