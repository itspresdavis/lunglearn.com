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
import { LessonRecall } from "@/components/lesson-check";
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
  const lessonHref = `/academy/${course}/${slug}`;
  const readingOutline = lesson.blocks.flatMap((block, index) => {
    if (
      block.type !== "h" &&
      block.type !== "worked" &&
      block.type !== "process"
    )
      return [];
    return [
      {
        id: `lesson-section-${index + 1}`,
        index,
        title: block.type === "h" ? block.text : block.title,
        isExample: block.type === "worked",
      },
    ];
  });
  const readingAnchors = new Map(
    readingOutline.map(({ index, id }) => [index, id]),
  );
  const experiment = lesson.experiment === "oxygen-transport";
  const exampleAnchor =
    readingOutline.find(({ isExample }) => isExample)?.id ??
    (lesson.example ? "worked-example" : undefined);
  const jumpLinks = [
    { id: "key-concepts", title: "Read the lesson" },
    ...(exampleAnchor ? [{ id: exampleAnchor, title: "Example" }] : []),
    ...(experiment
      ? [{ id: "lesson-experiment", title: "Try the experiment" }]
      : []),
    ...(lesson.checks.length
      ? [{ id: "knowledge-check", title: "Practice" }]
      : []),
    ...(lesson.references.length
      ? [{ id: "references", title: "Sources" }]
      : []),
  ];
  const courseContinuation = place.next ? (
    <Link
      className="btn"
      href={`/academy/${place.next.course}/${place.next.slug}`}
    >
      Next lesson · {place.next.title} <Icon name="arrow" size={17} />
    </Link>
  ) : (
    <Link className="btn" href="/academy">
      Browse courses <Icon name="arrow" size={17} />
    </Link>
  );

  return (
    <div className="section wrap lesson-layout study-lesson">
      <article className="reading course-reading">
        <Suspense fallback={null}>
          <GuestLessonTracker
            course={course}
            slug={slug}
            topics={topicContexts}
          />
        </Suspense>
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
            <BookmarkButton href={lessonHref} title={lesson.title} />
          </div>
          <EditorialNote editorial={lesson.editorial} compact />
          <nav className="study-lesson-jump" aria-label="Lesson sections">
            {jumpLinks.map(({ id, title }) => (
              <a key={id} href={`#${id}`}>
                {title}
              </a>
            ))}
          </nav>
        </header>
        {readingOutline.length > 0 && (
          <details className="study-reading-outline">
            <summary>Lesson outline</summary>
            <nav aria-label="Lesson outline">
              <ul>
                {readingOutline.map(({ id, title }) => (
                  <li key={id}>
                    <a href={`#${id}`}>{title}</a>
                  </li>
                ))}
                {experiment && (
                  <li>
                    <a href="#lesson-experiment">
                      Same saturation. Different delivery.
                    </a>
                  </li>
                )}
                {lesson.example && (
                  <li>
                    <a href="#worked-example">{lesson.example.title}</a>
                  </li>
                )}
              </ul>
            </nav>
          </details>
        )}
        <div id="key-concepts" className="study-lesson-body" tabIndex={-1}>
          <Blocks blocks={lesson.blocks} anchors={readingAnchors} />
        </div>
        {experiment && (
          <div id="lesson-experiment" tabIndex={-1}>
            <OxygenExperiment />
          </div>
        )}
        {lesson.example ? (
          <section className="lesson-example">
            <h2 id="worked-example" tabIndex={-1}>
              {lesson.example.title}
            </h2>
            <ol>
              {lesson.example.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        ) : null}
        {lesson.checks.length ? (
          <section
            className="study-lesson-check"
            aria-labelledby="knowledge-check"
          >
            <h2 id="knowledge-check" tabIndex={-1}>
              Check your understanding
            </h2>
            <LessonRecall
              key={lessonHref}
              checks={lesson.checks}
              reviewHref="#key-concepts"
              continueHref="#next-step-title"
            />
          </section>
        ) : null}
        <section className="lesson-next" aria-labelledby="next-step-title">
          <h2 id="next-step-title" tabIndex={-1}>
            Continue studying
          </h2>
          <Suspense fallback={courseContinuation}>
            <TopicTrail
              topics={topicContexts}
              inLesson
              fallback={courseContinuation}
            />
          </Suspense>
          <div className="lesson-actions">
            <CompleteLessonButton
              slug={`${course}/${slug}`}
              topics={topicContexts}
            />
          </div>
        </section>
        <details className="course-outline lesson-supplement">
          <summary>All lessons in this course</summary>
          <nav aria-label="Lessons in this course">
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
        <details className="lesson-supplement">
          <summary>Key terms and lesson notes</summary>
          <h3 id="objectives">Lesson goals</h3>
          <ul>
            {lesson.objectives.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {lesson.prerequisites?.length ? (
            <>
              <h3>Review earlier lessons</h3>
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
            </>
          ) : null}
          <h3 id="terms">Terms to know</h3>
          <dl className="study-lesson-glossary">
            {lesson.terms.map((term) => (
              <div key={term.term}>
                <dt>{term.term}</dt>
                <dd>{term.definition}</dd>
              </div>
            ))}
          </dl>
          <AddTermsButton
            sourceHref={lessonHref}
            terms={lesson.terms.map((term) => ({
              front: term.term,
              back: term.definition,
            }))}
          />
          <h3 id="clinical-notes">Clinical notes</h3>
          <ul>
            {lesson.clinical.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h3>Common misconceptions</h3>
          <ul className="myths">
            {lesson.misconceptions.map((item) => (
              <li key={item.myth}>
                <strong>{item.myth}</strong>
                <span>{item.correction}</span>
              </li>
            ))}
          </ul>
          {lesson.takeaways?.length ? (
            <>
              <h3>Take it with you</h3>
              <ul>
                {lesson.takeaways.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          ) : null}
        </details>
        {lesson.tools.length ? (
          <details className="lesson-supplement">
            <summary>Practice with calculators</summary>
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
          </details>
        ) : null}
        {lesson.anatomy.length || lesson.related.length ? (
          <details className="lesson-supplement">
            <summary>Related lessons and anatomy</summary>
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
          </details>
        ) : null}
        <References references={lesson.references} />
      </article>
    </div>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;
