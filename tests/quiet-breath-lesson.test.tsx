import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LessonPage from "@/app/academy/[course]/[slug]/page";
import LessonVisualPreview from "@/app/admin/editorial/lesson-visuals/[id]/page";
import { QuietBreathActivity } from "@/components/learning/quiet-breath-activity";
import { Blocks } from "@/components/prose";
import { getLesson } from "@/content/curriculum";
import {
  isLessonVisualPublic,
  quietBreathChecks,
  quietBreathPhases,
  quietBreathVisual,
} from "@/content/lesson-visuals";
import type { EditorialRecord } from "@/lib/editorial";
import { lessonFeedback } from "@/lib/lesson-feedback";

const session = vi.hoisted(() => ({
  role: null as string | null,
}));
vi.mock("@/lib/session", () => ({
  currentSession: async () =>
    session.role ? { user: { role: session.role } } : null,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useSearchParams: () => new URLSearchParams(),
}));

const lesson = getLesson("cardiopulmonary", "mechanics-of-breathing")!;
const now = new Date("2026-12-03T00:00:00Z");
const previewParams = Promise.resolve({ id: quietBreathVisual.id });

function reviewed(record: EditorialRecord): EditorialRecord {
  return {
    ...record,
    status: "published",
    reviewedOn: "2026-12-01",
    reviewer: {
      name: "Synthetic test reviewer",
      credentials: "Test fixture",
      verifiedOn: "2026-12-01",
    },
    reviewedVersion: record.version,
    reviewDueOn: "2027-12-01",
    reviewEvidenceUrl: "https://fixture.example/review",
    publishedOn: "2026-12-02",
  };
}

beforeEach(() => {
  session.role = null;
});

describe("quiet-breath lesson placement and review", () => {
  it("attaches once after the intended concept block using its stable ID", () => {
    const html = renderToStaticMarkup(
      <Blocks
        blocks={[...lesson.blocks].reverse()}
        afterBlock={(id) =>
          id === quietBreathVisual.afterBlockId ? (
            <span>Figure insert</span>
          ) : null
        }
      />,
    );
    expect(html.match(/Figure insert/g)).toHaveLength(1);
    expect(html).toMatch(
      /id="quiet-breath-pressure-gradient".+Quiet expiration follows.+<\/section><span>Figure insert<\/span>/,
    );
  });

  it("requires the actual lesson, stable block, current reviews and both publication states", () => {
    const publicLesson = { ...lesson, editorial: reviewed(lesson.editorial) };
    const publicVisual = {
      ...quietBreathVisual,
      editorial: reviewed(quietBreathVisual.editorial),
    };
    expect(isLessonVisualPublic(quietBreathVisual, publicLesson, now)).toBe(
      false,
    );
    expect(isLessonVisualPublic(publicVisual, lesson, now)).toBe(false);
    expect(isLessonVisualPublic(publicVisual, publicLesson, now)).toBe(true);
    expect(
      isLessonVisualPublic(
        {
          ...publicVisual,
          editorial: { ...publicVisual.editorial, reviewedVersion: 1 },
        },
        publicLesson,
        now,
      ),
    ).toBe(false);
    expect(
      isLessonVisualPublic(publicVisual, { ...publicLesson, blocks: [] }, now),
    ).toBe(false);
    expect(
      isLessonVisualPublic(
        publicVisual,
        { ...publicLesson, slug: "other" },
        now,
      ),
    ).toBe(false);
    expect(
      isLessonVisualPublic(publicVisual, publicLesson, new Date("2027-12-01")),
    ).toBe(false);
  });

  it("keeps the unapproved activity out of the existing anonymous lesson", async () => {
    const html = renderToStaticMarkup(
      await LessonPage({
        params: Promise.resolve({ course: lesson.course, slug: lesson.slug }),
      }),
    );
    expect(html).toContain("From muscle contraction to airflow");
    expect(html).not.toContain(quietBreathVisual.title);
    expect(html).not.toContain(quietBreathChecks[0].question);
    expect(html).not.toContain("Load video");
  });

  it.each([null, "learner", "support"])(
    "denies the preview to role %s",
    async (role) => {
      session.role = role;
      await expect(
        LessonVisualPreview({ params: previewParams }),
      ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    },
  );

  it("shows the review state and complete activity to a reviewer", async () => {
    session.role = "reviewer";
    const html = renderToStaticMarkup(
      await LessonVisualPreview({ params: previewParams }),
    );
    expect(html).toContain("Clinical review required");
    expect(html).toContain(quietBreathVisual.title);
    expect(html).toContain(
      `href="/academy/${lesson.course}/${lesson.slug}#${quietBreathVisual.afterBlockId}"`,
    );
    await expect(
      LessonVisualPreview({ params: Promise.resolve({ id: "unknown" }) }),
    ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
});

describe("quiet-breath teaching activity", () => {
  it("represents inward flow, no-flow transitions and outward flow in order", () => {
    expect(quietBreathPhases.map(({ id, flow }) => [id, flow])).toEqual([
      ["inspiration", "in"],
      ["end-inspiration", "none"],
      ["expiration", "out"],
      ["end-expiration", "none"],
    ]);
    expect(quietBreathPhases[1].pressure).toBe(
      "Equal to airway opening pressure",
    );
    expect(quietBreathPhases[3].pressure).toBe(
      "Equal to airway opening pressure",
    );
  });

  it("server-renders a labeled schematic, a static sequence and source-linked recall", () => {
    const html = renderToStaticMarkup(<QuietBreathActivity />);
    expect(html).toContain('role="img"');
    expect(html).toContain("Read all four phases");
    expect(html).toContain("The four phases of a quiet breath");
    expect(html).toContain("breathing quietly with an open airway");
    expect(html).toContain("Playback holds each frame for comparison.");
    expect(html).toContain("The two no-flow frames show transition instants.");
    expect(html).toContain("The external intercostal muscles help expand");
    for (const stage of quietBreathPhases) expect(html).toContain(stage.label);
    for (const check of quietBreathChecks)
      expect(html).toContain(check.question);
  });

  it("supplies a source and specific rationales for each original recall choice", () => {
    expect(quietBreathChecks.map(({ answer }) => answer)).toEqual([1, 0, 2]);
    expect(quietBreathChecks.map(({ version }) => version)).toEqual([2, 2, 1]);
    expect(quietBreathChecks[0].choices[1]).toBe(
      "The diaphragm descends and the chest cavity expands.",
    );
    for (const check of quietBreathChecks) {
      expect(check.reference?.href).toBe(quietBreathVisual.references[0].url);
      for (const index of check.choices.keys()) {
        expect(lessonFeedback(check, index)).toMatchObject({
          correct: index === check.answer,
          rationale: expect.any(String),
          reasoning: expect.any(String),
        });
      }
    }
  });
});
