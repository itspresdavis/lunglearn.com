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
import { OxygenExperiment } from "@/components/learning/oxygen-experiment";
import { LessonChecks } from "@/components/lesson-check";
import { getAnatomy } from "@/content/anatomy";
import {
  coursePlace,
  findLesson,
  getCourse,
  getLesson,
  lessons,
  lessonsIn,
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
          <span>Self-paced</span>
          <span>{lesson.access === "free" ? "Free" : "Student Plus"}</span>
        </p>
        <details className="course-outline">
          <summary>
            Course outline · Lesson {place.index + 1} of {place.total}
          </summary>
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
                    <small>
                      {item.slug === slug ? "You are here" : "Open lesson"}
                    </small>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </details>
        <nav className="lesson-shortcuts" aria-label="Quick lesson navigation">
          <a href="#key-concepts">Read the lesson ↓</a>
          <a href="#knowledge-check">Jump to practice ↓</a>
        </nav>
        <details className="mobile-lesson-contents">
          <summary>Jump to a section</summary>
          <LessonContents label="Lesson sections" />
        </details>
        <EditorialNote editorial={lesson.editorial} />
        <p className="actions">
          <BookmarkButton
            href={`/academy/${lesson.course}/${lesson.slug}`}
            title={lesson.title}
          />
        </p>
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
        <h2 id="objectives">Objectives</h2>
        <ul>
          {lesson.objectives.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div id="key-concepts">
          <Blocks blocks={lesson.blocks} />
        </div>
        {lesson.experiment === "oxygen-transport" ? <OxygenExperiment /> : null}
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
        <section className="lesson-next" aria-labelledby="next-step-title">
          <h2 id="next-step-title">Continue this course</h2>
          <p>
            Review the explanation above, then continue when you’re ready. You
            can move on without an account.
          </p>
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
            ) : (
              <Link className="btn" href="/academy">
                Choose another course →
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
        <h2>In this lesson</h2>
        <LessonContents label="Lesson contents" />
        <p>
          Lesson {place.index + 1} of {place.total}
          <br />
          Self-paced study
        </p>
      </aside>
    </div>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;
