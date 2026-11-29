import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { patientGuides, getPatientGuide } from "@/content/patient-guides";
import { EditorialNote, References } from "@/components/prose";
import { PrintButton } from "@/components/print-button";
import { isIndexable } from "@/lib/editorial";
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
  return {
    title: `${guide.title} — patient guide`,
    description: guide.summary,
    alternates: { canonical: `/patients/${slug}` },
    robots: { index: isIndexable(guide), follow: true },
  };
}
export default async function PatientGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getPatientGuide(slug);
  if (!guide) notFound();
  return (
    <article className="section wrap reading patient-sections">
      <nav className="no-print" aria-label="Breadcrumb">
        <Link href="/patients">Patients & families</Link> / {guide.title}
      </nav>
      <p className="kicker">Free patient education · {guide.category}</p>
      <h1>{guide.title}</h1>
      <EditorialNote editorial={guide.editorial} />
      <p className="lede">{guide.summary}</p>
      <PrintButton />
      <nav className="on-page no-print" aria-label="On this page">
        {guide.sections.map((section) => (
          <a key={section.id} href={`#${section.id}`}>
            {section.title}
          </a>
        ))}
        <a href="#questions">Questions for your care team</a>
      </nav>
      {guide.sections.map((section) => (
        <section id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          <p>{section.text}</p>
        </section>
      ))}
      <section id="questions">
        <h2>Questions for your care team</h2>
        <ul>
          {guide.questions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </section>
      <p>
        Educational draft, version {guide.editorial.version}. Review pending. Do
        not change medicines or equipment settings based on this guide.
      </p>
      <References references={guide.references} />
      <p className="no-print">
        <Link href={`/report?href=${encodeURIComponent(`/patients/${slug}`)}`}>
          Report a correction
        </Link>{" "}
        · <Link href="/patients">All patient guides</Link>
      </p>
    </article>
  );
}

export const revalidate = 3600;
