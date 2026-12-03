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
      <ul>
        <li>
          <Link href="/admin/editorial/videos">
            Review educational video candidates
          </Link>
        </li>
        <li>
          <Link href="/admin/editorial/lesson-visuals/quiet-breath-cycle">
            Preview the quiet-breath teaching figure
          </Link>
        </li>
      </ul>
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
