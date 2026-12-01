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
      <h2>Optional saving in your browser</h2>
      <p>
        If you choose browser saving, Lung Learn stores recent lessons,
        completion marks, selected study goals, recent anatomical structures and
        your anatomy practice session on this device. It retains up to 40
        lessons, 12 structures and five recent practice summaries. This is not
        account synchronization. These records are not automatically uploaded
        when you sign in, and arbitrary clinical calculator inputs are not saved
        by this feature.
      </p>
      <p>
        Other people using the same browser profile may see this study history.
        You can clear it and stop saving with the browser-learning controls on
        the homepage or anatomy practice page. Browser deletion, private
        browsing or storage limits may also remove it. Essential education
        remains available when saving is off or storage fails.
      </p>
    </article>
  );
}
