import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Blocks, EditorialNote, References } from "@/components/prose";
import {
  AddTermsButton,
  BookmarkButton,
  CompleteLessonButton,
} from "@/components/learning/study-actions";
import { Icon } from "@/components/ui/icon";
import {
  LessonVideo,
  LessonVisual,
} from "@/components/learning/lesson-supplements";
import { OxygenExperiment } from "@/components/learning/oxygen-experiment";
import { VentilationPressureFigure } from "@/components/learning/ventilation-pressure-figure";
import { LessonChecks } from "@/components/lesson-check";
import { GuestLessonTracker } from "@/components/learning/guest-learning";
import { TopicTrail } from "@/components/learning/topic-trail";
import { getAnatomy } from "@/content/anatomy";
import { educationalVideos } from "@/content/educational-videos";
import {
  isLessonVisualPublic,
  quietBreathVisual,
} from "@/content/lesson-visuals";
import { topicContexts } from "@/content/topic-paths";
import { ventilationPressureLesson } from "@/content/ventilation-pressure-lesson";
import { publicVideosForLesson } from "@/lib/video-catalog";
import { atlasHref } from "@/lib/atlas-location";
import {
  coursePlace,
  findLesson,
  getCourse,
  getLesson,
  lessons,
  lessonsIn,
} from "@/content/curriculum";

type Params = { course: string; slug: string };

