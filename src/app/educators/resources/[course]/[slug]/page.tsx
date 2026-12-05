import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { EditorialNote, References } from "@/components/prose";
import { Icon } from "@/components/ui/icon";
import { getCourse, getLesson, lessons } from "@/content/curriculum";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { siteShareImage } from "@/lib/site-social";
import styles from "../../outlines.module.css";

type Params = { course: string; slug: string };

export function generateStaticParams() {
  return lessons
    .filter(isPubliclyReadableItem)
    .map(({ course, slug }) => ({ course, slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { course, slug } = await params;
  const lesson = getLesson(course, slug);
  if (!isPubliclyReadableItem(lesson)) return {};

  const title = `Teaching outline · ${lesson.title}`;
  const description = lesson.checks.length
    ? `Printable outline for “${lesson.title}” with learning objectives, a class discussion question, and a link to the student reading.`
    : `Printable outline for “${lesson.title}” with learning objectives and a link to the student reading.`;
  const url = `/educators/resources/${course}/${slug}`;

  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Lung Learn",
      title: `${title} · Lung Learn`,
      description,
      url,
      images: [siteShareImage],
    },
  };
}

export default async function TeachingOutlinePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { course, slug } = await params;
  const lesson = getLesson(course, slug);
  if (!isPubliclyReadableItem(lesson)) notFound();
  const courseTitle = getCourse(course)?.title;
  const lessonHref = `/academy/${course}/${slug}`;
  const lessonUrl = new URL(
    lessonHref,
    process.env.NEXT_PUBLIC_SITE_URL || "https://lunglearn.com",
  );
  const starterQuestion = lesson.checks[0];

  return (
    <article className={`section wrap reading ${styles.outline}`}>
      <Link
        className={`${styles.back} no-print`}
        href={`/educators/resources#${course}`}
      >
        <Icon name="back" size={17} /> All teaching outlines
      </Link>
      <header className={styles.heading}>
        {courseTitle && <p>{courseTitle}</p>}
        <h1>{lesson.title}</h1>
        <p className={styles.meta}>
          Teaching outline · {lesson.minutes} min reading ·{" "}
          <span>{lesson.level}</span>
        </p>
        <div className={`${styles.actions} no-print`}>
          <PrintButton label="Print outline" />
          <Link className={styles.lessonLink} href={lessonHref}>
            Open the lesson <Icon name="arrow" size={16} />
          </Link>
        </div>
        <p className={styles.printLink}>
          Student reading <a href={lessonUrl.href}>{lessonUrl.href}</a>
        </p>
      </header>
      <section aria-labelledby="outline-objectives">
        <h2 id="outline-objectives">Learning objectives</h2>
        <ol>
          {lesson.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ol>
      </section>
      {starterQuestion && (
        <section className={styles.question} aria-labelledby="outline-question">
          <h2 id="outline-question">Ask the class</h2>
          <p>{starterQuestion.question}</p>
          <ol type="A">
            {starterQuestion.choices.map((choice) => (
              <li key={choice}>{choice}</li>
            ))}
          </ol>
          <Link
            className={`${styles.lessonLink} no-print`}
            href={`${lessonHref}#knowledge-check`}
          >
            Try the question and check the answer
          </Link>
        </section>
      )}
      <EditorialNote editorial={lesson.editorial} />
      <References references={lesson.references} />
    </article>
  );
}
