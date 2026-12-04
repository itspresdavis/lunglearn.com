import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BookmarkButton,
  FlashcardButton,
} from "@/components/learning/study-actions";
import { EditorialNote, References } from "@/components/prose";
import { findLesson } from "@/content/curriculum";
import { diseases, getDisease } from "@/content/diseases";
import { getAnatomy } from "@/content/anatomy";
import { getMedication } from "@/content/medications";
import { getPatientGuide } from "@/content/patient-guides";
import styles from "@/styles/reference-reading.module.css";

type Params = { slug: string };

export function generateStaticParams() {
  return diseases.map((disease) => ({ slug: disease.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const disease = getDisease(slug);
  if (!disease) return {};
  return {
    title: disease.title,
    description: disease.definition,
    alternates: { canonical: "/diseases/" + disease.slug },
    robots: { index: isIndexable(disease), follow: true },
  };
}

export default async function DiseasePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const disease = getDisease(slug);
  if (!disease) notFound();
  const patientGuide = getPatientGuide(disease.slug);

  return (
    <article className="section wrap-wide reference-page clinical-reference">
      <nav className="reference-breadcrumb" aria-label="Breadcrumb">
        <Link href="/diseases">Disease library</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{disease.title}</span>
      </nav>

      <header className="reference-hero">
        <p className="reference-eyebrow">
          Clinical learning / {disease.categories.join(" · ")}
        </p>
        <h1>{disease.title}</h1>
        <p className="reference-intro">{disease.definition}</p>
        {isPubliclyReadableItem(patientGuide) && (
          <Link
            className={`${styles.guideLink} no-print`}
            href={`/patients/${patientGuide.slug}`}
          >
            Read the patient guide
          </Link>
        )}
      </header>

      <EditorialNote editorial={disease.editorial} />

      <div className="reference-columns">
        <aside className="reference-rail" aria-label="Reference navigation">
          <nav aria-label="In this reference">
            <h2>In this reference</h2>
            <a href="#epidemiology">Background & risks</a>
            <a href="#pathophysiology">Mechanism & presentation</a>
            <a href="#diagnostics">Assessment & findings</a>
            <a href="#respiratory-care">Care concepts</a>
            <a href="#connected">Explore related learning</a>
            <a href="#references">Sources</a>
          </nav>
          <div className="reference-rail-note">
            <strong>Check the original source</strong>
            <p>
              This is a draft educational overview, not a patient-care protocol.
              Verify current guidelines and local practice.
            </p>
            {disease.references[0] ? (
              <a href={disease.references[0].url}>
                {disease.references[0].source}
              </a>
            ) : null}
          </div>
        </aside>

        <div className="reference-body">
          <section className="reference-chapter" id="epidemiology">
            <span className="reference-number" aria-hidden="true">
              01
            </span>
            <div>
              <h2>Background and risk</h2>
              {disease.epidemiology ? (
                <>
                  <h3>Epidemiology</h3>
                  <p>{disease.epidemiology}</p>
                </>
              ) : null}
              <h3>Etiology</h3>
              <p>{disease.etiology}</p>
              <h3>Risk factors</h3>
              <ul>
                {disease.risks.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="reference-chapter" id="pathophysiology">
            <span className="reference-number" aria-hidden="true">
              02
            </span>
            <div>
              <h2>Mechanism and presentation</h2>
              <h3>Pathophysiology</h3>
              <p>{disease.pathophysiology}</p>
              <h3>Clinical presentation</h3>
              <ul>
                {disease.signs.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="reference-chapter" id="diagnostics">
            <span className="reference-number" aria-hidden="true">
              03
            </span>
            <div>
              <h2>Assessment and findings</h2>
              <h3>Diagnostic principles</h3>
              <p>{disease.diagnostics}</p>
              <h3>Laboratory findings</h3>
              <p>{disease.labs}</p>
              {disease.abg ? (
                <>
                  <h3 id="blood-gas">Blood gas pattern</h3>
                  <p>{disease.abg}</p>
                </>
              ) : null}
              {disease.pft ? (
                <>
                  <h3>Pulmonary function</h3>
                  <p>{disease.pft}</p>
                </>
              ) : null}
              <h3>Imaging</h3>
              <p>{disease.imaging}</p>
            </div>
          </section>

          <section className="reference-chapter" id="respiratory-care">
            <span className="reference-number" aria-hidden="true">
              04
            </span>
            <div>
              <h2>Care concepts and course</h2>
              <h3>Management overview</h3>
              <p>{disease.management}</p>
              <h3>Respiratory care considerations</h3>
              <p>{disease.respiratoryCare}</p>
              <h3>Complications</h3>
              <ul>
                {disease.complications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <h3>Prognosis</h3>
              <p>{disease.prognosis}</p>
              <h3>Differential concepts</h3>
              <ul>
                {disease.differential.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="reference-chapter" id="connected">
            <span className="reference-number" aria-hidden="true">
              05
            </span>
            <div>
              <h2>Explore related learning</h2>
              <p>
                Use these connections to examine the underlying anatomy,
                relevant medications, and supporting physiology.
              </p>
              <ul className="reference-related" role="list">
                {disease.anatomy.map((item) => {
                  const record = getAnatomy(item);
                  if (!record) return null;
                  return (
                    <li key={item}>
                      <Link href={"/atlas/" + item}>
                        <span>Anatomy</span>
                        <strong>{record.name}</strong>
                      </Link>
                    </li>
                  );
                })}
                {disease.medications.map((item) => {
                  const medication = getMedication(item);
                  if (!medication) return null;
                  return (
                    <li key={item}>
                      <Link href={"/pharmacology/" + item}>
                        <span>Pharmacology</span>
                        <strong>{medication.generic}</strong>
                      </Link>
                    </li>
                  );
                })}
                {disease.lessons.map((item) => {
                  const lesson = findLesson(item);
                  if (!lesson) return null;
                  return (
                    <li key={item}>
                      <Link
                        href={"/academy/" + lesson.course + "/" + lesson.slug}
                      >
                        <span>Lesson</span>
                        <strong>{lesson.title}</strong>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <p className="reference-limit">
                This library does not currently provide clinically reviewed
                diseased-anatomy 3D meshes for this condition.
              </p>
            </div>
          </section>

          <section className="reference-source">
            <References references={disease.references} />
          </section>

          <div className="reference-study-actions">
            <h2>Keep studying</h2>
            <p>
              Save a reference or make a study card when accounts are available.
            </p>
            <div className="actions">
              <BookmarkButton
                href={"/diseases/" + disease.slug}
                title={disease.title}
              />
              <FlashcardButton
                front={disease.title}
                back={disease.definition}
                sourceHref={"/diseases/" + disease.slug}
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export const revalidate = 3600;
