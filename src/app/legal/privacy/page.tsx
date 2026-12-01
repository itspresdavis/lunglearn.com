import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="section wrap prose">
      <h1>Privacy</h1>
      <p>
        An account stores an email address, a password hash, and study records
        you create. Sessions use an httpOnly cookie. The application does not
        sell personal information.
      </p>
      <p>
        Enrollment documents are not required for free access, and new
        verification uploads are not accepted. Existing student-verification
        files are encrypted at rest, excluded from analytics, and available to a
        reviewer only through a link that expires in 60 seconds and works once.
        Legacy files become eligible for deletion 14 days after a decision or
        after 30 days while pending. The production retention schedule must be
        activated before deletion timing can be guaranteed.
      </p>
      <p>
        The tutor searches LungLearn resources locally. Questions are not sent
        to a generative AI provider. Do not enter personal medical information
        into questions, notes, or correction reports.
      </p>
      <p>
        Lung Learn’s learning resources do not require payment. Historical
        payment records may remain with Stripe; Lung Learn does not store card
        numbers.
      </p>
    </article>
  );
}
