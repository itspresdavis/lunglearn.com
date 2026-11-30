import type { Metadata } from "next";
import Link from "next/link";
import { patientGuides } from "@/content/patient-guides";

export const metadata: Metadata = {
  title: "Patients & families",
  description:
    "Free lung-health education, medicine information, inhaler and equipment guides, and questions for your care team.",
  alternates: { canonical: "/patients" },
};

const categories = [
  { title: "Lung conditions", id: "lung-conditions" },
  { title: "Equipment & tests", id: "equipment-tests" },
  { title: "Living well", id: "living-well" },
] as const;

export default function PatientsPage() {
  return (
    <section className="section wrap-wide reference-library">
      <header className="reference-hero reference-library-hero">
        <p className="reference-eyebrow">Patients and families</p>
        <h1>Understand your lungs.</h1>
        <p className="reference-intro">
          Clear explanations of lung conditions, tests, and equipment. Find
          questions to bring to your care team, without creating an account.
        </p>
      </header>

      <nav
        className="reference-library-jumps"
        aria-label="Browse patient guides"
      >
        {categories.map((category) => (
          <a key={category.id} href={"#" + category.id}>
            {category.title}
          </a>
        ))}
        <a href="#more-patient-resources">Medicines and anatomy</a>
      </nav>

      <aside className="reference-library-disclosure">
        These are educational drafts awaiting qualified clinical review. Check
        original sources and discuss personal health questions with your care
        team.
        <Link href="/editorial">How we review content</Link>
      </aside>

      {categories.map((category) => (
        <section
          id={category.id}
          key={category.id}
          className="reference-library-section"
        >
          <div className="reference-library-heading">
            <h2>{category.title}</h2>
            <span>
              {
                patientGuides.filter(
                  (guide) => guide.category === category.title,
                ).length
              }{" "}
              guides
            </span>
          </div>
          <ol className="reference-library-list" role="list">
            {patientGuides
              .filter((guide) => guide.category === category.title)
              .map((guide, index) => (
                <li key={guide.slug}>
                  <Link href={"/patients/" + guide.slug}>
                    <span
                      className="reference-library-number"
                      aria-hidden="true"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="reference-library-description">
                      <strong>{guide.title}</strong>
                      <span>{guide.summary}</span>
                    </span>
                    <span className="reference-library-open" aria-hidden="true">
                      Read guide
                    </span>
                  </Link>
                </li>
              ))}
          </ol>
        </section>
      ))}

      <section id="more-patient-resources" className="reference-library-more">
        <h2>Explore a little further</h2>
        <p>
          Looking for information about medicines or how the lungs work? These
          free references are also available.
        </p>
        <div>
          <Link href="/pharmacology">Medication library</Link>
          <Link href="/atlas">Respiratory anatomy</Link>
        </div>
      </section>
    </section>
  );
}
