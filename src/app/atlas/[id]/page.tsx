import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  AtlasRecordActionLinks,
  AtlasRecordActions,
  AtlasRecordStudyTools,
  AtlasRelatedRecords,
} from "@/components/learning/atlas-record-actions";
import { lessons } from "@/content/curriculum";
import { getDisease } from "@/content/diseases";
import { topicContexts } from "@/content/topic-paths";
import { AlveolusSchematic } from "@/components/diagrams";
import { Icon } from "@/components/ui/icon";
import { EditorialNote, References } from "@/components/prose";
import { anatomyRecords, getAnatomy } from "@/content/anatomy";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import styles from "./structure.module.css";

type Params = { id: string };

export function generateStaticParams() {
  return anatomyRecords
    .filter(isPubliclyReadableItem)
    .map((record) => ({ id: record.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const record = getAnatomy(id);
  if (!isPubliclyReadableItem(record)) return {};
  return {
    title: record.name,
    description: record.location,
    alternates: { canonical: `/atlas/${record.id}` },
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
  if (!isPubliclyReadableItem(record)) notFound();
  const relatedDiseases = record.diseases
    .map(getDisease)
    .filter((disease) => disease !== undefined);
  const lessonSources = lessons
    .filter(isPubliclyReadableItem)
    .map((lesson) => ({
      href: `/academy/${lesson.course}/${lesson.slug}`,
      title: lesson.title,
    }));
  const relatedRecords = record.related
    .map(getAnatomy)
    .filter(isPubliclyReadableItem);
  const studyActionProps = {
    id: record.id,
    name: record.name,
    hasMesh: Boolean(record.mesh),
    lessonSources,
    topics: topicContexts,
  };
  const anatomicalDetails = [
    ["Composition", record.composition],
    ["Arterial supply", record.arterial],
    ["Venous drainage", record.venous],
    ["Innervation", record.innervation],
    ["Lymphatic drainage", record.lymphatic],
  ].filter(([, value]) => Boolean(value));
  const recallAnswer = record.function ?? record.relationships[0];
  const hasDiagram = record.id === "text-alveolus";
  const hasStudyRail = hasDiagram || recallAnswer || relatedRecords.length;

  return (
    <article className={`section wrap-wide ${styles.record}`}>
      <header className={styles.header}>
        <h1>{record.name}</h1>
        {record.synonyms.length > 0 && (
          <p className={styles.names}>
            Also called {record.synonyms.join(", ")}.
          </p>
        )}
        <Suspense fallback={<AtlasRecordActionLinks {...studyActionProps} />}>
          <AtlasRecordActions {...studyActionProps} />
        </Suspense>
        <EditorialNote editorial={record.editorial} />
      </header>

      <div className={hasStudyRail ? styles.studyLayout : styles.singleColumn}>
        <section className={styles.summary}>
          <h2>{record.function ? "Structure and function" : "Anatomy"}</h2>
          <dl>
            <div>
              <dt>
                {record.editorial.contentClass === "anatomy_identity"
                  ? "Reference structure"
                  : "Location"}
              </dt>
              <dd>{record.location}</dd>
            </div>
            {record.function && (
              <div>
                <dt>Function</dt>
                <dd>{record.function}</dd>
              </div>
            )}
          </dl>
        </section>

        {hasStudyRail ? (
          <aside
            className={styles.studyRail}
            aria-label="Practice and related anatomy"
          >
            {hasDiagram && <AlveolusSchematic />}
            {recallAnswer && (
              <section
                className={styles.recall}
                aria-labelledby="structure-recall"
              >
                <Icon name="practice" size={20} />
                <h2 id="structure-recall">Check your recall</h2>
                <p>
                  {record.function
                    ? "How would you explain this structure’s function from memory?"
                    : "Name a neighboring structure or describe a connection."}
                </p>
                <details className={styles.answer}>
                  <summary>Reveal an answer</summary>
                  <p>{recallAnswer}</p>
                </details>
              </section>
            )}
            {relatedRecords.length > 0 && (
              <section
                className={styles.related}
                aria-labelledby="related-anatomy"
              >
                <h2 id="related-anatomy">Related structures</h2>
                <Suspense
                  fallback={
                    <ul>
                      {relatedRecords.map(({ id, name }) => (
                        <li key={id}>
                          <Link href={`/atlas/${id}`}>{name}</Link>
                        </li>
                      ))}
                    </ul>
                  }
                >
                  <AtlasRelatedRecords
                    records={relatedRecords.map(({ id, name }) => ({
                      id,
                      name,
                      available: true,
                    }))}
                    lessonSources={lessonSources}
                    topics={topicContexts}
                  />
                </Suspense>
              </section>
            )}
          </aside>
        ) : null}

        <div className={styles.body}>
          {record.relationships.length > 0 && (
            <section>
              <h2>Anatomical relationships</h2>
              <ul>
                {record.relationships.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {(record.clinical || record.respiratoryRelevance) && (
            <section>
              <h2>Clinical context</h2>
              {record.clinical && <p>{record.clinical}</p>}
              {record.respiratoryRelevance && (
                <p>{record.respiratoryRelevance}</p>
              )}
            </section>
          )}

          {anatomicalDetails.length > 0 && (
            <details className={styles.detail}>
              <summary>More anatomical details</summary>
              <dl>
                {anatomicalDetails.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
        </div>
      </div>

      <div className={styles.sources}>
        {relatedDiseases.length > 0 && (
          <section>
            <h2>Related diseases</h2>
            <ul className={styles.relatedDiseases}>
              {relatedDiseases.map((disease) => (
                <li key={disease.slug}>
                  <Link href={`/diseases/${disease.slug}`}>
                    {disease.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <details
          className={styles.detail}
          open={record.mesh ? undefined : true}
        >
          <summary>Model coverage and identifiers</summary>
          <p>{record.geometryNote}</p>
          <dl className={styles.identifiers}>
            {record.latin && (
              <div>
                <dt>Latin name</dt>
                <dd>{record.latin}</dd>
              </div>
            )}
            {record.fma && (
              <div>
                <dt>FMA</dt>
                <dd>{record.fma}</dd>
              </div>
            )}
            {record.uberon && (
              <div>
                <dt>UBERON</dt>
                <dd>{record.uberon}</dd>
              </div>
            )}
            <div>
              <dt>Model reference</dt>
              <dd>
                {record.sex === "male"
                  ? "Adult male mesh"
                  : "No sex-specific mesh"}
              </dd>
            </div>
          </dl>
        </details>
        <References references={record.references} />
        <AtlasRecordStudyTools
          id={record.id}
          name={record.name}
          location={record.location}
        />
      </div>
    </article>
  );
}

export const revalidate = 3600;
