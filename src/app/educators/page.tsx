import type { Metadata } from "next";
import Link from "next/link";
import { EducatorPanel } from "@/components/account/educator-panel";
import { InquiryForm } from "@/components/account/inquiry-form";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { lessons } from "@/content/curriculum";
import { getTopicPath } from "@/content/topic-paths";
import { currentSession } from "@/lib/session";
import { accountsAvailable } from "@/server/runtime-store";
import styles from "@/styles/audience-entry.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Educator resources",
  robots: { index: false, follow: true },
};

export default async function EducatorsPage() {
  const available = accountsAvailable();
  const session = available ? await currentSession() : null;
  const airway = getTopicPath("airway-anatomy");
  return (
    <div className={`section wrap-wide study-hub ${styles.entry}`}>
      <HubHeading title="Educator resources">
        Plan a class and share readings or practice with your students.
      </HubHeading>
      <section className={styles.firstStep} aria-labelledby="educator-start">
        <div>
          <h2 id="educator-start">Choose a teaching outline</h2>
          <p>Print an outline for any of the {lessons.length} lessons.</p>
        </div>
        <div className={styles.actions}>
          <Link className="btn" href="/educators/resources">
            Open lesson outlines <Icon name="arrow" size={18} />
          </Link>
          {airway && (
            <Link className={styles.secondary} href={`/topics/${airway.slug}`}>
              See the airway study steps
            </Link>
          )}
        </div>
      </section>
      <section
        className={`${styles.share} study-hub-panel`}
        aria-labelledby="educator-share"
      >
        <h2 id="educator-share">Share with your class</h2>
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
              Classroom tools and program inquiries are currently unavailable.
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
