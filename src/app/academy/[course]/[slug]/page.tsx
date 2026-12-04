import { isIndexable } from "@/lib/editorial";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Blocks, EditorialNote, References } from "@/components/prose";
import {
  AddTermsButton,
  BookmarkButton,
  CompleteLessonButton,
} from "@/components/learning/study-actions";
import { Icon } from "@/components/ui/icon";
import { OxygenExperiment } from "@/components/learning/oxygen-experiment";
import { LessonChecks } from "@/components/lesson-check";
import { GuestLessonTracker } from "@/components/learning/guest-learning";
import { TopicTrail } from "@/components/learning/topic-trail";
import { getAnatomy } from "@/content/anatomy";
import { topicContexts } from "@/content/topic-paths";
import {
  coursePlace,
  findLesson,
  getCourse,
  getLesson,
  lessons,
  lessonsIn,
} from "@/content/curriculum";
import "@/styles/study-courses.css";

type Params = { course: string; slug: string };

export function generateStaticParams() {
  return lessons.map((lesson) => ({
    course: lesson.course,
    slug: lesson.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { course, slug } = await params;
  const lesson = getLesson(course, slug);
  if (!lesson) return {};
  return {
    title: lesson.title,
    alternates: { canonical: `/academy/${lesson.course}/${lesson.slug}` },
    robots: { index: isIndexable(lesson), follow: true },
  };
}

const lessonSections = [
  ["objectives", "What you’ll learn"],
  ["key-concepts", "Read the lesson"],
  ["terms", "Terms to know"],
  ["clinical-notes", "Clinical notes"],
  ["knowledge-check", "Check your understanding"],
  ["references", "Sources"],
] as const;

function LessonContents({ label }: { label: string }) {
  return (
    <nav aria-label={label}>
      {lessonSections.map(([id, title]) => (
        <a key={id} href={`#${id}`}>
          {title}
        </a>
      ))}
    </nav>
  );
}

export default async function LessonPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { course, slug } = await params;
  const lesson = getLesson(course, slug);
  if (!lesson) notFound();
  const courseRecord = getCourse(lesson.course);
  const place = coursePlace(lesson);

  return (
    <div className="section wrap lesson-layout study-lesson">
      <article className="reading course-reading">
        <GuestLessonTracker course={course} slug={slug} />
        <header className="study-lesson-header">
          <Link className="study-back" href={`/academy#${course}`}>
            <Icon name="back" size={17} />
            {courseRecord?.title ?? "Courses"}
          </Link>
          <h1>{lesson.title}</h1>
          <div className="study-lesson-properties">
            <ul className="study-lesson-meta" aria-label="Lesson details">
              <li>
                Lesson {place.index + 1} of {place.total}
              </li>
              <li>
                <Icon name="clock" size={16} /> {lesson.minutes} min
              </li>
              <li className="study-lesson-level">{lesson.level}</li>
            </ul>
            <BookmarkButton
              href={`/academy/${lesson.course}/${lesson.slug}`}
              title={lesson.title}
            />
          </div>
        </header>
        <details className="course-outline">
          <summary>
            <span className="course-outline-desktop-label">Course outline</span>
            <span className="course-outline-mobile-label">
              Course and lesson contents
            </span>
          </summary>
          <div className="mobile-lesson-contents">
            <p>On this page</p>
            <LessonContents label="Lesson sections" />
          </div>
          <nav aria-label="Lessons in this course">
            <p className="mobile-lesson-contents-label">In this course</p>
            <ol>
              {lessonsIn(course).map((item, index) => (
                <li key={item.slug}>
                  <Link
                    href={`/academy/${course}/${item.slug}`}
                    aria-current={item.slug === slug ? "page" : undefined}
                  >
                    <span>
                      {index + 1}. {item.title}
                    </span>
                    {item.slug === slug ? (
                      <Icon name="check" size={16} />
                    ) : null}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </details>
        <EditorialNote editorial={lesson.editorial} />
        {lesson.prerequisites?.length ? (
          <section className="lesson-prerequisites">
            <h2>Before you begin</h2>
            <p>New to the terminology? Start with these foundations.</p>
            <ul>
              {lesson.prerequisites.map((id) => {
                const prerequisite = findLesson(id);
                return prerequisite ? (
                  <li key={id}>
                    <Link
                      href={`/academy/${prerequisite.course}/${prerequisite.slug}`}
                    >
                      {prerequisite.title}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </section>
        ) : null}
        <section
          className="study-lesson-objectives"
          aria-labelledby="objectives"
        >
          <h2 id="objectives">What you’ll learn</h2>
          <ul>
            {lesson.objectives.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <div id="key-concepts">
          <Blocks blocks={lesson.blocks} />
        </div>
        {lesson.experiment === "oxygen-transport" ? <OxygenExperiment /> : null}
        <section className="study-lesson-glossary" aria-labelledby="terms">
          <h2 id="terms">Terms to know</h2>
          <AddTermsButton
            sourceHref={`/academy/${lesson.course}/${lesson.slug}`}
            terms={lesson.terms.map((term) => ({
              front: term.term,
              back: term.definition,
            }))}
          />
          <dl>
            {lesson.terms.map((term) => (
              <div key={term.term}>
                <dt>{term.term}</dt>
                <dd>{term.definition}</dd>
              </div>
            ))}
          </dl>
        </section>
        <h2 id="clinical-notes">Clinical notes</h2>
        <ul>
          {lesson.clinical.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {lesson.example ? (
          <section>
            <h2>{lesson.example.title}</h2>
            <ol>
              {lesson.example.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        ) : null}
        <h2>Misconceptions</h2>
        <ul className="myths">
          {lesson.misconceptions.map((item) => (
            <li key={item.myth}>
              <strong>{item.myth}</strong>
              <span>{item.correction}</span>
            </li>
          ))}
        </ul>
        {lesson.takeaways?.length ? (
          <section className="lesson-takeaways">
            <h2>Take it with you</h2>
            <ul>
              {lesson.takeaways.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}
        <section
          className="study-lesson-check"
          aria-labelledby="knowledge-check"
        >
          <h2 id="knowledge-check">Check your understanding</h2>
          <LessonChecks checks={lesson.checks} />
        </section>
        {lesson.tools.length ? (
          <>
            <h2>Practice the arithmetic</h2>
            <ul className="rows">
              {lesson.tools.map((tool) => (
                <li key={tool.href}>
                  <Link href={tool.href}>
                    <span className="row-title">{tool.label}</span>
                    <span className="row-meta">Calculator</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <section className="lesson-next" aria-labelledby="next-step-title">
          <h2 id="next-step-title">Continue studying</h2>
          <Suspense fallback={null}>
            <TopicTrail topics={topicContexts} inLesson />
          </Suspense>
          <nav className="actions lesson-actions" aria-label="Lesson order">
            {place.previous ? (
              <Link
                className="btn-quiet"
                href={`/academy/${place.previous.course}/${place.previous.slug}`}
              >
                Previous: {place.previous.title}
              </Link>
            ) : null}
            <CompleteLessonButton slug={`${lesson.course}/${lesson.slug}`} />
            {place.next ? (
              <Link
                className="btn"
                href={`/academy/${place.next.course}/${place.next.slug}`}
              >
                Next lesson: {place.next.title} <Icon name="arrow" size={17} />
              </Link>
            ) : (
              <Link className="btn" href="/academy">
                Browse courses <Icon name="arrow" size={17} />
              </Link>
            )}
          </nav>
        </section>
        <h2>Related</h2>
        <ul className="rows">
          {lesson.anatomy.map((item) => {
            const record = getAnatomy(item);
            return (
              <li key={item}>
                <Link href={`/atlas/${item}`}>
                  <span className="row-title">{record?.name ?? item}</span>
                  <span className="row-meta">Anatomy</span>
                </Link>
              </li>
            );
          })}
          {lesson.related.map((item) => {
            const related = findLesson(item);
            if (!related) return null;
            return (
              <li key={item}>
                <Link href={`/academy/${related.course}/${related.slug}`}>
                  <span className="row-title">{related.title}</span>
                  <span className="row-meta">
                    {getCourse(related.course)?.title ?? "Lesson"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <References references={lesson.references} />
      </article>
      <aside className="lesson-rail">
        <h2>On this page</h2>
        <LessonContents label="Lesson contents" />
      </aside>
    </div>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;
