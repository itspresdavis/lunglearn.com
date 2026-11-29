import type { Metadata } from "next";
import Link from "next/link";
import { AccountsUnavailable } from "@/components/accounts-unavailable";
import { accountsAvailable } from "@/server/runtime-store";
import { currentSession } from "@/lib/session";
import { StudyDesk } from "@/components/study-desk";

export const metadata: Metadata = {
  title: "Study tools",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function StudyPage() {
  const available = accountsAvailable();
  const session = available ? await currentSession() : null;
  return (
    <section className="section wrap study-page">
      <p className="kicker">Study</p>
      <h1>Study tools</h1>
      <p>
        Keep your notes and flashcards together. Review what is due, save ideas
        from your lessons, and return to your learning.
      </p>
      <p>
        <Link href="/study/tutor">Grounded tutor</Link> ·{" "}
        <Link href="/atlas">Anatomy identification</Link> ·{" "}
        <Link href="/board-prep">Custom practice</Link>
      </p>
      {!available ? (
        <AccountsUnavailable />
      ) : !session ? (
        <div className="banner">
          <p>
            Sign in to save notes and review your flashcards across sessions.
          </p>
          <Link className="btn" href="/sign-in?next=/study">
            Sign in to your study desk
          </Link>
        </div>
      ) : (
        <StudyDesk />
      )}
    </section>
  );
}
