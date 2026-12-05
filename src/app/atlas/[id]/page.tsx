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
import { TopicTrail } from "@/components/learning/topic-trail";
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

const oppositeMainBronchus: Record<string, string | undefined> = {
  "fma-68418": "fma-7396",
  "fma-7396": "fma-68418",
};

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
  const comparison = relatedRecords.find(
    (related) =>
      related.id === oppositeMainBronchus[id] && hasAnatomyPlate(related.id),
  );
  const comparisonRecords = comparison
    ? id === "fma-68418"
      ? [record, comparison]
      : [comparison, record]
    : [];
  const [commonName, ...otherNames] = record.synonyms;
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
    record.latin ||
    record.fma ||
    record.uberon ||
    record.mesh ||
    otherNames.length;

  return (
    <article className={`section wrap-wide ${styles.record}`}>
      <header className={styles.header}>
        <Suspense
          fallback={
            <AtlasRecordActionLinks {...studyActionProps} placement="return" />
          }
        >
          <AtlasRecordActions {...studyActionProps} placement="return" />
        </Suspense>
        <h1>{record.name}</h1>
        {commonName && <p className={styles.names}>Also called {commonName}</p>}
        <div className={styles.reviewLine}>
          {record.editorial.status === "clinical_review_required" ? (
            <p className={styles.status}>
              <Icon name="info" size={15} /> Clinical review pending
            </p>
          ) : (
            <EditorialNote editorial={record.editorial} />
          )}
          {record.references.length > 0 && (
            <a href="#anatomy-sources">Sources</a>
          )}
        </div>
      </header>

      <div className={styles.studyLayout} data-figure={hasFigure}>
        {hasFigure && (
          <div className={styles.figure}>
            {comparison && (
              <details className={styles.compare}>
                <summary>Compare both main bronchi</summary>
                <p className={styles.orientation}>
                  Front view. The model’s right is on your left.
                </p>
                <div className={styles.compareGrid}>
                  {comparisonRecords.map((entry) => (
                    <section key={entry.id} className={styles.compareItem}>
                      <h2>{entry.name}</h2>
                      <AnatomyPlate id={entry.id} name={entry.name} compact />
                      <p>{entry.location}</p>
                    </section>
                  ))}
                </div>
                <p className={styles.compareCoverage}>
                  {comparisonRecords[0].geometryNote}
                </p>
                <div className={styles.compareLink}>
                  <Suspense
                    fallback={
                      <Link href={`/atlas/${comparison.id}`}>
                        Read the {comparison.name.toLowerCase()} record
                      </Link>
                    }
                  >
                    <AtlasRelatedRecords
                      records={[
                        {
                          id: comparison.id,
                          name: `Read the ${comparison.name.toLowerCase()} record`,
                          available: true,
                        },
                      ]}
                      lessonSources={lessonSources}
                      topics={topicContexts}
                    />
                  </Suspense>
                </div>
              </details>
            )}
            {hasDiagram ? (
              <AlveolusSchematic />
            ) : (
              <div className={styles.featuredPlate}>
                <AnatomyPlate
                  id={id}
                  name={record.name}
                  showOrientation={Boolean(comparison)}
                />
              </div>
            )}
          </div>
        )}

        <div className={styles.studyMain}>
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
            {(recallAnswer || relatedRecords.length > 0) && (
              <div className={styles.studyShortcuts}>
                {recallAnswer && (
                  <a href="#structure-recall">Check your recall</a>
                )}
                {relatedRecords.length > 0 && (
                  <a href="#related-anatomy">Related structures</a>
                )}
              </div>
            )}
          </section>
          {record.relationships.length > 0 && (
            <section className={styles.observations}>
              <h2>What to notice</h2>
              <ul>
                {record.relationships.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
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
          <Suspense fallback={null}>
            <TopicTrail topics={topicContexts} />
          </Suspense>
          {relatedRecords.length > 0 && (
            <nav className={styles.related} aria-labelledby="related-anatomy">
              <h2 id="related-anatomy">Related structures</h2>
              <Suspense
                fallback={
                  <ul>
                    {relatedRecords.map(({ id, name }) => (
                      <li key={id}>
                        <Link href={`/atlas/${id}`}>
                          {name}
                          <Icon name="arrow" size={15} />
                        </Link>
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
            </nav>
          )}
          <Suspense
            fallback={
              <AtlasRecordActionLinks {...studyActionProps} placement="study" />
            }
          >
            <AtlasRecordActions {...studyActionProps} placement="study" />
          </Suspense>
        </div>
      </div>

      {(record.clinical ||
        record.respiratoryRelevance ||
        anatomicalDetails.length > 0) && (
        <div className={styles.continueStudy}>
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
              {otherNames.length > 0 && (
                <div>
                  <dt>Other names</dt>
                  <dd>{otherNames.join(", ")}</dd>
                </div>
              )}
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
        <div id="anatomy-sources" className={styles.referenceLinks}>
          <References references={record.references} />
        </div>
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
