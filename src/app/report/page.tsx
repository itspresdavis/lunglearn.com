import type { Metadata } from "next";
import Link from "next/link";
import { CopyCorrectionDetails } from "@/components/copy-correction-details";
import { ReportForm } from "@/components/report-form";
import { correctionSource } from "@/lib/corrections";
import { publicationRecords } from "@/lib/publication-records";
import { correctionsAvailable } from "@/server/correction-configuration";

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
  const safe = correctionSource(href) ?? "/";
  const available = correctionsAvailable();
  const record = publicationRecords().find((item) => item.href === safe);
  const version = record?.item.editorial.version;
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
            Send an anonymous report to the correction queue. You do not need to
            sign in or provide contact information.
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
            {record && version && (
              <div>
                <dt>Resource version</dt>
                <dd>
                  {record.title}, version {version}
                </dd>
              </div>
            )}
          </dl>
          <p className="actions">
            <CopyCorrectionDetails
              path={safe}
              title={record?.title}
              version={version}
            />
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
