import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GuestLearningProvider } from "@/components/learning/guest-learning";
import { homeResumeDestination } from "@/components/learning/home-resume-action";
import { HomeResumeLink } from "@/components/learning/home-resume-link";
import type { GuestLesson } from "@/lib/guest-learning";

const airwayLesson = "/academy/cardiopulmonary/airway";
const catalog = {
  courses: [
    {
      slug: "cardiopulmonary",
      title: "Cardiopulmonary anatomy and physiology",
      lessons: [
        { slug: "airway", title: "Airway anatomy" },
        { slug: "breathing", title: "Mechanics of breathing" },
      ],
    },
  ],
  topics: [
    {
      slug: "airway-anatomy",
      title: "Airway anatomy",
      steps: [
        { title: "Airway anatomy", href: airwayLesson, stage: "Learn" },
        { title: "Trachea", href: "/atlas/fma-7394", stage: "Explore" },
      ],
    },
  ],
  questions: [{ id: "q2", topic: "Airway" }],
};

function opened(slug: string, completed = false, topic?: string): GuestLesson {
  return { course: "cardiopulmonary", slug, viewedAt: 1, completed, topic };
}

function resolve(lessons: GuestLesson[] = [], boardReviewIds: string[] = []) {
  return homeResumeDestination(catalog, { lessons, boardReviewIds });
}

describe("homepage browser learning", () => {
  it("renders the ordinary My learning link before the browser reads consent", () => {
    const html = renderToStaticMarkup(
      <GuestLearningProvider>
        <HomeResumeLink />
      </GuestLearningProvider>,
    );
    expect(html).toContain('href="/learn"');
    expect(html).toContain("My learning");
    expect(html).toContain("Lessons and practice");
    expect(html).not.toContain("Continue reading");
  });

  it("continues the saved topic and keeps the checked lesson source for the Atlas", () => {
    expect(resolve([opened("airway", false, "airway-anatomy")])).toMatchObject({
      label: "Continue reading",
      href: `${airwayLesson}?topic=airway-anatomy`,
    });

    const next = resolve([opened("airway", true, "airway-anatomy")]);
    expect(next).toMatchObject({
      label: "Next in topic",
      description: "Trachea",
    });
    const url = new URL(next!.href, "https://lunglearn.invalid");
    expect(url.pathname).toBe("/atlas/fma-7394");
    expect(url.searchParams.get("from")).toBe(
      `${airwayLesson}?topic=airway-anatomy#key-concepts`,
    );
  });

  it("falls back to valid course sequence when the saved topic is gone", () => {
    expect(resolve([opened("airway", true, "withdrawn-topic")])).toMatchObject({
      label: "Next lesson",
      description: "Mechanics of breathing",
      href: "/academy/cardiopulmonary/breathing",
    });
    expect(
      resolve([opened("breathing", true), opened("airway")]),
    ).toMatchObject({
      label: "Continue reading",
      href: airwayLesson,
    });
  });

  it("omits withdrawn and unknown records and links to review only for a public question", () => {
    expect(
      resolve([opened("withdrawn-lesson")], ["q-withdrawn"]),
    ).toBeUndefined();
    expect(
      resolve([opened("withdrawn-lesson")], ["q-withdrawn", "q2"]),
    ).toMatchObject({
      label: "Review missed questions",
      description: "Airway",
      href: "/learn#learning-desk-review",
    });
    expect(
      resolve([opened("breathing", true), opened("airway", true)], ["q2"]),
    ).toMatchObject({
      href: "/learn#learning-desk-review",
    });
  });
});
