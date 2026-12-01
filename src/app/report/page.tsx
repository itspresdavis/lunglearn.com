import type { Metadata } from "next";
import Link from "next/link";
import { ReportForm } from "@/components/report-form";
import { internalLearningUrl } from "@/lib/topic-navigation";
import { accountsAvailable } from "@/server/runtime-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Report an error",
  robots: { index: false, follow: false },
};

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ href?: string | string[] }>;
}) {
  const { href } = await searchParams;
  const source = internalLearningUrl(href);
  // Query strings can contain search terms or learner-entered values. The
  // correction queue only needs the resource path; users can name a section.
  const safe = source && source.pathname.length <= 300 ? source.pathname : "/";
  const available = accountsAvailable();
  return (
    <section className="section wrap schema">
      <h1>Report an error</h1>
      <p>
        Use this for a wrong fact, a broken interaction, or a citation that does
        not say what the page claims.
      </p>
      <p>
        Describe the page or section, but do not include a patient’s name,
        medical history, or other personal information. Page query parameters
        are not included in a report.
      </p>
      {available ? (
        <>
          <p>
            Reports are saved to the correction queue. They do not unpublish a
            page by themselves. You do not need to sign in to report a problem.
          </p>
          <ReportForm href={safe} />
        </>
      ) : (
        <>
          <div className="banner" role="status">
            <h2>Online reporting is not available yet</h2>
            <p>
              This page cannot submit a report or add it to the correction
              queue. Keep the page address and a short description so you can
              report the problem when the service is available.
            </p>
          </div>
          <dl className="facts">
            <div>
              <dt>Page to report</dt>
              <dd>
                <code>{safe}</code>
              </dd>
            </div>
          </dl>
          <p className="actions">
            <Link className="btn-quiet" href={safe}>
              Return to the resource
            </Link>
            <Link href="/editorial">Read the editorial policy</Link>
          </p>
        </>
      )}
    </section>
  );
}
