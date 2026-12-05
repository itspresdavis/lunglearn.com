import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import StudentsPage from "@/app/students/page";
import AcademyPage, { metadata as academyMetadata } from "@/app/academy/page";
import {
  StudentCourseProgress,
  studentCourseProgress,
  type StudentCourseSummary,
} from "@/components/learning/student-course-progress";
import { courses, getLesson, lessons, lessonsIn } from "@/content/curriculum";
import { topicContexts } from "@/content/topic-paths";
import type { GuestLesson } from "@/lib/guest-learning";
import { canAccess } from "@/lib/entitlements";

const summaries: StudentCourseSummary[] = courses.map((course) => ({
  slug: course.slug,
  title: course.title,
  lessons: lessonsIn(course.slug).map(({ slug, title }) => ({ slug, title })),
}));
const first = summaries[0].lessons[0];
const saved = (slug = first.slug, completed = false): GuestLesson => ({
  course: summaries[0].slug,
  slug,
  completed,
  viewedAt: 100,
});

describe("student starting routes", () => {
  it("opens an actual first lesson and direct atlas/practice actions without an account prerequisite", () => {
    const html = renderToStaticMarkup(StudentsPage());
    const href = `/academy/${summaries[0].slug}/${first.slug}`;
    expect(html).toContain(`href="${href}"`);
    expect(html).toContain(
      'href="/academy/cardiopulmonary/airway-nose-to-alveolus?topic=airway-anatomy"',
    );
    expect(html).toContain('href="/topics/airway-anatomy"');
    expect(html).toContain(
      'href="/board-prep/questions/q2?topic=airway-anatomy"',
    );
    expect(html).toContain("Try one airway question");
    expect(html.indexOf("Start airway lesson")).toBeLessThan(
      html.indexOf("Start foundations"),
    );
    expect(getLesson(summaries[0].slug, first.slug)).toBeDefined();
    for (const path of [
      "/academy",
      "/atlas",
      "/practice",
      "/practice/abg/quick",
      "/practice/ventilation",
      "/calculators",
    ])
      expect(html).toContain(`href="${path}"`);
    for (const lesson of lessonsIn("foundations"))
      expect(html).toContain(`href="/academy/${lesson.course}/${lesson.slug}"`);
    expect(html).not.toContain('href="/sign-up"');
    expect(html).not.toContain("Student Plus");
    expect(html).toContain("Clinical review pending");
  });

  it("keeps every real course and lesson searchable in the complete directory", () => {
    const html = renderToStaticMarkup(AcademyPage());
    for (const course of courses) expect(html).toContain(`id="${course.slug}"`);
    for (const lesson of lessons) {
      expect(html).toContain(`href="/academy/${lesson.course}/${lesson.slug}"`);
      expect(canAccess("free", lesson.access)).toBe(true);
    }
    expect(html).toContain('type="search"');
    expect(html).not.toMatch(/href="\/sign-(in|up)[?"]/);
    expect(academyMetadata.robots).toEqual({ index: false, follow: true });
    expect(academyMetadata.alternates?.canonical).toBe("/academy");
  });

  it("does not invent learner progress without a browser-saving provider", () => {
    expect(
      renderToStaticMarkup(<StudentCourseProgress courses={summaries} />),
    ).toBe("");
    expect(studentCourseProgress(summaries, [])).toEqual({
      destination: undefined,
      courses: [],
    });
  });
});

