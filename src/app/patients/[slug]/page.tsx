import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PatientAirwayFigure } from "@/components/education/patient-airway-figure";
import { publicPatientGuides } from "@/content/patient-guides";
import { EditorialNote, References } from "@/components/prose";
import { PrintButton } from "@/components/print-button";
import { isIndexable } from "@/lib/editorial";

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

  return (
    <article
      className={`section wrap-wide reference-page patient-reference${handout ? " patient-handout" : ""}`}
    >
      <nav className="reference-breadcrumb no-print" aria-label="Breadcrumb">
        <Link href="/patients">Patients & families</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{guide.title}</span>
      </nav>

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

      <div className="reference-actions no-print">
        <PrintButton />
        <Link href="/patients">All patient guides</Link>
        {handout &&
          guide.sections.some((section) => section.id === "safety") && (
            <a href="#safety">When to get emergency help</a>
          )}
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

      <div className="reference-columns">
        <aside
          className="reference-rail no-print"
          aria-label="Guide navigation"
        >
          <nav aria-label="In this guide">
            <h2>On this page</h2>
            {guide.sections.map((section) => (
              <a key={section.id} href={"#" + section.id}>
                {section.title}
              </a>
            ))}
            <a href="#questions">Questions for your care team</a>
            {handout && <a href="#teach-back">Check your understanding</a>}
            <a href="#references">Sources</a>
          </nav>
          <div className="reference-rail-note">
            <strong>Read with context</strong>
            <p>
              This is general education, not an individual care plan. Discuss
              questions about your own health with your care team.
            </p>
          </div>
        </aside>

        <div className="reference-body">
          {guide.slug === "asthma" ? <PatientAirwayFigure /> : null}

          <div className="reference-chapters">
            {guide.sections.map((section, index) => (
              <section
                id={section.id}
                key={section.id}
                className={
                  section.id === "safety"
                    ? "reference-chapter reference-chapter-safety"
                    : "reference-chapter"
                }
              >
                {!handout && (
                  <span className="reference-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                )}
                <div>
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
                </div>
              </section>
            ))}
          </div>

          <section className="reference-questions" id="questions">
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
            <section className="patient-teach-back" id="teach-back">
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
