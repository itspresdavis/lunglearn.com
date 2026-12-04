import type { Metadata } from "next";
import Link from "next/link";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { patientGuides } from "@/content/patient-guides";

export const metadata: Metadata = {
  title: "Patients & families",
  description:
    "Free lung-health education, medicine information, inhaler and equipment guides, and questions for your care team.",
  alternates: { canonical: "/patients" },
};

const categories = [
  { title: "Lung conditions", id: "lung-conditions", icon: "lungs" },
  { title: "Equipment & tests", id: "equipment-tests", icon: "pulse" },
  { title: "Living well", id: "living-well", icon: "home" },
] as const;

export default function PatientsPage() {
  return (
    <div className="section wrap-wide study-hub">
      <HubHeading title="Patients and families">
        Read about lung conditions, breathing tests, and equipment. Each guide
        includes questions you can bring to your care team.
      </HubHeading>

      <nav className="study-hub-jumps" aria-label="Browse patient guides">
        {categories.map((category) => (
          <a key={category.id} href={"#" + category.id}>
            <Icon name={category.icon} size={20} />
            {category.title}
          </a>
        ))}
        <a href="#more-patient-resources">
          <Icon name="book" size={20} /> Medicines and anatomy
        </a>
      </nav>

      <aside className="study-hub-note">
        <Icon name="info" size={19} />
        <p>
          Guides are awaiting clinical review. Ask your care team about your own
          health or treatment.
        </p>
        <Link href="/editorial">How we review content</Link>
      </aside>

      {categories.map((category) => (
        <section
          id={category.id}
          key={category.id}
          className="study-hub-section study-hub-cards"
        >
          <h2>{category.title}</h2>
          <HubLinks
            links={patientGuides
              .filter((guide) => guide.category === category.title)
              .map((guide) => ({
                href: `/patients/${guide.slug}`,
                title: guide.title,
                description: guide.summary,
              }))}
          />
        </section>
      ))}

      <section
        id="more-patient-resources"
        className="study-hub-section study-hub-panel study-hub-soft"
      >
        <h2>Medicines and anatomy</h2>
        <HubLinks
          links={[
            {
              href: "/pharmacology",
              title: "Medication library",
              icon: "book",
            },
            { href: "/atlas", title: "Respiratory anatomy", icon: "lungs" },
          ]}
        />
      </section>
    </div>
  );
}