describe("course progress from actual browser reading marks", () => {
  const sharedLesson: GuestLesson = {
    course: "gases-and-ventilation",
    slug: "oxygen-content-and-delivery",
    completed: false,
    viewedAt: 200,
  };
  const sharedHref = `/academy/${sharedLesson.course}/${sharedLesson.slug}`;

  it.each(["oxygenation", "cardiopulmonary-circulation"])(
    "reopens an unfinished shared lesson in the selected %s path",
    (topic) => {
      const progress = studentCourseProgress(
        summaries,
        [{ ...sharedLesson, topic }],
        topicContexts,
      );
      expect(progress.topicDestination).toMatchObject({
        action: "Continue reading",
        href: `${sharedHref}?topic=${topic}`,
      });
    },
  );

  it.each([
    ["oxygenation", "/calculators/oxygen-content", null],
    [
      "cardiopulmonary-circulation",
      "/atlas/fma-9291",
      `${sharedHref}?topic=cardiopulmonary-circulation#key-concepts`,
    ],
  ])(
    "continues a completed shared lesson in the %s path",
    (topic, href, source) => {
      const progress = studentCourseProgress(
        summaries,
        [{ ...sharedLesson, topic, completed: true }, saved()],
        topicContexts,
      );
      const destination = progress.topicDestination!;
      const url = new URL(destination.href, "https://lunglearn.com");
      expect(destination.action).toBe("Next in topic");
      expect(url.pathname).toBe(href);
      expect(url.searchParams.get("topic")).toBe(topic);
      expect(url.searchParams.get("from")).toBe(source);
      expect(
        progress.courses.find(({ slug }) => slug === sharedLesson.course)
          ?.completed,
      ).toBe(1);
    },
  );

  it("falls back to the course if the lesson is removed from its saved topic or the topic is unknown", () => {
    for (const topic of ["blood-gases", "removed-topic"]) {
      const history = [{ ...sharedLesson, topic }];
      expect(studentCourseProgress(summaries, history, topicContexts)).toEqual(
        studentCourseProgress(summaries, history),
      );
    }
  });

  it("returns to the most recently stored unfinished lesson without inventing completion", () => {
    const progress = studentCourseProgress(summaries, [saved()]);
    expect(progress.destination?.lesson).toEqual(first);
    expect(progress.destination?.action).toBe("Continue reading");
    expect(progress.courses).toHaveLength(1);
    expect(progress.courses[0].completed).toBe(0);
  });

  it("offers the next unmarked lesson in the same course after a real completion mark", () => {
    const progress = studentCourseProgress(summaries, [
      saved(first.slug, true),
    ]);
    expect(progress.destination?.lesson).toEqual(summaries[0].lessons[1]);
    expect(progress.destination?.action).toBe("Next lesson");
    expect(progress.courses[0].completed).toBe(1);
    expect(progress.courses[0].lessons).toHaveLength(
      summaries[0].lessons.length,
    );
  });

  it("continues forward from a completed lesson before offering earlier unfinished lessons", () => {
    const middle = summaries[0].lessons[1];
    const next = summaries[0].lessons[2];
    const progress = studentCourseProgress(summaries, [
      saved(middle.slug, true),
    ]);
    expect(progress.destination?.lesson).toEqual(next);
    expect(progress.destination?.action).toBe("Next lesson");
  });

  it("describes an earlier unfinished lesson accurately after finishing the last lesson", () => {
    const last = summaries[0].lessons.at(-1)!;
    const progress = studentCourseProgress(summaries, [saved(last.slug, true)]);
    expect(progress.destination?.lesson).toEqual(first);
    expect(progress.destination?.action).toBe("Continue course");
  });

  it("ignores unknown lessons, unknown courses and repeated entries when counting", () => {
    const progress = studentCourseProgress(summaries, [
      saved("missing-lesson", true),
      { ...saved(first.slug, true), course: "unknown-course" },
      saved(first.slug, false),
      saved(first.slug, true),
      saved(first.slug, true),
    ]);
    expect(progress.courses).toHaveLength(1);
    expect(progress.courses[0].completed).toBe(1);
    expect(progress.destination?.lesson).toEqual(summaries[0].lessons[1]);
    expect(
      studentCourseProgress(summaries, [saved("missing-lesson", true)]).courses,
    ).toEqual([]);
  });

  it("offers review when all known lessons in the current course are marked, without implying mastery", () => {
    const history = summaries[0].lessons.map((lesson) =>
      saved(lesson.slug, true),
    );
    const progress = studentCourseProgress(summaries, history);
    expect(progress.courses[0].completed).toBe(summaries[0].lessons.length);
    expect(progress.destination?.action).toBe("Revisit lesson");
    expect(progress.destination?.lesson).toEqual(first);
    expect(progress.courses.map((course) => course.slug)).toEqual([
      summaries[0].slug,
    ]);
  });

  it("preserves source records and derives navigation only from canonical curriculum IDs", () => {
    const history = [
      saved(),
      { ...saved(first.slug, true), course: "https://example.invalid" },
    ];
    const before = JSON.stringify(history);
    const progress = studentCourseProgress(summaries, history);
    expect(JSON.stringify(history)).toBe(before);
    const next = progress.destination!;
    expect(getLesson(next.course.slug, next.lesson.slug)).toBeDefined();
  });
});
