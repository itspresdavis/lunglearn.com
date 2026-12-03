import type { Metadata } from "next";
import { isPubliclyReadableItem } from "@/lib/editorial";
import Link from "next/link";
import { medications } from "@/content/medications";

export const metadata: Metadata = {
  title: "Pharmacology",
  robots: { index: false, follow: true },
};

export default function PharmacologyPage() {
  const availableMedications = medications.filter(isPubliclyReadableItem);
  return (
    <section className="section wrap">
      <p className="kicker">Reference</p>
      <h1>Pharmacology</h1>
      <p className="lede">
        {availableMedications.length} monographs. Doses are omitted. A class and
        a mechanism are not a prescription.
      </p>
      <ul className="rows">
        {availableMedications.map((medication) => (
          <li key={medication.slug}>
            <Link href={`/pharmacology/${medication.slug}`}>
              <span className="row-title">{medication.generic}</span>
              <span className="row-meta">{medication.className}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
