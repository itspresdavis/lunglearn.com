import type { Metadata } from "next";
import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { getTopicPath, topicContexts } from "@/content/topic-paths";
import { TopicIndex } from "@/components/topic-index";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { hasDailyPractice } from "@/lib/daily-practice";
import { dailyPracticeHref } from "@/lib/site-navigation";
import { siteShareImage } from "@/lib/site-social";
import { topicStepHref } from "@/lib/topic-navigation";
import styles from "@/styles/audience-entry.module.css";
import "@/styles/student-learning.css";

const title = "Respiratory therapy students";
const description =
  "Free respiratory therapy lessons, anatomy and practice. Start with the foundations, study a topic or return to reading saved in this browser.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/students" },
  openGraph: {
    type: "website",
    siteName: "Lung Learn",
    title: `${title} · Lung Learn`,
    description,
    url: "/students",
    images: [siteShareImage],
  },
};

const studyTools = [
  { href: "/atlas", title: "Anatomy atlas", icon: "lungs" },
  { href: "/practice/ventilation", title: "Ventilation lab", icon: "layers" },
  { href: "/practice", title: "All practice activities", icon: "practice" },
  { href: "/calculators", title: "Calculators", icon: "calculator" },
] as const;

const quickLinks = [
  { href: "/practice/abg/quick", title: "ABG practice" },
  { href: "#student-topics-section", title: "Browse topics" },
  { href: "/academy", title: "All lessons" },
] as const;

export default function StudentsPage() {
  const [firstLesson, ...foundations] = lessonsIn("foundations");
  const daily = hasDailyPractice();
  const airway = getTopicPath("airway-anatomy");
  const firstAirwayStep = airway?.steps.find((step) => step.kind === "lesson");
  const airwayQuestion = airway?.steps.find((step) => step.kind === "question");
  return (
    <div
      className={`section wrap-wide study-hub student-entry ${styles.entry}`}
    >
      <HubHeading title="Respiratory therapy students">
        Lessons and practice for RT school.
      </HubHeading>
      <StudentCourseProgress
        topics={topicContexts}
        courses={courses.map((course) => ({
          slug: course.slug,
          title: course.title,
          lessons: lessonsIn(course.slug).map(({ slug, title }) => ({
            slug,
            title,
          })),
        }))}
      />
      {airway && firstAirwayStep && (
        <section className={styles.firstStep} aria-labelledby="student-start">
          <div>
            <h2 id="student-start">Start with the airways</h2>
            <p>
              Trace airflow, find the structures in the atlas, then test
              yourself.
            </p>
          </div>
          <div className={styles.actions}>
            <Link
              className="btn"
              href={topicStepHref(airway.slug, firstAirwayStep.href)}
            >
              Start airway lesson <Icon name="arrow" size={18} />
            </Link>
            {airwayQuestion && (
              <Link
                className={styles.secondary}
                href={topicStepHref(airway.slug, airwayQuestion.href)}
              >
                Try one airway question
              </Link>
            )}
            <Link className={styles.secondary} href={`/topics/${airway.slug}`}>
              See the study steps
            </Link>
          </div>
        </section>
      )}
      <nav
        className={
          daily
            ? `${styles.quickLinks} ${styles.studentQuickLinks}`
            : styles.quickLinks
        }
        aria-label="Other ways to study"
      >
        <HubLinks
          links={
            daily
              ? [
                  { href: dailyPracticeHref, title: "Daily practice" },
                  ...quickLinks,
                ]
              : quickLinks
          }
        />
      </nav>
      <div className="study-hub-grid study-hub-grid-main">
        <section
          className="study-hub-panel study-hub-soft study-hub-foundations"
          aria-labelledby="student-first-course-title"
        >
          <h2 id="student-first-course-title">Foundations</h2>
          <p>
            Start with the role of the RT, terminology, and professional
            responsibilities.
          </p>
          <Link
            className="btn"
            href={`/academy/${firstLesson.course}/${firstLesson.slug}`}
          >
            Start foundations <Icon name="arrow" size={18} />
          </Link>
          <details>
            <summary>More foundations lessons</summary>
            <HubLinks
              links={foundations.map((lesson) => ({
                href: `/academy/${lesson.course}/${lesson.slug}`,
                title: lesson.title,
              }))}
            />
          </details>
        </section>
        <section
          className="study-hub-cards study-hub-student-tools"
          aria-labelledby="student-tools-title"
        >
          <h2 id="student-tools-title" className="sr-only">
            Study tools
          </h2>
          <HubLinks links={studyTools} />
        </section>
      </div>
      <section
        className="study-hub-section study-hub-topics"
        aria-labelledby="student-topics"
        id="student-topics-section"
      >
        <h2 id="student-topics">Study by topic</h2>
        <TopicIndex />
      </section>
      <aside className="study-hub-note">
        <Icon name="info" size={19} />
        <p>Free to use without an account. Clinical review pending.</p>
        <nav aria-label="Learning and editorial information">
          <Link href="/editorial">Editorial standards</Link>
          <Link href="/learn">My learning</Link>
        </nav>
      </aside>
    </div>
  );
}
