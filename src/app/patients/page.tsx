import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import {
  publicPatientGuides,
  type PatientGuide,
} from "@/content/patient-guides";
import styles from "./patient-layout.module.css";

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

function GuideDirectorySection({
  id,
  title,
  guides,
}: {
  id: string;
  title: string;
  guides: PatientGuide[];
}) {
  if (guides.length === 0) return null;

  return (
    <section id={id} className={`audience-section ${styles.directorySection}`}>
      <h2>{title}</h2>
      <ul className={`audience-list ${styles.guideList}`} role="list">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/patients/${guide.slug}`}>
              <span className={styles.guideListText}>
                <strong>{guide.title}</strong>
                <span>{guide.summary}</span>
              </span>
              <Icon name="arrow" size={18} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PatientsPage() {
  const guides = publicPatientGuides();
  const featuredGuide = guides.find((guide) => guide.handout);
  const sections = categories.map((category) => ({
    ...category,
    guides: guides.filter((guide) => guide.category === category.title),
  }));
  const [conditions, ...otherSections] = sections;

  return (
    <section className={`section wrap-wide audience-hub ${styles.directory}`}>
      <header className="audience-hero">
        <div>
          <h1>Lung health guides</h1>
          <p>
            Learn about lung conditions, breathing tests, and equipment. Find
            questions to bring to your care team.
          </p>
        </div>
        {featuredGuide && (
          <aside className="audience-feature">
            <h2>Prepare for a visit</h2>
            <p>
              Read the {featuredGuide.title} guide for questions to ask your
              care team, then print a copy to bring along.
            </p>
            <Link className="btn" href={`/patients/${featuredGuide.slug}`}>
              Open {featuredGuide.title} guide <Icon name="arrow" size={17} />
            </Link>
          </aside>
        )}
      </header>

      <nav className="audience-jump" aria-label="Browse patient guides">
        {sections
          .filter((section) => section.guides.length > 0)
          .map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}
        <a href="#more-patient-resources">Medicines and anatomy</a>
      </nav>

      <aside className={styles.directoryNotice}>
        <Icon name="info" size={19} />
        <p>
          These guides are educational drafts awaiting qualified clinical
          review. Check the original sources and discuss personal health
          questions with your care team.{" "}
          <Link href="/editorial">How we review content</Link>
        </p>
      </aside>

      <div className="audience-grid">
        <GuideDirectorySection {...conditions} />
        <div className={styles.directorySecondary}>
          {otherSections.map((section) => (
            <GuideDirectorySection key={section.id} {...section} />
          ))}
          <section id="more-patient-resources" className="audience-section">
            <h2>Medicines and anatomy</h2>
            <ul className="audience-list" role="list">
              <li>
                <Link href="/pharmacology">
                  Medication library <Icon name="arrow" size={18} />
                </Link>
              </li>
              <li>
                <Link href="/atlas">
                  Respiratory anatomy <Icon name="arrow" size={18} />
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
