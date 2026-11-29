import type { Metadata } from "next";
import Link from "next/link";
import { VerificationForms } from "@/components/account/verification-forms";
import { currentSession } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Student verification",
  robots: { index: false, follow: false },
};

export default async function VerificationPage() {
  const session = await currentSession();
  if (!session)
    return (
      <section className="section wrap">
        <p>
          <Link href="/sign-in">Sign in</Link>
        </p>
      </section>
    );
  if (session.subscription?.plan !== "student")
    return (
      <section className="section wrap">
        <h1>No student verification needed</h1>
        <p>
          Free education and Student Plus do not require proof of enrollment.
          Please do not upload identity or school documents.
        </p>
        <Link href="/students">Continue learning</Link>
      </section>
    );
  return (
    <section className="section wrap">
      <h1>Student verification</h1>
      <p>
        Current status: {session.subscription?.verificationStatus ?? "none"}.
      </p>
      <p>
        Upload a document that shows you are enrolled, or send an attestation
        with term dates. Redact account numbers, full birth dates, and
        government ID numbers. A card with no dates cannot be approved. Files
        are encrypted, opened only by a reviewer with an authenticator, and
        scheduled for deletion 14 days after a decision, or after 30 days while
        pending. Actual deletion depends on the retention service being enabled.
      </p>
      <VerificationForms />
    </section>
  );
}
