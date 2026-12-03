import type { Metadata } from "next";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { ResourceLibrary } from "@/components/learning/resource-library";
import { calculators } from "@/content/tools";

export const metadata: Metadata = {
  title: "Respiratory therapy calculators",
  description:
    "Educational respiratory and hemodynamic calculators with formulas, units, limits, and references.",
  alternates: { canonical: "/calculators" },
};

export default function CalculatorsPage() {
  return (
    <section className="section wrap">
      <header className="page-heading">
        <p className="kicker">Understand the calculation</p>
        <h1>Respiratory calculators</h1>
        <p>
          Work through the formula, check the units, and understand the result.
        </p>
      </header>
      <ResourceLibrary
        items={calculators.filter(isPubliclyReadableItem).map((item) => ({
          href: `/calculators/${item.slug}`,
          title: item.title,
          description: `Result in ${item.unit}`,
          free: true,
        }))}
      />
      <p className="muted">
        Educational tools with worked examples and documented limitations. These
        calculations do not replace clinical judgment.
      </p>
    </section>
  );
}
