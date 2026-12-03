import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Blocks, EditorialNote, References } from "@/components/prose";
import { getReferenceArticle, referenceArticles } from "@/content/tools";

type Params = { slug: string };

export function generateStaticParams() {
  return referenceArticles
    .filter(isPubliclyReadableItem)
    .map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getReferenceArticle(slug);
  if (!isPubliclyReadableItem(article)) return {};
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
  if (!isPubliclyReadableItem(article)) notFound();
  return (
    <article className="section wrap reading">
      <h1>{article.title}</h1>
      <EditorialNote item={article} />
      <Blocks blocks={article.blocks} />
      <References references={article.references} />
    </article>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;
