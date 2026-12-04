import type { Metadata } from "next";
import Link from "next/link";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { diseases } from "@/content/diseases";

export const metadata: Metadata = {
  title: "Disease library",
  robots: { index: false, follow: true },
};

export default function DiseasesPage() {
  const entries = diseases.toSorted((a, b) => a.title.localeCompare(b.title));
  return (
    <div className="section wrap-wide study-hub">
      <div className="study-hub-topline">
        <HubHeading title="Disease library">
          Study how cardiopulmonary conditions develop and how care teams assess
          them. For plain-language information about a diagnosis, see the
          patient guides.
        </HubHeading>
        <Link href="/patients" className="btn-quiet">
          Patient and family guides <Icon name="arrow" size={17} />
        </Link>
      </div>
      <aside className="study-hub-note" aria-label="Editorial status">
        <Icon name="info" size={19} />
        <p>
          Clinical review pending. Entries describe typical teaching patterns.
        </p>
        <Link href="/editorial">Editorial standards</Link>
      </aside>
      <section
        className="study-hub-section study-hub-cards"
        aria-labelledby="condition-list-title"
      >
        <h2 id="condition-list-title">Conditions A–Z</h2>
        <HubLinks
          links={entries.map(({ slug, title, categories, systems }) => ({
            href: `/diseases/${slug}`,
            title,
            description: [
              ...categories,
              ...systems.filter((system) => system !== "Respiratory"),
            ].join(" · "),
          }))}
        />
      </section>
    </div>
  );
}
