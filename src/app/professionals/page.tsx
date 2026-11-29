import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Healthcare professionals",
  description:
    "Free respiratory references, calculators, medications, anatomy and educational cases for healthcare professionals.",
  alternates: { canonical: "/professionals" },
};
const sections = [
  [
    "Clinical references",
    "/reference",
    "Ventilator concepts, waveforms, oxygen devices, and reference intervals.",
  ],
  [
    "Respiratory calculators",
    "/calculators",
    "Every calculator is free, with units, worked examples, and limitations.",
  ],
  [
    "Medication library",
    "/pharmacology",
    "Mechanisms, precautions, interactions, and official labeling links.",
  ],
  [
    "Anatomy atlas",
    "/atlas",
    "Named thoracic structures, source attribution, and accessible text records.",
  ],
  [
    "Educational cases",
    "/simulations",
    "Authored scenarios for discussion. Drafts are not treatment protocols.",
  ],
  [
    "Patient handouts",
    "/patients",
    "Plain-language draft resources with printable versions and care-team questions.",
  ],
  [
    "Educator workspace",
    "/educators",
    "Classroom and assignment tools when accounts are available.",
  ],
];
export default function ProfessionalsPage() {
  return (
    <section className="section wrap reading">
      <p className="kicker">Healthcare professionals</p>
      <h1>Your reference library is free.</h1>
      <p className="lede">
        Find the concept, formula, or teaching resource you need. No
        professional subscription is required.
      </p>
      <div className="resource-rows">
        {sections.map(([title, href, description]) => (
          <article key={href}>
            <h2>
              <Link href={href}>{title}</Link>
            </h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <h2>Continuing education</h2>
      <p>
        These resources support learning and discussion. Lung Learn does not
        currently award accredited continuing education credit or certificates
        of professional competence.
      </p>
      <p>
        <Link href="/editorial">
          Check our publication and review standards
        </Link>
      </p>
    </section>
  );
}
