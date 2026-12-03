import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { PatientAirwayFigure } from "@/components/education/patient-airway-figure";
import { publicPatientGuides } from "@/content/patient-guides";
import { EditorialNote, References } from "@/components/prose";
import { PrintButton } from "@/components/print-button";
import { Icon } from "@/components/ui/icon";
import { isIndexable } from "@/lib/editorial";
import styles from "../patient-layout.module.css";

export function generateStaticParams() {
  return publicPatientGuides().map(({ slug }) => ({ slug }));
}

function getPublicGuide(slug: string) {
  return publicPatientGuides().find((guide) => guide.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getPublicGuide(slug);
  if (!guide) return {};
  return {
    title: guide.title + " | Patient guide",
    description: guide.summary,
    alternates: { canonical: "/patients/" + guide.slug },
    robots: { index: isIndexable(guide), follow: true },
  };
}

export default async function PatientGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getPublicGuide(slug);
  if (!guide) notFound();
  const handout = guide.handout;
  const contents = (
    <>
      {guide.sections.map((section) => (
        <a key={section.id} href={`#${section.id}`}>
          {section.title}
        </a>
      ))}
      <a href="#questions">Questions for your care team</a>
      {handout && <a href="#teach-back">Check your understanding</a>}
      <a href="#references">Sources</a>
    </>
  );

  return (
    <article
      className={`section wrap-wide audience-hub reference-page patient-reference ${styles.reading}${handout ? " patient-handout" : ""}`}
    >
      <header className="reference-hero">
        <p className="reference-eyebrow">Patient guide / {guide.category}</p>
        <h1>{guide.title}</h1>
        <p className="reference-intro">{guide.summary}</p>
        {handout && (
          <p className="patient-handout-edition">
            Lung Learn · Version {guide.editorial.version} · Updated{" "}
            <time dateTime={handout.updatedOn}>
              {new Intl.DateTimeFormat("en-US", {
                dateStyle: "long",
                timeZone: "UTC",
              }).format(new Date(handout.updatedOn))}
            </time>
          </p>
        )}
      </header>

      <div className={`reference-actions no-print ${styles.guideActions}`}>
        {handout &&
          guide.sections.some((section) => section.id === "safety") && (
            <a className={styles.emergencyJump} href="#safety">
              <Icon name="pulse" size={18} />
              When to get emergency help
            </a>
          )}
        <PrintButton />
      </div>

      {handout?.spanishSource && (
        <p className="patient-language-note">
          This guide is available in English. For information in Spanish, see{" "}
          <a href={handout.spanishSource.url} hrefLang="es" lang="es">
            {handout.spanishSource.label}
          </a>
          .
        </p>
      )}

      <EditorialNote editorial={guide.editorial} />

      <div className={`reference-columns ${styles.readingColumns}`}>
        <aside
          className={`reference-rail no-print ${styles.desktopContents}`}
          aria-label="Guide navigation"
        >
          <nav aria-label="In this guide">
            <h2>On this page</h2>
            {contents}
          </nav>
          <div className="reference-rail-note">
            <strong>Read with context</strong>
            <p>
              This is general education, not an individual care plan. Discuss
              questions about your own health with your care team.
            </p>
          </div>
        </aside>

        <details className={`no-print ${styles.mobileContents}`}>
          <summary>On this page</summary>
          <nav aria-label="In this guide">{contents}</nav>
        </details>

        <div className="reference-body">
          <div className="reference-chapters">
            {guide.sections.map((section) => (
              <Fragment key={section.id}>
                <section
                  id={section.id}
                  tabIndex={-1}
                  className={
                    section.id === "safety"
                      ? "reference-chapter reference-chapter-safety"
                      : "reference-chapter"
                  }
                >
                  <h2>{section.title}</h2>
                  <p>{section.text}</p>
                  {section.source && (
                    <a
                      className="patient-section-source no-print"
                      href={section.source.url}
                    >
                      {section.source.title}
                    </a>
                  )}
                </section>
                {guide.slug === "asthma" && section.id === "symptoms" && (
                  <PatientAirwayFigure />
                )}
              </Fragment>
            ))}
          </div>

          <section className="reference-questions" id="questions" tabIndex={-1}>
            <p className="reference-eyebrow">Prepare for an appointment</p>
            <h2>Questions for your care team</h2>
            <p>
              These questions may help you start a conversation. Your care team
              can explain what applies to your situation.
            </p>
            <ol role="list">
              {guide.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </section>

          {handout && (
            <section
              className="patient-teach-back"
              id="teach-back"
              tabIndex={-1}
            >
              <h2>Check your understanding</h2>
              <p>{handout.teachBack.prompt}</p>
              <p>
                <strong>Check your answer.</strong> {handout.teachBack.check}
              </p>
            </section>
          )}

          <section className="reference-source">
            <References references={guide.references} />
          </section>
          <footer className="reference-bottom">
            {handout ? (
              <p>
                Follow your care team’s instructions for medicines and
                equipment.
              </p>
            ) : (
              <p>
                Educational draft, version {guide.editorial.version}. Clinical
                review is pending. Do not change medications or equipment
                settings based on this guide.
              </p>
            )}
            <Link
              href={
                "/report?href=" + encodeURIComponent("/patients/" + guide.slug)
              }
            >
              Report an issue with this guide
            </Link>
          </footer>
        </div>
      </div>
    </article>
  );
}

export const revalidate = 3600;
