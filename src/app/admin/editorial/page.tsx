import Link from "next/link";
import { notFound } from "next/navigation";
import { currentSession } from "@/lib/session";
import { publicationRecords } from "@/lib/publication-records";
import { publishBlockers } from "@/lib/editorial";

const airwayAssignment = {
  href: "/academy/cardiopulmonary/airway-nose-to-alveolus",
  version: 2,
};

export default async function EditorialPage() {
  const session = await currentSession();
  if (!session || !["admin", "editor", "reviewer"].includes(session.user.role))
    notFound();
  const items = publicationRecords();
  const airway = items.find(({ href }) => href === airwayAssignment.href);
  const currentAssignment =
    airway?.item.editorial.version === airwayAssignment.version;
  return (
    <div>
      <h1>Editorial review queue</h1>
      <section aria-labelledby="assigned-review">
        <h2 id="assigned-review">Assigned review</h2>
        <p>
          Assigned to <strong>P. Davis, RRT</strong>. Credential verification
          and decisions for the specific versions are pending.
        </p>
        <h3>Next lesson to review</h3>
        <p>
          {currentAssignment ? (
            <>
              <Link href={airwayAssignment.href}>{airway.title}</Link>, version{" "}
              {airwayAssignment.version}. Read the lesson, try the atlas on a
              phone, and check the answers against the cited sources.
            </>
          ) : (
            <>
              The airway lesson assignment needs updating. It covers version{" "}
              {airwayAssignment.version}.
            </>
          )}
        </p>
        <p>
          Record your decision for the version you reviewed. Verify the
          credential and license separately.{" "}
          <a href="https://practitionerportal.nbrc.org/directory/all">
            NBRC credential directory
          </a>
          {" · "}
          <a href="https://www.mass.gov/info-details/check-a-health-profession-license">
            Massachusetts license lookup
          </a>
        </p>
        <details>
          <summary>Earlier review assignments</summary>
          <ul>
            <li>
              <Link href="/patients/asthma">Asthma handout</Link>
            </li>
            <li>
              <Link href="/admin/editorial/lesson-visuals/quiet-breath-cycle">
                Quiet-breath figure and recall questions
              </Link>
            </li>
            <li>
              <Link href="/practice/ventilation">Ventilation laboratory</Link>
            </li>
            <li>
              <Link href="/practice/abg">Blood gas laboratory</Link>
            </li>
            <li>
              <Link href="/calculators">Respiratory calculators</Link>
            </li>
            <li>
              <Link href="/board-prep">Examination guide and practice</Link>
            </li>
          </ul>
        </details>
      </section>
      <p>
        <Link href="/admin/editorial/videos">
          Review educational video candidates
        </Link>
      </p>
      <p>
        {items.length} resources. Approval requires a reviewed source change,
        verified human credentials, dated evidence, and a future review date.
        This queue does not confer clinical approval.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Resource</th>
              <th>State</th>
              <th>Recorded reviewer / next review</th>
              <th>Publication requirements</th>
            </tr>
          </thead>
          <tbody>
            {items.map(({ title, href, item }) => (
              <tr key={href}>
                <td>
                  <Link href={href}>{title}</Link>
                </td>
                <td>
                  {item.editorial.status.replaceAll("_", " ")}
                  <br />
                  Version {item.editorial.version} · reviewed version{" "}
                  {item.editorial.reviewedVersion ?? "not recorded"}
                </td>
                <td>
                  {item.editorial.reviewer?.name ??
                    "No reviewer sign-off recorded"}
                  <br />
                  {item.editorial.reviewDueOn ?? "Not scheduled"}
                </td>
                <td>
                  <ul>
                    {publishBlockers(item).map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
