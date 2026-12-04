import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PricingPage, { metadata as pricingMetadata } from "@/app/pricing/page";
import LessonPage, {
  generateMetadata as lessonMetadata,
} from "@/app/academy/[course]/[slug]/page";
import QuestionPage, {
  generateMetadata as questionMetadata,
} from "@/app/board-prep/questions/[id]/page";
import FormPage, {
  generateMetadata as formMetadata,
} from "@/app/board-prep/forms/[id]/page";
import SimulationPage, {
  generateMetadata as simulationMetadata,
} from "@/app/simulations/[id]/page";
import { lessons } from "@/content/curriculum";
import { questions, practiceForms } from "@/content/questions";
import { simulations } from "@/content/simulation-cases";
import { topicPaths } from "@/content/topic-paths";
import { isIndexable } from "@/lib/editorial";

const boundaries = vi.hoisted(() => ({
  session: vi.fn(() => {
    throw new Error("Public learning must not query a session");
  }),
  store: vi.fn(() => {
    throw new Error("Public learning must not open an account store");
  }),
  availability: vi.fn(() => false),
}));
vi.mock("@/lib/session", () => ({ currentSession: boundaries.session }));
vi.mock("@/server/runtime-store", () => ({
  getStore: boundaries.store,
  accountsAvailable: boundaries.availability,
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

// Only access metadata changes. Real teaching content, editorial records, routes and
// client components remain intact, so a future historical-tag gate would fail here.
vi.mock("@/content/questions", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/content/questions")>();
  const legacyQuestions = original.questions.map((question) => ({
    ...question,
    access: "premium" as const,
  }));
  return {
    ...original,
    questions: legacyQuestions,
    practiceForms: original.practiceForms.map((form) => ({
      ...form,
      access: "premium" as const,
    })),
    getQuestion: (id: string) =>
      legacyQuestions.find((question) => question.id === id),
  };
});
vi.mock("@/content/curriculum", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/content/curriculum")>();
  const legacyLessons = original.lessons.map((lesson) => ({
    ...lesson,
    access: "premium" as const,
  }));
  return {
    ...original,
    lessons: legacyLessons,
    getLesson: (course: string, slug: string) =>
      legacyLessons.find(
        (lesson) => lesson.course === course && lesson.slug === slug,
      ),
  };
});
vi.mock("@/content/simulation-cases", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/content/simulation-cases")>();
  const legacySimulations = original.simulations.map((simulation) => ({
    ...simulation,
    access: "premium" as const,
  }));
  return {
    ...original,
    simulations: legacySimulations,
    getSimulation: (id: string) =>
      legacySimulations.find((simulation) => simulation.id === id),
  };
});

