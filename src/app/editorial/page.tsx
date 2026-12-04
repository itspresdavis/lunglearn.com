import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Editorial standards",
  description:
    "How Lung Learn checks sources, labels drafts, and records clinical reviews and corrections.",
  alternates: { canonical: "/editorial" },
};
export default function EditorialStandards() {
  return (
    <article className="section wrap reading">
      <h1>Editorial standards</h1>
      <p className="lede">
        Every clinical learning resource has a review status. Use the sources on
        the page to check where its explanations come from.
      </p>
      <h2>What a draft label means</h2>
      <p>
        A page marked “Clinical review pending” is available for study while it
        awaits a qualified reviewer’s approval. For decisions about your own
        care, talk with your healthcare team.
      </p>
      <h2>Before clinical publication</h2>
      <ol>
        <li>
          Check each important claim against its source, such as a guideline,
          official medicine label, or textbook.
        </li>
        <li>
          A clinician with relevant qualifications checks the facts, examples,
          calculations, and wording for the intended audience.
        </li>
        <li>
          Verify the reviewer’s credentials and record their approval for that
          version of the resource. Record when the next review is due.
        </li>
        <li>
          Run automated checks and confirm the editorial record is complete
          before publishing the approved version.
        </li>
      </ol>
      <p>
        A citation shows where a claim came from. Clinical approval comes from a
        qualified reviewer checking the specific version of the resource.
      </p>
      <h2>Updates and corrections</h2>
      <p>
        Pages awaiting clinical review are labeled and kept out of search-engine
        indexing. We log corrections against their content version and review
        the corrected material before approval.
      </p>
      <p>
        <Link href="/report">Report an error or accessibility problem</Link>.
        Please do not include medical records or other private health
        information.
      </p>
      <h2>Editorial independence</h2>
      <p>
        The learning material is free. Sponsors and advertisers have no say in
        clinical conclusions or editorial approval.
      </p>
    </article>
  );
}
