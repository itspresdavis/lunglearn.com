import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { PatientAirwayFigure } from "@/components/education/patient-airway-figure";
import { patientGuides, getPatientGuide } from "@/content/patient-guides";
import { EditorialNote, References } from "@/components/prose";
import { PrintButton } from "@/components/print-button";
import { Icon } from "@/components/ui/icon";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import { siteShareImage } from "@/lib/site-social";
import { CopyVisitQuestions } from "../copy-question";
import styles from "../patient-reading.module.css";

export function generateStaticParams() {
  return patientGuides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getPatientGuide(slug);
  if (!guide) return {};
  const title = `${guide.title} | Patient guide`;
  const url = `/patients/${guide.slug}`;
  return {
    title,
    description: guide.summary,
    alternates: { canonical: url },
    robots: { index: isIndexable(guide), follow: true },
    ...(isPubliclyReadableItem(guide) && {
      openGraph: {
        type: "website",
        siteName: "Lung Learn",
        title: `${title} · Lung Learn`,
        description: guide.summary,
        url,
        images: [siteShareImage],
      },
    }),
  };
}

const conditionHeadings: Record<string, string> = {
  symptoms: "Symptoms",
  causes: "Causes and risks",
  tests: "Tests you may have",
  treatment: "Treatment options",
  prevention: "Everyday care",
  safety: "Safety and when to get help",
};

const relatedReading: Record<string, { slug: string; reason: string }[]> = {
  asthma: [
    {
      slug: "inhalers-and-spacers",
      reason:
        "See how inhaler techniques differ and what to ask your care team.",
    },
    {
      slug: "breathing-tests",
      reason: "See what happens during spirometry and what to ask beforehand.",
    },
  ],
  copd: [
    {
      slug: "pulmonary-rehabilitation",
      reason: "See what a program involves and how to ask about a referral.",
    },
    {
      slug: "breathing-tests",
      reason: "See what happens during spirometry and what to ask beforehand.",
    },
  ],
  "pulmonary-fibrosis": [
    {
      slug: "breathing-tests",
      reason: "Read about lung-volume and diffusion tests before your visit.",
    },
    {
      slug: "pulmonary-rehabilitation",
      reason: "See what a program involves and how to ask about a referral.",
    },
  ],
};

