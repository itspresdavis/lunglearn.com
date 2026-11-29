import { isIndexable } from "@/lib/editorial";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Blocks, EditorialNote, Locked, References } from "@/components/prose";
import {
  AddTermsButton,
  BookmarkButton,
  CompleteLessonButton,
} from "@/components/learning/study-actions";
import { Icon } from "@/components/ui/icon";
import { LessonChecks } from "@/components/lesson-check";
import { getAnatomy } from "@/content/anatomy";
import {
  coursePlace,
  findLesson,
  getCourse,
  getLesson,
  lessons,
} from "@/content/curriculum";
import { canAccess } from "@/lib/entitlements";
import { currentSession } from "@/lib/session";

type Params = { course: string; slug: string };

export function generateStaticParams() {
  return lessons
    .filter((lesson) => lesson.access === "free")
    .map((lesson) => ({ course: lesson.course, slug: lesson.slug }));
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
  const session = lesson.access === "free" ? null : await currentSession();
  const courseRecord = getCourse(lesson.course);
  const place = coursePlace(lesson);
  if (!canAccess(session?.entitlement ?? "free", lesson.access)) {
    return (
      <section className="section wrap">
        <Locked title={lesson.title} />
      </section>
    );
  }
  return (
    <div className="section wrap lesson-layout">
      <article className="reading">
        <Link className="back-link" href={`/academy#${course}`}>
          <Icon name="back" size={16} />
          Back to course
        </Link>
        <p className="kicker">
          Lesson {place.index + 1} of {place.total}
        </p>
        <h1>{lesson.title}</h1>
        <p className="meta">
          <span>{courseRecord?.title ?? "Academy"}</span>
          <span>{lesson.level}</span>
          <span>{lesson.minutes} min</span>
          <span>{lesson.access === "free" ? "Free" : "Student Plus"}</span>
        </p>
        <EditorialNote editorial={lesson.editorial} />
        <p className="actions">
          <BookmarkButton
            href={`/academy/${lesson.course}/${lesson.slug}`}
            title={lesson.title}
          />
        </p>
        <h2 id="objectives">Objectives</h2>
        <ul>
          {lesson.objectives.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div id="key-concepts">
          <Blocks blocks={lesson.blocks} />
        </div>
        <h2 id="terms">Terms</h2>
        <p className="actions">
          <AddTermsButton
            sourceHref={`/academy/${lesson.course}/${lesson.slug}`}
            terms={lesson.terms.map((term) => ({
              front: term.term,
              back: term.definition,
            }))}
          />
        </p>
        <dl>
          {lesson.terms.map((term) => (
            <div key={term.term}>
              <dt>{term.term}</dt>
              <dd>{term.definition}</dd>
            </div>
          ))}
        </dl>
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
        <h2 id="knowledge-check">Check yourself</h2>
        <LessonChecks checks={lesson.checks} />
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
              Next: {place.next.title}
            </Link>
          ) : null}
        </nav>
      </article>
      <aside className="lesson-rail">
        <h2>In this lesson</h2>
        <nav aria-label="Lesson contents">
          <a href="#objectives">Objectives</a>
          <a href="#key-concepts">Key concepts</a>
          <a href="#terms">Terms to know</a>
          <a href="#clinical-notes">Clinical notes</a>
          <a href="#knowledge-check">Check your understanding</a>
          <a href="#references">References</a>
        </nav>
        <p>
          Lesson {place.index + 1} of {place.total}
          <br />
          {lesson.minutes} minute read
        </p>
      </aside>
    </div>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;