describe("all-free learning without account or billing dependencies", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => {
        throw new Error(
          "Public route rendering must not request auth or billing",
        );
      }),
    );
  });
  afterEach(() => {
    expect(boundaries.session).not.toHaveBeenCalled();
    expect(boundaries.store).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  function expectNoPaywall(html: string) {
    expect(html).not.toMatch(
      /href="(?:\/sign-in|\/sign-up|\/account\/billing|\/api\/billing\/checkout)(?:[?"/])/,
    );
    expect(html).not.toMatch(
      /(?:Student|Professional) Plus|\$(?:45|20)\b|Unlock this|Upgrade to|Subscribe now/i,
    );
  }

  it("keeps the pricing URL as a free-access explanation with working learning actions", () => {
    const html = renderToStaticMarkup(<PricingPage />);
    expect(html).toContain("<h1>");
    expect(html).toContain("No paid membership or subscription is required");
    for (const href of [
      "/atlas",
      "/practice",
      "/academy",
      "/calculators",
      "/patients",
      "/reference",
    ])
      expect(html).toContain(`href="${href}"`);
    expect(html).not.toMatch(/<(?:button|form)\b/);
    expectNoPaywall(html);
    expect(pricingMetadata.alternates?.canonical).toBe("/pricing");
  });

  it("renders a legacy-premium lesson and its knowledge check for a guest", async () => {
    const lesson = lessons[0];
    expect(lesson.access).toBe("premium");
    const params = Promise.resolve({
      course: lesson.course,
      slug: lesson.slug,
    });
    const html = renderToStaticMarkup(await LessonPage({ params }));
    expect(html).toContain(`<h1>${lesson.title}</h1>`);
    expect(html).toContain('id="key-concepts"');
    expect(html).toContain('id="knowledge-check"');
    expect(html).toContain('type="radio"');
    expect(html).toContain('id="references"');
    const outline = html.match(
      /<details class="[^"]*\bcourse-outline\b[^"]*">([\s\S]*?)<\/details>/,
    )?.[1];
    const jumps = html.match(
      /<nav[^>]*aria-label="Lesson sections">([\s\S]*?)<\/nav>/,
    )?.[1];
    expect(outline).toContain('aria-label="Lessons in this course"');
    expect(outline).toContain('aria-current="page"');
    for (const anchor of ["key-concepts", "knowledge-check", "references"])
      expect(jumps).toContain(`href="#${anchor}"`);
    expectNoPaywall(html);
    const metadata = await lessonMetadata({ params });
    expect(metadata.alternates?.canonical).toBe(
      `/academy/${lesson.course}/${lesson.slug}`,
    );
    expect(metadata.robots).toMatchObject({ index: false, follow: true });
    expect(isIndexable(lesson)).toBe(false);
  });

  it("keeps topic paths usable when resources carry historical paid-access tags", () => {
    const airway = topicPaths.find((topic) => topic.slug === "airway-anatomy");
    expect(
      airway?.steps.some((step) => step.href === "/board-prep/questions/q2"),
    ).toBe(true);
    expect(airway?.steps.some((step) => step.href.includes("/academy/"))).toBe(
      true,
    );
  });

  it("renders a legacy-premium standalone question with native answer controls for a guest", async () => {
    const question = questions[0];
    expect(question.access).toBe("premium");
    const params = Promise.resolve({ id: question.id });
    const html = renderToStaticMarkup(await QuestionPage({ params }));
    expect(html).toContain("<h1>One practice question</h1>");
    expect(html).toContain(question.stem);
    expect((html.match(/type="radio"/g) ?? []).length).toBe(
      question.choices.length,
    );
    expect(html).toContain("Check answer");
    expectNoPaywall(html);
    const metadata = await questionMetadata({ params });
    expect(metadata.alternates?.canonical).toBe(
      `/board-prep/questions/${question.id}`,
    );
    expect(metadata.robots).toMatchObject({ index: false, follow: true });
    expect(isIndexable(question)).toBe(false);
  });

  it("keeps the historical premium-form URL usable without a paid plan", async () => {
    const form = practiceForms.find(
      (item) => item.id === "short-form-premium",
    )!;
    expect(form.access).toBe("premium");
    const params = Promise.resolve({ id: form.id });
    const html = renderToStaticMarkup(await FormPage({ params }));
    expect(html).toContain(`<h1>${form.title}</h1>`);
    expect(html).toContain('class="practice-workspace"');
    expect(html).toContain('type="radio"');
    expect(html).toContain('role="timer"');
    expect(html).toContain("Finish &amp; review");
    expect(html).toContain("Clinical review is still required");
    expectNoPaywall(html);
    expect((await formMetadata({ params })).robots).toMatchObject({
      index: false,
    });
  });

  it("renders a legacy-premium fictional simulation and decisions for a guest", async () => {
    const simulation = simulations[0];
    expect(simulation.access).toBe("premium");
    const params = Promise.resolve({ id: simulation.id });
    const html = renderToStaticMarkup(await SimulationPage({ params }));
    expect(html).toContain(`<h1>${simulation.title}</h1>`);
    expect(html).toContain('aria-label="Interactive fictional case"');
    const decisions =
      html.match(
        /<fieldset class="practice-options"[^>]*>([\s\S]*?)<\/fieldset>/,
      )?.[1] ?? "";
    expect((decisions.match(/type="radio"/g) ?? []).length).toBe(
      simulation.steps[0].actions.length,
    );
    if (
      simulation.guidedContext ||
      simulation.steps.some((item) => item.hint)
    ) {
      expect(html).toContain("Independent reasoning");
      expect(html).toContain("Guided walkthrough");
    }
    expect(html).toContain("Restart case");
    expect(html).toContain("Assumptions");
    expectNoPaywall(html);
    const metadata = await simulationMetadata({ params });
    expect(metadata.alternates?.canonical).toBe(
      `/simulations/${simulation.id}`,
    );
    expect(metadata.robots).toMatchObject({ index: false, follow: true });
    expect(isIndexable(simulation)).toBe(false);
  });

  it("preserves not-found behavior without turning unknown resources into account requests", async () => {
    const id = "missing-resource-for-free-access-test";
    await expect(
      QuestionPage({ params: Promise.resolve({ id }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    await expect(FormPage({ params: Promise.resolve({ id }) })).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
    await expect(
      SimulationPage({ params: Promise.resolve({ id }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    await expect(
      LessonPage({ params: Promise.resolve({ course: "missing", slug: id }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
