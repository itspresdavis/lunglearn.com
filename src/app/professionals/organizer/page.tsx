import type { Metadata } from "next";
import Link from "next/link";
import { ContinuingEducationOrganizer } from "@/components/continuing-education-organizer";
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
        <h1>Continuing education records</h1>
        <p>
          Keep provider-awarded credits, course references and a personal
          renewal target together.
        </p>
      </header>
      <p className="path-review">
        LungLearn organizes your records. It does not award accredited credit,
        verify certificates or certify renewal eligibility.
      </p>
      <p>
        Looking for courses?{" "}
        <Link className="underline" href="/professionals/ce-finder">
          Open the CEU Finder
        </Link>{" "}
        without an account.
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
            Sign in to record courses, set renewal targets and export your own
            learning records. No paid membership is required.
          </p>
          <Link className="btn" href="/sign-in?next=/professionals/organizer">
            Sign in
          </Link>
        </div>
      ) : (
        <ContinuingEducationOrganizer
          initial={await getStore().continuingEducationFor(session.user.id)}
          today={new Date().toISOString().slice(0, 10)}
        />
      )}
    </section>
  );
}