export function generateStaticParams() {
  return lessons.filter(isPubliclyReadableItem).map((lesson) => ({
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
  if (!isPubliclyReadableItem(lesson)) return {};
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

function LessonContents({
  label,
  simulatorPractice,
}: {
  label: string;
  simulatorPractice: boolean;
}) {
  const sections = simulatorPractice
    ? [
        ...lessonSections.slice(0, 2),
        ["practice", "Try the simulator"],
        ...lessonSections.slice(2),
      ]
    : lessonSections;
  return (
    <nav aria-label={label}>
      {sections.map(([id, title]) => (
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
  if (!isPubliclyReadableItem(lesson)) notFound();
  const lessonId = `${course}/${slug}`;
  if (
    quietBreathVisual.lessonId === lessonId &&
    quietBreathVisual.editorial.status === "published"
  ) {
    // Enforce the review date on requests for a published figure.
    await connection();
  }
  const visual = isLessonVisualPublic(quietBreathVisual, lesson);
  const videos = publicVideosForLesson(educationalVideos, lesson);
  const courseRecord = getCourse(lesson.course);
  const place = coursePlace(lesson);
  const lessonHref = `/academy/${lessonId}`;
  const ventilationStudy = lesson === ventilationPressureLesson;
  const airwayStudy =
    lessonId === "cardiopulmonary/airway-nose-to-alveolus"
      ? atlasHref(
          {
            mode: "guided",
            tour: "airway",
            view: "text",
            from: `${lessonHref}#knowledge-check`,
          },
          { sources: { lessons: [{ href: lessonHref, title: lesson.title }] } },
        )
      : null;
  const bookmark = (
    <p className="actions">
      <BookmarkButton href={lessonHref} title={lesson.title} />
    </p>
  );
  const objectives = (
    <ul>
      {lesson.objectives.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );

  return (
    <div className="section wrap lesson-layout">
      <article className={airwayStudy ? "reading airway-lesson" : "reading"}>
        <GuestLessonTracker course={course} slug={slug} />
        <Link className="back-link" href={`/academy#${course}`}>
          <Icon name="back" size={16} />
          Back to course
        </Link>
        {!airwayStudy && (
          <p className="kicker">
            Lesson {place.index + 1} of {place.total}
          </p>
        )}
        <h1>{lesson.title}</h1>
        <p className="meta">
          <span>{courseRecord?.title ?? "Academy"}</span>
          <span>{lesson.level}</span>
          {ventilationStudy && <span>{lesson.minutes} min to study</span>}
          {airwayStudy && (
            <>
              <span>
                Lesson {place.index + 1} of {place.total}
              </span>
              <span>{lesson.minutes} min to read</span>
              <span>Version {lesson.editorial.version}</span>
            </>
          )}
        </p>
        {airwayStudy && (
          <>
            <p className="lede airway-lesson-intro">
              Follow a breath from the nose or mouth to the alveoli. Then use
              the atlas to find the landmarks and check what you remember.
            </p>
            <nav
              className="airway-lesson-jump"
              aria-label="Airway lesson steps"
            >
              <a href="#key-concepts">Read</a>
              <a href="#atlas-study">Use the atlas</a>
              <a href="#knowledge-check">Check your understanding</a>
            </nav>
          </>
        )}
        <details className="course-outline">
          <summary>
            <span className="course-outline-desktop-label">Course outline</span>
            <span className="course-outline-mobile-label">
              Course and lesson contents
            </span>
          </summary>
          <div className="mobile-lesson-contents">
            <p>In this lesson</p>
            <LessonContents
              label="Lesson sections"
              simulatorPractice={ventilationStudy}
            />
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
                    <small>
                      {item.slug === slug ? "You are here" : "Open lesson"}
                    </small>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </details>
        <EditorialNote item={lesson} />
        {!airwayStudy && bookmark}
        {lesson.prerequisites?.length ? (
          <section className="lesson-prerequisites">
            <h2>Before you begin</h2>
            <p>New to the terminology? Start with these foundations.</p>
            <ul>
              {lesson.prerequisites.map((id) => {
                const prerequisite = findLesson(id);
                return isPubliclyReadableItem(prerequisite) ? (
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
        {airwayStudy ? (
          <details id="objectives" className="airway-objectives">
            <summary>What you’ll learn</summary>
            {objectives}
          </details>
        ) : (
          <>
            <h2 id="objectives">Objectives</h2>
            {objectives}
          </>
        )}
        <div id="key-concepts" tabIndex={airwayStudy ? -1 : undefined}>
          <Blocks
            blocks={lesson.blocks}
            afterBlock={(id) => (
              <>
                {ventilationStudy && id === "constant-flow-example" ? (
                  <VentilationPressureFigure />
                ) : null}
                {visual && id === quietBreathVisual.afterBlockId ? (
                  <LessonVisual />
                ) : null}
                {videos
                  .filter((video) =>
                    video.lessonPlacements.some(
                      (placement) =>
                        placement.lessonId === lessonId &&
                        placement.afterBlockId === id,
                    ),
                  )
                  .map((video) => (
                    <LessonVideo
                      key={video.id}
                      videoId={video.id}
                      lessonId={lessonId}
                      blockId={id}
                    />
                  ))}
              </>
            )}
          />
        </div>
        {airwayStudy && (
          <section
            className="airway-atlas-study"
            id="atlas-study"
            tabIndex={-1}
            aria-labelledby="airway-atlas-title"
          >
            <h2 id="airway-atlas-title">Trace the airway in the atlas</h2>
            <p>
              Follow the landmarks one at a time. The guided study opens in
              text, with an option to load the 3D model. Return here for two
              short questions.
            </p>
            <Link className="btn" href={airwayStudy}>
              Start guided study <Icon name="arrow" size={17} />
            </Link>
          </section>
        )}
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
        <h2 id="knowledge-check" tabIndex={airwayStudy ? -1 : undefined}>
          Check yourself
        </h2>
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
          <h2 id="next-step-title">Choose what to study next</h2>
          <Suspense fallback={null}>
            <TopicTrail topics={topicContexts} inLesson />
          </Suspense>
          <p>
            Continue through the course when you’re ready. No account is needed.
          </p>
          {airwayStudy && bookmark}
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
                Next course lesson: {place.next.title}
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
            if (!isPubliclyReadableItem(record)) return null;
            return (
              <li key={item}>
                <Link href={`/atlas/${item}`}>
                  <span className="row-title">{record.name}</span>
                  <span className="row-meta">Anatomy</span>
                </Link>
              </li>
            );
          })}
          {lesson.related.map((item) => {
            const related = findLesson(item);
            if (!isPubliclyReadableItem(related)) return null;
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
        <LessonContents
          label="Lesson contents"
          simulatorPractice={ventilationStudy}
        />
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
