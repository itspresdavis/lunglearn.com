import type { Metadata } from "next";
import Link from "next/link";
import { HubHeading, HubLinks } from "@/components/learning/hub-layout";
import { Icon } from "@/components/ui/icon";
import { courses, lessonsIn } from "@/content/curriculum";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { siteShareImage } from "@/lib/site-social";
import entryStyles from "@/styles/audience-entry.module.css";
import styles from "./outlines.module.css";

const title = "Teaching outlines";
const description =
  "Find printable respiratory therapy teaching outlines with learning objectives, questions for class discussion, and links to student readings.";
const url = "/educators/resources";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    siteName: "Lung Learn",
    title: `${title} · Lung Learn`,
    description,
    url,
    images: [siteShareImage],
  },
};

export default function TeachingResourcesPage() {
  const groups = courses
    .map((course) => ({
      course,
      lessons: lessonsIn(course.slug).filter(isPubliclyReadableItem),
    }))
    .filter(({ lessons }) => lessons.length > 0);

  return (
    <section
      className={`section wrap study-hub ${entryStyles.entry} ${styles.index}`}
    >
      <Link className={styles.back} href="/educators">
        <Icon name="back" size={17} /> Educator resources
      </Link>
      <HubHeading title="Teaching outlines">
        Choose a lesson to see its learning objectives and a question you can
        use in class.
      </HubHeading>
      {groups.length ? (
        <>
          <nav className="study-hub-jumps" aria-label="Courses">
            {groups.map(({ course }) => (
              <a key={course.slug} href={`#${course.slug}`}>
                {course.title}
              </a>
            ))}
          </nav>
          <div className={styles.groups}>
            {groups.map(({ course, lessons }) => (
              <section
                className="study-hub-panel"
                id={course.slug}
                key={course.slug}
                aria-labelledby={`${course.slug}-title`}
              >
                <h2 id={`${course.slug}-title`}>{course.title}</h2>
                <HubLinks
                  links={lessons.map((lesson) => ({
                    href: `/educators/resources/${course.slug}/${lesson.slug}`,
                    title: lesson.title,
                    description: `${lesson.minutes} min reading · ${lesson.level}`,
                  }))}
                />
              </section>
            ))}
          </div>
        </>
      ) : (
        <p>Teaching outlines are currently unavailable.</p>
      )}
    </section>
  );
}
