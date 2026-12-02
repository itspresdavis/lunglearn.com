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

  return (
    <article className="section wrap-wide reference-page patient-reference">
      <nav className="reference-breadcrumb no-print" aria-label="Breadcrumb">
        <Link href="/patients">Patients & families</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{guide.title}</span>
      </nav>

      <header className="reference-hero">
        <p className="reference-eyebrow">Patient guide / {guide.category}</p>
        <h1>{guide.title}</h1>
        <p className="reference-intro">{guide.summary}</p>
      </header>

      <div className="reference-actions no-print">
        <PrintButton />
        <Link href="/patients">All patient guides</Link>
      </div>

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
                <span className="reference-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2>{section.title}</h2>
                  <p>{section.text}</p>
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

          <section className="reference-source">
            <References references={guide.references} />
          </section>
          <footer className="reference-bottom">
            <p>
              Educational draft, version {guide.editorial.version}. Clinical
              review is pending. Do not change medications or equipment settings
              based on this guide.
            </p>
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
