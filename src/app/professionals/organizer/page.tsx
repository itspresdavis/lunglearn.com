import type { Metadata } from "next";
import Link from "next/link";
import { ContinuingEducationOrganizer } from "@/components/continuing-education-organizer";
import { canAccess } from "@/lib/entitlements";
import { currentSession } from "@/lib/session";
import { professionalOrganizerAvailable } from "@/server/professional-availability";
import { getStore } from "@/server/runtime-store";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Continuing education organizer",
  robots: { index: false, follow: false },
};
export default async function OrganizerPage() {
  const available = professionalOrganizerAvailable();
  const session = available ? await currentSession() : null;
  return (
    <section className="section wrap-wide editorial-page">
      <p className="kicker">
        <Link href="/professionals">Healthcare professionals</Link> / Personal
        learning
      </p>
      <header className="editorial-heading">
        <h1>
          Your learning.
          <br />
          Clearly recorded.
        </h1>
        <p>
          Keep provider-awarded credits, course references and a personal
          renewal target together.
        </p>
      </header>
      <p className="path-review">
        LungLearn organizes your records. It does not award accredited credit,
        verify certificates or certify renewal eligibility.
      </p>
      {!available ? (
        <div className="banner">
          <h2>Organizer not yet available</h2>
          <p>
            This tool is awaiting account and database setup. No purchase is
            needed to use our free educational references.
          </p>
          <Link href="/professionals">
            Browse free professional resources →
          </Link>
        </div>
      ) : !session ? (
        <div className="banner">
          <h2>Keep your learning records private</h2>
          <p>
            Sign in to view your records. Adding courses and renewal targets
            requires Student Plus or Professional Plus. Existing records can be
            exported or deleted after membership expires.
          </p>
          <Link className="btn" href="/sign-in?next=/professionals/organizer">
            Sign in
          </Link>
        </div>
      ) : (
        <ContinuingEducationOrganizer
          initial={await getStore().continuingEducationFor(session.user.id)}
          canEdit={canAccess(session.entitlement, "professional_plus")}
          today={new Date().toISOString().slice(0, 10)}
        />
      )}
    </section>
  );
}
