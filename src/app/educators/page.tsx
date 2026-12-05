import type { Metadata } from "next";
import Link from "next/link";
import { EducatorPanel } from "@/components/account/educator-panel";
import { InquiryForm } from "@/components/account/inquiry-form";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { getLesson } from "@/content/curriculum";
import { getTopicPath } from "@/content/topic-paths";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { siteShareImage } from "@/lib/site-social";
import { currentSession } from "@/lib/session";
import { topicStepHref } from "@/lib/topic-navigation";
import { accountsAvailable } from "@/server/runtime-store";
import entryStyles from "@/styles/audience-entry.module.css";
import styles from "./educator.module.css";

export const dynamic = "force-dynamic";

const title = "Teaching resources for respiratory care";
const description =
  "Find printable teaching outlines, classroom activities, and shareable respiratory care lessons.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/educators" },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    siteName: "Lung Learn",
    title: `${title} · Lung Learn`,
    description,
    url: "/educators",
    images: [siteShareImage],
  },
};

export default async function EducatorsPage() {
  const available = accountsAvailable();
  const session = available ? await currentSession() : null;
  const airway = getTopicPath("airway-anatomy");
  const airwayLesson = getLesson("cardiopulmonary", "airway-nose-to-alveolus");
  const activity = airway?.steps
    .filter(
      ({ kind }) =>
        kind === "lesson" || kind === "anatomy" || kind === "question",
    )
    .slice(0, 3);

  return (
    <div className={`section wrap-wide study-hub ${entryStyles.entry}`}>
      <HubHeading title="For respiratory care educators">
        Choose a lesson, find a classroom activity, and share it with your
        students.
      </HubHeading>

      <div className={styles.workspace}>
        <section
          className={`study-hub-panel study-hub-soft ${styles.outlines}`}
          aria-labelledby="educator-start"
        >
          <h2 id="educator-start">Plan your next class</h2>
          <p>
            Pick a lesson for its learning objectives, a discussion question,
            and a printable outline.
          </p>
          <Link className="btn" href="/educators/resources">
            Find teaching outlines <Icon name="arrow" size={18} />
          </Link>
        </section>
        {airway &&
          isPubliclyReadableItem(airwayLesson) &&
          activity?.length === 3 && (
            <section
              className={`study-hub-panel ${styles.activity}`}
              aria-labelledby="class-activity"
            >
              <h2 id="class-activity">Try an airway anatomy activity</h2>
              <ol>
                {activity.map((step) => (
                  <li key={step.href}>
                    <Link href={topicStepHref(airway.slug, step.href)}>
                      <strong>{step.stage}</strong>
                      <span>{step.purpose}</span>
                    </Link>
                  </li>
                ))}
              </ol>
              <Link
                className={entryStyles.secondary}
                href={`/topics/${airway.slug}`}
              >
                Open the full airway study path <Icon name="arrow" size={16} />
              </Link>
            </section>
          )}
      </div>
      <section className={styles.share} aria-labelledby="educator-share">
        <h2 id="educator-share">Share with your class</h2>
        <p>No account or paid membership is needed for these resources.</p>
        <HubLinks
          links={[
            { href: "/academy", title: "Courses and lessons", icon: "book" },
            {
              href: "/practice",
              title: "Practice activities",
              icon: "practice",
            },
            {
              href: "/patients",
              title: "Plain-language patient guides",
              icon: "help",
            },
          ]}
        />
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
          <p>
            Classroom tools and program inquiries are currently unavailable.
          </p>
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
