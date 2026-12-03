import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Editorial standards",
  description:
    "How LungLearn checks sources, requests clinical review, and handles corrections.",
  alternates: { canonical: "/editorial" },
};
export default function EditorialStandards() {
  return (
    <article className="section wrap reading">
      <p className="kicker">Accuracy & accountability</p>
      <h1>Our editorial standards</h1>
      <p className="lede">
        Respiratory education needs reliable sources, appropriate clinical
        review, and clear limits.
      </p>
      <h2>Know the status of a resource</h2>
      <p>
        Clinical material currently available on LungLearn is identified as
        requiring clinical review. It is educational draft material, not a
        reviewed clinical reference or individualized treatment advice. Use the
        linked official sources and your healthcare team for care decisions.
      </p>
      <h2>Before clinical publication</h2>
      <ol>
        <li>
          An editor verifies citations against original guidelines, official
          medicine labeling, or authoritative educational sources.
        </li>
        <li>
          A qualified human reviewer checks accuracy, clinical scope, safety,
          accessibility, and the resource’s intended audience.
        </li>
        <li>
          An editor verifies the reviewer’s credentials and records the dated
          approval, review evidence, content version, and next review date.
        </li>
        <li>
          The reviewed change passes automated checks and editorial approval
          before publication.
        </li>
      </ol>
      <p>
        Automated formula tests and source links support this process; they do
        not replace clinical review. We do not invent reviewers or endorsements.
      </p>
      <h2>Updates and corrections</h2>
      <p>
        Resources that need a new review, have expired review dates, or lack
        approval evidence are excluded from search-engine indexing. Clinical
        drafts remain visibly labeled. Corrections are recorded with the content
        version and reviewed before republication.
      </p>
      <p>
        <Link className="underline" href="/report">
          Report an error or accessibility problem
        </Link>
        . Please do not include medical records or other private health
        information.
      </p>
      <h2>Editorial independence</h2>
      <p>
        Essential patient and professional education is free. Any future
        advertising or sponsorship must be clearly identified and must not
        determine clinical conclusions or buy editorial approval.
      </p>
    </article>
  );
}
