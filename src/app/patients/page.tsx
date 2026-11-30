import type { Metadata } from "next";
import Link from "next/link";
import { patientGuides } from "@/content/patient-guides";
export const metadata: Metadata = {
  title: "Patients & families",
  description:
    "Free lung-health education, medicine information, inhaler and equipment guides, and questions for your care team.",
  alternates: { canonical: "/patients" },
};
export default function PatientsPage() {
  return (
    <section className="section wrap reading editorial-page">
      <header className="editorial-heading">
        <p className="kicker">Patients & families</p>
        <h1>Make sense of lung health.</h1>
        <p className="lede">
          Learn the words, understand the tests, and prepare for a conversation
          with your care team. Everything here is free.
        </p>
      </header>
      <nav className="patient-jumps" aria-label="Patient topics">
        <a href="#lung-conditions">Lung conditions</a>
        <a href="#equipment-tests">Equipment & tests</a>
        <a href="#living-well">Living well</a>
        <a href="#medicines-anatomy">Medicines & anatomy</a>
      </nav>
      <aside className="editorial-note">
        <div>
          <strong>These guides are awaiting clinical review</strong>
          <p>
            Use the linked NIH and MedlinePlus resources alongside your care
            team’s advice. These drafts do not diagnose symptoms or provide a
            personal treatment plan.
          </p>
        </div>
      </aside>
      {["Lung conditions", "Equipment & tests", "Living well"].map(
        (category) => (
          <section
            key={category}
            id={
              {
                "Lung conditions": "lung-conditions",
                "Equipment & tests": "equipment-tests",
                "Living well": "living-well",
              }[category]
            }
          >
            <h2>{category}</h2>
            <ul className="patient-index">
              {patientGuides
                .filter((guide) => guide.category === category)
                .map((guide) => (
                  <li key={guide.slug}>
                    <Link href={`/patients/${guide.slug}`}>{guide.title}</Link>
                    <small>Free · Clinical review pending</small>
                  </li>
                ))}
            </ul>
          </section>
        ),
      )}
      <h2 id="medicines-anatomy">Medicines & anatomy</h2>
      <p>
        <Link href="/pharmacology">Browse medication information</Link> ·{" "}
        <Link href="/atlas">Explore respiratory anatomy</Link>
      </p>
      <p>
        <Link href="/editorial">How we review educational content</Link>
      </p>
    </section>
  );
}
