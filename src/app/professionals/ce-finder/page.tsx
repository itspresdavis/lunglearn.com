import type { Metadata } from "next";
import Link from "next/link";
import { CeFinder } from "@/components/ce-finder";
import { professionalOrganizerAvailable } from "@/server/professional-availability";
import "@/styles/ce-finder.css";

export const metadata: Metadata = {
  title: "CEU Finder for respiratory therapists",
  description:
    "Find continuing education providers and check credit and access details before you enroll.",
  alternates: { canonical: "/professionals/ce-finder" },
  robots: { index: false, follow: true },
};

export default function CeFinderPage() {
  return (
    <section className="section wrap-wide ce-finder-page">
      <p className="ce-finder-back">
        <Link href="/professionals">Healthcare professionals</Link> / Continuing
        education
      </p>
      <header className="ce-finder-header">
        <h1>CEU Finder</h1>
        <p>
          Find continuing education for respiratory therapists. Search the
          listings by provider or topic and filter by free, paid or online
          options. Choose individual courses or provider catalogs to see what
          suits you. This free directory does not cover every course and is not
          updated in real time. Free listings may have eligibility conditions,
          such as a membership or a one-course offer.
        </p>
      </header>
      <aside className="ce-finder-note" aria-label="Before you enroll">
        <h2>Before you enroll</h2>
        <p>
          Confirm the course’s approval, expiration and cost with the provider,
          then check your state board and credential requirements. LungLearn
          does not award credit or verify certificates.
        </p>
      </aside>
      <CeFinder />
      <section
        className="ce-finder-guidance"
        aria-labelledby="ce-guidance-heading"
      >
        <h2 id="ce-guidance-heading">Check your requirements</h2>
        <p>
          State license renewal and NBRC credential maintenance are separate.
          Requirements can depend on your credential, renewal cycle and state.
          CRCE does not guarantee acceptance for every license or specialty.
        </p>
        <ul>
          <li>
            <a href="https://www.aarc.org/membership/state-societies/state-society-advocacy-resources/list-of-respiratory-therapist-state-licensure-contacts/">
              Find your state licensing board through the AARC
            </a>
          </li>
          <li>
            <a href="https://www.nbrc.org/cmp-participation/">
              Read about the NBRC Credential Maintenance Program
            </a>
          </li>
        </ul>
        {professionalOrganizerAvailable() && (
          <p>
            <Link href="/professionals/organizer">Manage your CE records</Link>
          </p>
        )}
      </section>
    </section>
  );
}
