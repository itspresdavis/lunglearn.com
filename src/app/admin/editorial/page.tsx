import Link from "next/link";
import { notFound } from "next/navigation";
import { currentSession } from "@/lib/session";
import { publicationRecords } from "@/lib/publication-records";
import { isPubliclyReadable } from "@/lib/editorial";
import {
  editorialGroups,
  editorialQueue,
  publicationStates,
  type EditorialQueueParams,
} from "@/lib/editorial-queue";
import styles from "./editorial-queue.module.css";

const airwayAssignment = {
  href: "/academy/cardiopulmonary/airway-nose-to-alveolus",
  version: 2,
};

const queuePath = "/admin/editorial";

export default async function EditorialPage({
  searchParams,
}: {
  searchParams?: Promise<EditorialQueueParams>;
}) {
  const session = await currentSession();
  if (!session || !["admin", "editor", "reviewer"].includes(session.user.role))
    notFound();
  const items = publicationRecords();
  const queue = editorialQueue(items, (await searchParams) ?? {});
  const airway = items.find(({ href }) => href === airwayAssignment.href);
  const currentAssignment =
    airway?.item.editorial.version === airwayAssignment.version;
  const pageLink = (page: number) => {
    const params = new URLSearchParams({ page: String(page) });
    if (queue.query) params.set("q", queue.query);
    if (queue.group) params.set("group", queue.group);
    if (queue.state) params.set("state", queue.state);
    return `${queuePath}?${params}#publication-inventory`;
  };
  return (
    <div>
      <h1>Editorial review queue</h1>
      <section aria-labelledby="assigned-review" className={styles.assignment}>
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
        <p>
          <Link href="/admin/editorial?group=simulator#publication-inventory">
            Review the simulator modules
          </Link>{" "}
          after the airway lesson. The queue shows each module’s version and
          approval requirements.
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
      <section
        aria-labelledby="publication-inventory"
        className={styles.inventory}
      >
        <h2 id="publication-inventory">Publication inventory</h2>
        <p>
          {queue.clinicalPublished} of {queue.clinicalTotal} active clinical
          resources are published with current review evidence.
        </p>
        <dl className={styles.counts}>
          {Object.entries(publicationStates).map(([state, label]) => (
            <div key={state}>
              <dt>{label}</dt>
              <dd>{queue.counts[state as keyof typeof publicationStates]}</dd>
            </div>
          ))}
        </dl>
        <form
          action={`${queuePath}#publication-inventory`}
          method="get"
          role="search"
          aria-label="Filter editorial inventory"
          className={styles.filters}
        >
          <label className="field">
            Search titles and paths
            <input
              name="q"
              type="search"
              maxLength={120}
              defaultValue={queue.query}
            />
          </label>
          <label className="field">
            Resource type
            <select name="group" defaultValue={queue.group}>
              <option value="">All resources</option>
              {Object.entries(editorialGroups).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Publication status
            <select name="state" defaultValue={queue.state}>
              <option value="">Any status</option>
              {Object.entries(publicationStates).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button className="btn" type="submit">
            Apply filters
          </button>
          {(queue.query || queue.group || queue.state) && (
            <Link href={`${queuePath}#publication-inventory`}>
              Clear filters
            </Link>
          )}
        </form>
        {queue.entries.length ? (
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Editorial inventory results"
          >
            <table>
              <caption>
                Showing {queue.first + 1}–{queue.first + queue.entries.length}{" "}
                of {queue.total} resources
              </caption>
              <thead>
                <tr>
                  <th scope="col">Resource</th>
                  <th scope="col">State and version</th>
                  <th scope="col">Recorded review</th>
                  <th scope="col">Publication requirements</th>
                </tr>
              </thead>
              <tbody>
                {queue.entries.map(({ title, href, item, blockers, state }) => (
                  <tr key={href}>
                    <th scope="row">
                      {isPubliclyReadable(item.editorial.status) ? (
                        <Link href={href}>{title}</Link>
                      ) : (
                        title
                      )}
                    </th>
                    <td>
                      {item.editorial.status.replaceAll("_", " ")}
                      <br />
                      Version {item.editorial.version} · reviewed version{" "}
                      {item.editorial.reviewedVersion ?? "not recorded"}
                    </td>
                    <td>
                      {item.editorial.reviewer?.name ??
                        "No reviewer sign-off recorded"}
                      {item.editorial.reviewDueOn && (
                        <>
                          <br />
                          Next review {item.editorial.reviewDueOn}
                        </>
                      )}
                    </td>
                    <td>
                      {state === "archived" ? (
                        "Withdrawn"
                      ) : blockers.length ? (
                        <details>
                          <summary>
                            {blockers.length}{" "}
                            {blockers.length === 1
                              ? "requirement"
                              : "requirements"}{" "}
                            to resolve
                          </summary>
                          <ul>
                            {blockers.map((reason) => (
                              <li key={reason}>{reason}</li>
                            ))}
                          </ul>
                        </details>
                      ) : state === "pending" ? (
                        "Editorial state requires action"
                      ) : (
                        publicationStates[state]
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No resources match these filters.</p>
        )}
        {queue.totalPages > 1 && (
          <nav
            aria-label="Editorial inventory pages"
            className={styles.pagination}
          >
            {queue.page > 1 && (
              <Link href={pageLink(queue.page - 1)}>Previous page</Link>
            )}
            <span>
              Page {queue.page} of {queue.totalPages}
            </span>
            {queue.page < queue.totalPages && (
              <Link href={pageLink(queue.page + 1)}>Next page</Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
