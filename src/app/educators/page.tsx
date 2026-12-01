import type { Metadata } from "next";
import Link from "next/link";
import { EducatorPanel } from "@/components/account/educator-panel";
import { InquiryForm } from "@/components/account/inquiry-form";
import { lessons } from "@/content/curriculum";
import { currentSession } from "@/lib/session";
import { accountsAvailable } from "@/server/runtime-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Educator resources",
  robots: { index: false, follow: true },
};

export default async function EducatorsPage() {
  const available = accountsAvailable();
  const session = available ? await currentSession() : null;
  return (
    <section className="section wrap">
      <p className="kicker">Teaching</p>
      <h1>Educator resources</h1>
      <p className="lede">
        Print {lessons.length} lesson outlines and share free lessons and
        practice with your class. Clinical content is awaiting qualified review;
        these resources are not an accredited curriculum.
      </p>
      <section aria-labelledby="free-teaching-title">
        <h2 id="free-teaching-title">Free teaching resources</h2>
        <p className="actions">
          <Link className="btn" href="/educators/resources">
            Printable outlines
          </Link>
          <Link href="/academy">Courses and lessons</Link>
          <Link href="/practice">Practice activities</Link>
        </p>
        <p>No account or paid membership is needed to use these resources.</p>
      </section>
      <section aria-labelledby="educator-account-title">
        <h2 id="educator-account-title">Classrooms and program inquiries</h2>
        {!available ? (
          <div className="banner" role="status">
            <p>
              Classrooms and program inquiries are not available yet because the
              account service is not enabled on this deployment.
            </p>
            <p>You can use the teaching resources above without signing in.</p>
          </div>
        ) : !session ? (
          <div className="banner">
            <p>
              Sign in to manage private classrooms, assignments or a program
              inquiry. No paid membership is required.
            </p>
            <Link className="btn" href="/sign-in?next=/educators">
              Sign in for classroom tools
            </Link>
          </div>
        ) : (
          <>
            <EducatorPanel />
            <InquiryForm />
          </>
        )}
      </section>
    </section>
  );
}
