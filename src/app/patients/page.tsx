import type { Metadata } from "next";
import Link from "next/link";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { patientGuides, patientTopicLabels } from "@/content/patient-guides";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { siteShareImage } from "@/lib/site-social";
import { PatientGuideDirectory } from "./patient-guide-directory";

const title = "Patients & families";
const description =
  "Free lung-health education, medicine information, inhaler and equipment guides, and questions for your care team.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/patients" },
  openGraph: {
    type: "website",
    siteName: "Lung Learn",
    title: `${title} · Lung Learn`,
    description,
    url: "/patients",
    images: [siteShareImage],
  },
};

export default function PatientsPage() {
  return (
    <div className="section wrap-wide study-hub">
      <HubHeading title="Patients and families">
        Learn about lung conditions, tests, and equipment. Find questions for
        your next visit.
      </HubHeading>

      <PatientGuideDirectory
        guides={patientGuides
          .filter(isPubliclyReadableItem)
          .map(({ category, slug, title, summary }) => ({
            category,
            slug,
            title,
            summary,
            plainTopic: patientTopicLabels[slug],
          }))}
      />

      <aside className="study-hub-note">
        <Icon name="info" size={19} />
        <p>
          Guides are awaiting clinical review. Ask your care team about your own
          health or treatment.
        </p>
        <Link href="/editorial">How we review content</Link>
      </aside>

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
