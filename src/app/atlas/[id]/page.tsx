import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { atlasHref } from "@/lib/atlas-location";
import { Suspense } from "react";
import {
  AtlasRecordActions,
  AtlasRelatedRecords,
} from "@/components/learning/atlas-record-actions";
import { lessons } from "@/content/curriculum";
import { getDisease } from "@/content/diseases";
import { topicContexts } from "@/content/topic-paths";
import { AlveolusSchematic } from "@/components/diagrams";
import {
  BookmarkButton,
  FlashcardButton,
} from "@/components/learning/study-actions";
import { EditorialNote, References } from "@/components/prose";
import { anatomyRecords, getAnatomy } from "@/content/anatomy";
import { isIndexable } from "@/lib/editorial";

type Params = { id: string };

export function generateStaticParams() {
  return anatomyRecords.map((record) => ({ id: record.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const record = getAnatomy(id);
  if (!record) return {};
  return {
    title: record.name,
    description: record.location,
    robots: isIndexable(record) ? undefined : { index: false, follow: true },
  };
}

export default async function AnatomyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const record = getAnatomy(id);
  if (!record) notFound();
  const relatedDiseases = record.diseases
    .map(getDisease)
    .filter((disease) => disease !== undefined);
  const lessonSources = lessons.map((lesson) => ({
    href: `/academy/${lesson.course}/${lesson.slug}`,
    title: lesson.title,
  }));
  const fields: [string, string | null][] = [
    ["Location", record.location],
    ["Composition", record.composition],
    ["Function", record.function],
    ["Arterial supply", record.arterial],
    ["Venous drainage", record.venous],
    ["Innervation", record.innervation],
    ["Lymphatic drainage", record.lymphatic],
    ["Clinical significance", record.clinical],
    ["Respiratory therapy relevance", record.respiratoryRelevance],
  ];
  return (
    <article className="section wrap reading">
      <p className="kicker">{record.system}</p>
      <h1>{record.name}</h1>
      <EditorialNote editorial={record.editorial} />
      <p className="meta">
        {record.latin ? <span>Latin: {record.latin}</span> : null}
        {record.fma ? <span>{record.fma}</span> : null}
        {record.uberon ? <span>{record.uberon}</span> : null}
        <span>
          {record.sex === "male" ? "Adult male mesh" : "No sex-specific mesh"}
        </span>
      </p>
      <BookmarkButton href={`/atlas/${record.id}`} title={record.name} />
      <FlashcardButton
        front={record.name}
        back={record.location}
        sourceHref={`/atlas/${record.id}`}
      />
      {record.mesh ? (
        <Suspense
          fallback={
            <p className="actions">
              <Link
                className="btn"
                href={atlasHref({ structure: record.id, view: "3d" })}
              >
                Open {record.name.toLowerCase()} in 3D
              </Link>
              <Link href="/atlas?mode=practice">Practice anatomy</Link>
            </p>
          }
        >
          <AtlasRecordActions
            id={record.id}
            name={record.name}
            lessonSources={lessonSources}
            topics={topicContexts}
          />
        </Suspense>
      ) : (
        <>
          <Suspense fallback={null}>
            <AtlasRecordActions
              id={record.id}
              name={record.name}
              hasMesh={false}
              lessonSources={lessonSources}
              topics={topicContexts}
            />
          </Suspense>
          <p className="banner">{record.geometryNote}</p>
        </>
      )}
      {record.id === "text-alveolus" ? <AlveolusSchematic /> : null}
      {record.synonyms.length ? (
        <p>Also called: {record.synonyms.join(", ")}.</p>
      ) : null}
      {fields.map(([label, value]) =>
        value ? (
          <section key={label}>
            <h2>{label}</h2>
            <p>{value}</p>
          </section>
        ) : null,
      )}
      {record.relationships.length ? (
        <section>
          <h2>Relationships</h2>
          <ul>
            {record.relationships.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {record.related.length ? (
        <section>
          <h2>Related structures</h2>
          <Suspense
            fallback={
              <ul>
                {record.related.map((item) => {
                  const related = getAnatomy(item);
                  return (
                    <li key={item}>
                      {related ? (
                        <Link href={`/atlas/${related.id}`}>
                          {related.name}
                        </Link>
                      ) : (
                        item
                      )}
                    </li>
                  );
                })}
              </ul>
            }
          >
            <AtlasRelatedRecords
              records={record.related.map((id) => {
                const related = getAnatomy(id);
                return {
                  id,
                  name: related?.name ?? id,
                  available: Boolean(related),
                };
              })}
              lessonSources={lessonSources}
              topics={topicContexts}
            />
          </Suspense>
        </section>
      ) : null}
      {relatedDiseases.length ? (
        <section>
          <h2>Related diseases</h2>
          <ul>
            {relatedDiseases.map((disease) => (
              <li key={disease.slug}>
                <Link href={`/diseases/${disease.slug}`}>{disease.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <p className="muted">{record.geometryNote}</p>
      <References references={record.references} />
    </article>
  );
}

export const revalidate = 3600;
