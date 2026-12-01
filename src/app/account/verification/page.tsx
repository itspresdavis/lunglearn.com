import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "No enrollment documents required",
  robots: { index: false, follow: false },
};

export default function VerificationPage() {
  return (
    <section className="section wrap reading">
      <h1>No enrollment documents required</h1>
      <p>
        Lung Learn’s learning resources are free for everyone. You do not need
        to prove that you are a student or upload school or identity documents.
      </p>
      <p>
        Existing records are retained under the applicable privacy and retention
        policies. This change does not delete previously submitted records.
      </p>
      <div className="actions">
        <Link className="btn" href="/practice">
          Continue practicing
        </Link>
        <Link href="/legal/privacy">Read the privacy policy</Link>
      </div>
    </section>
  );
}
