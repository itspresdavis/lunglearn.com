import Link from "next/link";
import { notFound } from "next/navigation";
import { currentSession } from "@/lib/session";
import { publicationRecords } from "@/lib/publication-records";
import { publishBlockers } from "@/lib/editorial";
export default async function EditorialPage() {
  const session = await currentSession();
  if (!session || !["admin", "editor", "reviewer"].includes(session.user.role))
    notFound();
  const items = publicationRecords();
  return (
    <div>
      <h1>Editorial review queue</h1>
      <section aria-labelledby="assigned-review">
        <h2 id="assigned-review">Assigned review</h2>
        <p>
          Assigned to <strong>P. Davis, RRT</strong>. Credential verification
          and decisions for the specific versions are pending.
        </p>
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
              <th>Reviewer / next review</th>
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
                  {item.editorial.reviewer?.name ?? "Unassigned"}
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
