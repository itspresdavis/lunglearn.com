import type { Metadata } from "next";
import Link from "next/link";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { referenceArticles } from "@/content/tools";

export const metadata: Metadata = {
  title: "Clinical reference",
  robots: { index: false, follow: true },
};

export default function ReferencePage() {
  return (
    <div className="section wrap-wide study-hub">
      <HubHeading title="Clinical reference">
        Quick references on ventilation, oxygen delivery, and arterial blood
        gases.
      </HubHeading>
      <aside className="study-hub-note">
        <Icon name="info" size={19} />
        <p>Clinical review pending. These references do not award CE credit.</p>
        <Link href="/editorial">Editorial standards</Link>
      </aside>
      <div className="study-hub-grid study-hub-grid-main">
        <section
          className="study-hub-cards study-hub-reference"
          aria-label="Reference articles"
        >
          <HubLinks
            links={referenceArticles.map((article) => ({
              href: `/reference/${article.slug}`,
              title: article.title,
              description: article.description,
            }))}
          />
        </section>
        <aside
          className="study-hub-panel study-hub-soft"
          aria-labelledby="reference-related-title"
        >
          <h2 id="reference-related-title">Related resources</h2>
          <HubLinks
            links={[
              {
                href: "/calculators",
                title: "Clinical calculators",
                icon: "calculator",
              },
              {
                href: "/pharmacology",
                title: "Medication library",
                icon: "book",
              },
            ]}
          />
        </aside>
      </div>
    </div>
  );
}
