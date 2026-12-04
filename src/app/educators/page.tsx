import type { Metadata } from "next";
import Link from "next/link";
import { EducatorPanel } from "@/components/account/educator-panel";
import { InquiryForm } from "@/components/account/inquiry-form";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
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
    <div className="section wrap-wide study-hub">
      <HubHeading title="Educator resources">
        Prepare for class with lesson outlines and share readings or practice
        activities with your students.
      </HubHeading>
      <div className="study-hub-grid study-hub-grid-main">
        <section className="study-hub-panel study-hub-feature">
          <Icon name="book" size={24} className="study-hub-feature-icon" />
          <h2>Printable outlines</h2>
          <p>Print an outline for any of the {lessons.length} lessons.</p>
          <Link
            className="study-hub-feature-action"
            href="/educators/resources"
          >
            Browse lesson outlines <Icon name="arrow" size={18} />
          </Link>
        </section>
        <section className="study-hub-panel">
          <h2>Share with your class</h2>
          <HubLinks
            links={[
              { href: "/academy", title: "Courses and lessons", icon: "book" },
              {
                href: "/practice",
                title: "Practice activities",
                icon: "practice",
              },
            ]}
          />
          <p>No account or paid membership is needed for these resources.</p>
        </section>
      </div>
      <aside className="study-hub-note">
        <Icon name="info" size={19} />
        <p>
          Clinical content is awaiting qualified review. Use these resources as
          a supplement to your curriculum.
        </p>
        <Link href="/editorial">Editorial standards</Link>
      </aside>
      <section
        className="study-hub-section"
        aria-labelledby="educator-account-title"
      >
        <h2 id="educator-account-title">Classrooms and program inquiries</h2>
        {!available ? (
          <div
            className="study-hub-panel study-hub-soft study-hub-account"
            role="status"
          >
            <p>
              Classrooms and program inquiries are not available yet because the
              account service is not enabled on this deployment.
            </p>
          </div>
        ) : !session ? (
          <div className="study-hub-panel study-hub-account">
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
    </div>
  );
}
