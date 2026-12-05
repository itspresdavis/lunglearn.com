import type { Metadata } from "next";
import Link from "next/link";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { quickAbgEditorial } from "@/content/abg-quick";
import { referenceArticles, calculators } from "@/content/tools";
import { isPubliclyReadable, isPubliclyReadableItem } from "@/lib/editorial";
import { siteShareImage } from "@/lib/site-social";
import { professionalOrganizerAvailable } from "@/server/professional-availability";
import entryStyles from "@/styles/audience-entry.module.css";
import styles from "./professional.module.css";

const title = "Resources for respiratory therapists";
const description =
  "Find respiratory education references, worked formulas, quick ABG practice, and continuing education providers.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/professionals" },
  openGraph: {
    type: "website",
    siteName: "Lung Learn",
    title: `${title} · Lung Learn`,
    description,
    url: "/professionals",
    images: [siteShareImage],
  },
};

const commonCalculators = [
  "predicted-body-weight",
  "static-compliance",
  "acid-base",
];

export default function ProfessionalsPage() {
  const references = referenceArticles.filter(isPubliclyReadableItem);
  const oxygenDevices = references.find(
    (item) => item.slug === "oxygen-devices",
  );
  const showAbgPractice = isPubliclyReadable(quickAbgEditorial.status);

  return (
    <div
      className={`section wrap-wide study-hub ${entryStyles.entry} ${styles.page}`}
    >
      <HubHeading title="For respiratory therapists">
        Look up a respiratory topic, work through a calculation, or find
        continuing education.
      </HubHeading>

      <nav className={styles.shortcuts} aria-label="Professional shortcuts">
        <HubLinks
          links={[
            ...(oxygenDevices
              ? [
                  {
                    href: `/reference/${oxygenDevices.slug}`,
                    title: "Compare oxygen devices",
                    description: "Review how common interfaces deliver oxygen.",
                    icon: "lungs" as const,
                  },
                ]
              : []),
            ...(showAbgPractice
              ? [
                  {
                    href: "/practice/abg/quick",
                    title: "Practice a quick ABG",
                    description:
                      "Interpret a fictional sample and check your reasoning.",
                    icon: "pulse" as const,
                  },
                ]
              : []),
            {
              href: "/professionals/ce-finder",
              title: "Find continuing education",
              description: "Browse CE listings by topic, cost, and format.",
              icon: "briefcase",
            },
          ]}
        />
      </nav>

      <form
        action="/search"
        className={`study-hub-search ${entryStyles.lookup}`}
        role="search"
        aria-label="Find a respiratory resource"
      >
        <label className="sr-only" htmlFor="professional-query">
          Find a topic, formula, or medication
        </label>
        <div>
          <Icon name="search" size={19} />
          <input
            id="professional-query"
            type="search"
            name="q"
            placeholder="Try albuterol"
            maxLength={160}
            required
          />
        </div>
        <button className="btn" type="submit">
          Search
        </button>
      </form>

      <aside className="study-hub-note">
        <Icon name="info" size={19} />
        <p>
          Clinical review pending on teaching content. For patient care, consult
          original sources and follow local policy.
        </p>
        <Link href="/editorial">Editorial standards</Link>
      </aside>

      <div className="study-hub-grid">
        <section
          className="study-hub-panel"
          aria-labelledby="professional-reference"
        >
          <h2 id="professional-reference">Clinical reference</h2>
          <HubLinks
            links={[
              ...references
                .filter((item) => item !== oxygenDevices)
                .map((item) => ({
                  href: `/reference/${item.slug}`,
                  title: item.title,
                })),
              { href: "/pharmacology", title: "Medication library" },
              {
                href: "https://www.aarc.org/resource/clinical-practice-guidelines/",
                title: "AARC clinical practice guidelines",
              },
            ]}
          />
        </section>
        <section
          className="study-hub-panel"
          aria-labelledby="professional-calculations"
        >
          <h2 id="professional-calculations">Check a calculation</h2>
          <HubLinks
            links={[
              ...calculators
                .filter(
                  (item) =>
                    commonCalculators.includes(item.slug) &&
                    isPubliclyReadableItem(item),
                )
                .map((item) => ({
                  href: `/calculators/${item.slug}`,
                  title: item.title,
                })),
              { href: "/calculators", title: "Browse all calculators" },
            ]}
          />
        </section>
        <section
          className="study-hub-panel"
          aria-labelledby="professional-teaching"
        >
          <h2 id="professional-teaching">Teach and share</h2>
          <HubLinks
            links={[
              {
                href: "/educators",
                title: "Lesson plans and class activities",
              },
              { href: "/simulations", title: "Fictional cases for discussion" },
              { href: "/patients", title: "Plain-language patient guides" },
            ]}
          />
        </section>
        <section className="study-hub-panel" aria-labelledby="professional-ce">
          <h2 id="professional-ce">Check CE requirements</h2>
          <p>
            Confirm eligibility with the provider and your licensing board. Lung
            Learn does not award continuing education credit.
          </p>
          <HubLinks
            links={[
              {
                href: "/professionals/ce-finder#ce-guidance-heading",
                title: "Find your state board and NBRC guidance",
              },
              ...(professionalOrganizerAvailable()
                ? [
                    {
                      href: "/professionals/organizer",
                      title: "Manage personal CE records",
                    },
                  ]
                : []),
            ]}
          />
        </section>
      </div>
    </div>
  );
}
