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
        files are encrypted at rest and excluded from application analytics. An
        authorized reviewer can create a link that works once and expires in 60
        seconds. Anyone holding that link can use it until it expires or is
        used. Legacy files become eligible for deletion 14 days after a decision
        or after 30 days while pending. The production retention schedule must
        be activated before deletion timing can be guaranteed.
      </p>
      <p>
        The tutor sends your question to LungLearn’s server, which searches its
        resource catalog. Questions are not sent to a generative AI provider. Do
        not enter personal medical information into questions, notes, or
        correction reports.
      </p>
      <p>
        When correction reporting is available, it saves your issue description,
        the page path, issue type and a receipt. The report carries no account
        identity. To limit spam, the server stores a keyed digest of the network
        identifier separately from the report.
      </p>
      <p>
        Library searches appear in the page address and may be kept in your
        browser history or received by the site’s hosting provider. Avoid
        entering names, medical histories or other personal information in a
        search. Search API responses are marked not to be stored in shared
        caches.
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
        You can clear this learning history and stop saving with the
        browser-learning controls on the homepage or anatomy practice page.
        Browser deletion, private browsing or storage limits may also remove it.
        Essential education remains available when saving is off or storage
        fails.
      </p>
      <p>
        The site also stores separate preferences in your browser, including
        theme, atlas lightweight mode, saved atlas selections and, where the
        study desk is available, a study goal and exam date. The
        learning-history controls do not clear those separate preferences. You
        can remove them through your browser’s site-data settings.
      </p>
      <h2>Optional video supplements</h2>
      <p>
        Approved lessons may include a supplement hosted by YouTube. The player
        connects to YouTube after you choose to load it. YouTube may receive
        your IP address, browser information and this site&apos;s origin, even
        in its privacy-enhanced mode. You can read the lesson without loading a
        player. Google describes its data handling in its{" "}
        <a className="underline" href="https://policies.google.com/privacy">
          privacy policy
        </a>
        .
      </p>
      <h2>Advertising</h2>
      <p>
        The application does not currently load an advertising network. Any
        future advertising requires a separate privacy and consent review before
        it is enabled.
      </p>
    </article>
  );
}
