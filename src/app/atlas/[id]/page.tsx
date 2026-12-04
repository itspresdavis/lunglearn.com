import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AnatomyPlate, hasAnatomyPlate } from "@/components/anatomy-plate";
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
  const hasFigure = hasDiagram || hasAnatomyPlate(record.id);
  const hasIdentifiers =
    record.latin || record.fma || record.uberon || record.mesh;

  return (
    <article className={`section wrap-wide ${styles.record}`}>
      <header className={styles.header}>
        <h1>{record.name}</h1>
        {record.synonyms.length > 0 && (
          <p className={styles.names}>
            Also called {record.synonyms.join(", ")}
          </p>
        )}
        {record.editorial.status === "clinical_review_required" ? (
          <p className={styles.status}>
            <Icon name="info" size={15} /> Clinical review pending
          </p>
        ) : (
          <EditorialNote editorial={record.editorial} />
        )}
        <Suspense fallback={<AtlasRecordActionLinks {...studyActionProps} />}>
          <AtlasRecordActions {...studyActionProps} />
        </Suspense>
      </header>

      <div className={styles.studyLayout} data-figure={hasFigure}>
        <section className={styles.summary} aria-label="Structure overview">
          <dl>
            <div>
              <dt>
                {record.editorial.contentClass === "anatomy_identity"
                  ? "Reference structure"
                  : "Where it is"}
              </dt>
              <dd>{record.location}</dd>
            </div>
            {record.function && (
              <div>
                <dt>What it does</dt>
                <dd>{record.function}</dd>
              </div>
            )}
          </dl>
        </section>

        {hasFigure && (
          <div className={styles.figure}>
            {hasDiagram ? (
              <AlveolusSchematic />
            ) : (
              <AnatomyPlate id={id} name={record.name} />
            )}
          </div>
        )}

        <div className={styles.body}>
          {record.relationships.length > 0 && (
            <section>
              <h2>What to notice</h2>
              <ul>
                {record.relationships.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {(record.clinical || record.respiratoryRelevance) && (
            <section>
              <h2>In respiratory care</h2>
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

      {(recallAnswer || relatedRecords.length > 0) && (
        <div className={styles.continueStudy}>
          {recallAnswer && (
            <section
              className={styles.recall}
              aria-labelledby="structure-recall"
            >
              <h2 id="structure-recall">Check your recall</h2>
              <p>
                {record.function
                  ? "What does this structure do?"
                  : "Name a nearby structure or describe a connection."}
              </p>
              <details className={styles.detail}>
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
        </div>
      )}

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
          <summary>
            {hasIdentifiers
              ? "Model coverage and identifiers"
              : "Model coverage"}
          </summary>
          <p>{record.geometryNote}</p>
          {hasIdentifiers && (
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
              {record.mesh && (
                <div>
                  <dt>Model reference</dt>
                  <dd>
                    {record.sex === "male"
                      ? "Adult male"
                      : record.sex === "female"
                        ? "Adult female"
                        : "Adult reference"}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </details>
        <References references={record.references} />
        {record.editorial.status === "clinical_review_required" && (
          <p className={styles.version}>
            {record.editorial.author} · Version {record.editorial.version}
          </p>
        )}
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
