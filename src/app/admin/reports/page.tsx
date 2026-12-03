import { notFound } from "next/navigation";
import { ResolveReport } from "@/components/admin-forms";
import { currentSession } from "@/lib/session";
import {
  CORRECTION_QUEUE_LIMIT,
  correctionCategories,
} from "@/lib/corrections";
import { getStore } from "@/server/runtime-store";

export default async function ReportsAdminPage() {
  const session = await currentSession();
  if (!session || !["admin", "editor", "reviewer"].includes(session.user.role))
    notFound();
  const store = getStore();
  const [open, resolved] = await Promise.all([
    store.listReports("open"),
    store.listReports("resolved"),
  ]);
  return (
    <div>
      <h1>Correction queue</h1>
      <p>
        Review the oldest reports first. Escalate a potentially harmful clinical
        error immediately. Resolve an item after the correction ships or the
        editorial disposition is recorded.
      </p>
      <section aria-labelledby="open-corrections">
        <h2 id="open-corrections">Open corrections</h2>
        {open.length === CORRECTION_QUEUE_LIMIT ? (
          <p>Showing the first {CORRECTION_QUEUE_LIMIT} open reports.</p>
        ) : null}
        {open.map((report) => (
          <article key={report.id} className="card">
            <h3>{correctionCategories[report.category ?? "other"]}</h3>
            <p>
              <code>{report.href}</code> ·{" "}
              <time dateTime={report.at}>{report.at.slice(0, 10)}</time>
            </p>
            <p>{report.message}</p>
            <p>
              Receipt <code>{report.id}</code>
            </p>
            <ResolveReport id={report.id} />
          </article>
        ))}
        {open.length === 0 ? <p>No open reports.</p> : null}
      </section>
      <section aria-labelledby="resolved-corrections">
        <h2 id="resolved-corrections">Recently resolved</h2>
        {resolved.length ? (
          <ul>
            {resolved.map(({ id, href, resolvedAt }) => (
              <li key={id}>
                <code>{href}</code>
                {resolvedAt ? (
                  <>
                    {" "}
                    ·{" "}
                    <time dateTime={resolvedAt}>{resolvedAt.slice(0, 10)}</time>
                  </>
                ) : null}{" "}
                · <code>{id}</code>
              </li>
            ))}
          </ul>
        ) : (
          <p>No resolved reports.</p>
        )}
      </section>
    </div>
  );
}