export default async function PatientGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getPatientGuide(slug);
  if (!guide) notFound();
  const related = (relatedReading[guide.slug] ?? []).flatMap((entry) => {
    const nextGuide = getPatientGuide(entry.slug);
    return isPubliclyReadableItem(nextGuide)
      ? [{ ...entry, title: nextGuide.title }]
      : [];
  });
  const condition = guide.category === "Lung conditions";
  const sections = guide.sections.map((section) => ({
    ...section,
    title: condition
      ? (conditionHeadings[section.id] ?? section.title)
      : section.title,
  }));
  const safety = sections.find(
    ({ id }) => id === (guide.slug === "home-oxygen" ? "fire" : "safety"),
  );
  const start = sections.find(({ id }) => id !== safety?.id);
  const chapters =
    condition && safety
      ? [safety, ...sections.filter(({ id }) => id !== "safety")]
      : sections;
  const [firstQuestion, ...otherQuestions] = guide.questions;
  const visitQuestions =
    firstQuestion && isPubliclyReadableItem(guide)
      ? [
          `Questions for your care team | ${guide.title}`,
          "",
          ...guide.questions.map(
            (question, index) => `${index + 1}. ${question}`,
          ),
          "",
          guide.editorial.status === "clinical_review_required"
            ? "Lung Learn patient guide (clinical review pending)"
            : "Lung Learn patient guide",
          new URL(
            `/patients/${guide.slug}#questions`,
            process.env.NEXT_PUBLIC_SITE_URL || "https://lunglearn.com",
          ).href,
        ].join("\n")
      : null;
  const contents = (
    <ul className={styles.contents} role="list">
      {chapters.map(({ id, title }) => (
        <li key={id}>
          <a href={`#${id}`}>{title}</a>
        </li>
      ))}
      <li>
        <a href="#questions">Questions for your care team</a>
      </li>
      <li>
        <a href="#references">Sources</a>
      </li>
      {related.length > 0 && (
        <li>
          <a href="#related-guides">Related patient guides</a>
        </li>
      )}
    </ul>
  );

  return (
    <article
      className={`section wrap-wide reference-page patient-reference ${styles.reader}`}
    >
      <div className={`${styles.guideUtilities} no-print`}>
        <Link className={styles.back} href="/patients">
          <Icon name="back" size={16} /> All patient guides
        </Link>
        <PrintButton />
      </div>

      <header className="reference-hero">
        <h1>{guide.title}</h1>
        <p className="reference-intro">{guide.summary}</p>
      </header>

      <nav
        className={`${styles.actions} no-print`}
        aria-label="Guide shortcuts"
      >
        {safety && (
          <a className={styles.safetyLink} href={`#${safety.id}`}>
            {safety.title}
          </a>
        )}
        {start && <a href={`#${start.id}`}>Read the guide</a>}
        <a href="#questions">Questions to ask</a>
      </nav>

      <EditorialNote editorial={guide.editorial} />

      <details className={`${styles.mobileContents} no-print`}>
        <summary>On this page</summary>
        <nav aria-label="In this guide">{contents}</nav>
      </details>

      <div className="reference-columns">
        <aside
          className={`reference-rail ${styles.desktopContents} no-print`}
          aria-label="Guide navigation"
        >
          <nav aria-label="In this guide">
            <h2>On this page</h2>
            {contents}
          </nav>
        </aside>

        <div className="reference-body">
          <div className="reference-chapters">
            {chapters.map((section) => (
              <Fragment key={section.id}>
                <section
                  id={section.id}
                  tabIndex={-1}
                  className={
                    section.id === safety?.id
                      ? `reference-chapter ${styles.safety}`
                      : "reference-chapter"
                  }
                >
                  <h2>{section.title}</h2>
                  <p>{section.text}</p>
                </section>
                {guide.slug === "asthma" && section.id === "symptoms" && (
                  <PatientAirwayFigure />
                )}
              </Fragment>
            ))}
          </div>

          <section
            className={`reference-questions ${styles.questions}`}
            id="questions"
            tabIndex={-1}
          >
            <h2>Questions for your care team</h2>
            <p>Write down a question to bring to your next visit.</p>
            {firstQuestion && (
              <div className={styles.firstQuestion}>
                <h3>Start with this question</h3>
                <p>{firstQuestion}</p>
              </div>
            )}
            {otherQuestions.length > 0 && (
              <ul>
                {otherQuestions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            )}
            {visitQuestions && <CopyVisitQuestions text={visitQuestions} />}
          </section>

          <section
            className="reference-source"
            id="references"
            aria-labelledby="references-title"
            tabIndex={-1}
          >
            <References id="references-title" references={guide.references} />
          </section>

          {related.length > 0 && (
            <section
              className={`${styles.related} no-print`}
              id="related-guides"
              aria-labelledby="related-guides-title"
              tabIndex={-1}
            >
              <h2 id="related-guides-title">Related patient guides</h2>
              <ul role="list">
                {related.map(({ slug, title, reason }) => (
                  <li key={slug}>
                    <Link href={`/patients/${slug}`}>
                      <span>
                        <strong>{title}</strong>
                        <span>{reason}</span>
                      </span>
                      <Icon name="chevron" size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <footer className="reference-bottom">
            <p>
              Educational draft, version {guide.editorial.version}. Clinical
              review is pending. Do not change medications or equipment settings
              based on this guide.
            </p>
            <div className={styles.bottomLinks}>
              <Link className={`${styles.back} no-print`} href="/patients">
                <Icon name="back" size={16} /> All patient guides
              </Link>
              <Link
                href={
                  "/report?href=" +
                  encodeURIComponent("/patients/" + guide.slug)
                }
              >
                Report an issue with this guide
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </article>
  );
}

export const revalidate = 3600;
