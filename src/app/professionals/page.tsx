import type { Metadata } from "next";
import Link from "next/link";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { referenceArticles, calculators } from "@/content/tools";
import { isPubliclyReadableItem } from "@/lib/editorial";
import styles from "@/styles/audience-entry.module.css";

export const metadata: Metadata = {
  title: "Healthcare professionals",
  description:
    "Find free respiratory reference drafts, educational calculations, teaching sequences and official guideline sources.",
  alternates: { canonical: "/professionals" },
};

const commonCalculators = [
  "predicted-body-weight",
  "minute-ventilation",
  "oxygen-content",
  "static-compliance",
  "acid-base",
];

export default function ProfessionalsPage() {
  const references = referenceArticles.filter(isPubliclyReadableItem);
  const oxygenDevices = references.find(
    (item) => item.slug === "oxygen-devices",
  );
  return (
    <div className={`section wrap-wide study-hub ${styles.entry}`}>
      <HubHeading title="Respiratory clinicians">
        Look up a concept, review a calculation, or find continuing education.
      </HubHeading>

      <form
        action="/search"
        className={`study-hub-search ${styles.lookup}`}
        role="search"
        aria-label="Find a clinical resource"
      >
        <label className="sr-only" htmlFor="professional-query">
          Find a concept, formula or medicine
        </label>
        <div>
          <Icon name="search" size={19} />
          <input
            id="professional-query"
            type="search"
            name="q"
            placeholder="Try oxygen devices"
            maxLength={160}
            required
          />
        </div>
        <button className="btn" type="submit">
          Search
        </button>
      </form>
      <nav className={styles.quickLinks} aria-label="Professional shortcuts">
        <HubLinks
          links={[
            ...(oxygenDevices
              ? [
                  {
                    href: `/reference/${oxygenDevices.slug}`,
                    title: "Oxygen devices",
                  },
                ]
              : []),
            { href: "/practice/abg/quick", title: "ABG practice" },
            { href: "/professionals/ce-finder", title: "CEU Finder" },
          ]}
        />
      </nav>

      <aside className="study-hub-note">
        <Icon name="info" size={19} />
        <p>
          Clinical review pending. For patient care, use original sources and
          follow your local policies.
        </p>
        <Link href="/editorial">Editorial standards</Link>
      </aside>

      <div className="study-hub-grid">
        <section className="study-hub-panel study-hub-soft">
          <h2>Clinical reference</h2>
          <HubLinks
            links={[
              ...references.map((item) => ({
                href: `/reference/${item.slug}`,
                title: item.title,
              })),
              { href: "/pharmacology", title: "Medication library" },
            ]}
          />
        </section>
        <section className="study-hub-panel">
          <h2>Calculators</h2>
          <HubLinks
            links={[
              ...calculators
                .filter((item) => commonCalculators.includes(item.slug))
                .map((item) => ({
                  href: `/calculators/${item.slug}`,
                  title: item.title,
                })),
              { href: "/calculators", title: "All calculators" },
            ]}
          />
        </section>
        <section className="study-hub-panel">
          <h2>Resources for teaching</h2>
          <HubLinks
            links={[
              { href: "/topics", title: "Topics and related lessons" },
              { href: "/simulations", title: "Case discussions" },
              { href: "/atlas", title: "Respiratory anatomy atlas" },
              { href: "/patients", title: "Patient education guides" },
              { href: "/educators", title: "Educator resources" },
            ]}
          />
        </section>
        <section className="study-hub-panel">
          <h2>Original sources</h2>
          <HubLinks
            links={[
              {
                href: "https://www.aarc.org/resource/clinical-practice-guidelines/",
                title: "AARC clinical practice guidelines",
              },
              {
                href: "https://www.nhlbi.nih.gov/health/lungs",
                title: "How the lungs work",
                description: "National Heart, Lung, and Blood Institute",
              },
              {
                href: "https://medlineplus.gov/lungdiseases.html",
                title: "Lung diseases",
                description: "MedlinePlus",
              },
            ]}
          />
        </section>
      </div>

      <section className="study-hub-section study-hub-panel">
        <h2>Continuing education</h2>
        <p>
          Lung Learn does not currently award accredited continuing education
          credit or certificates of professional competence.
        </p>
        <HubLinks
          links={[
            {
              href: "/professionals/organizer",
              title: "Continuing education organizer",
            },
            { href: "/resources", title: "Find more resources" },
          ]}
        />
      </section>
    </div>
  );
}
